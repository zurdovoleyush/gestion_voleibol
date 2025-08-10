

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TournamentRegistration,
  TournamentRegistrationFormData,
  TournamentRegistrationStatus,
  Player, 
  Tournament,
  Institution,
  Category,
  Gender, 
  TournamentStatus,
  TournamentFormat,
  TournamentRegistrationMode, 
} from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const REGISTRATIONS_STORAGE_KEY = 'sgfv_tournament_registrations';
const PLAYERS_STORAGE_KEY_TRM = 'sgfv_players';
const TOURNAMENTS_STORAGE_KEY_TRM = 'sgfv_tournaments';
const INSTITUTIONS_STORAGE_KEY_TRM = 'sgfv_institutions';
const CATEGORIES_STORAGE_KEY_TRM = 'sgfv_categories';


// --- Mock Data Fallbacks (if localStorage is empty) ---
const MOCK_PLAYERS_INITIAL_SEED_TRM: Player[] = [];
const MOCK_INSTITUTIONS_INITIAL_SEED_TRM: Institution[] = [];
const MOCK_CATEGORIES_INITIAL_SEED_TRM: Category[] = [];
const MOCK_TOURNAMENTS_INITIAL_SEED_TRM: Tournament[] = [];
const MOCK_REGISTRATIONS_INITIAL_SEED: TournamentRegistration[] = [];


const initialFormData: TournamentRegistrationFormData = {
  institutionId: null,
  tournamentId: null,
  categoryId: null,
  teamName: '',
  registrationDate: new Date().toISOString().split('T')[0],
  status: TournamentRegistrationStatus.PENDING_APPROVAL,
  notes: '',
};

const registrationStatusOptions = Object.values(TournamentRegistrationStatus).map(s => ({ value: s, label: s.replace(/_/g, ' ') }));

interface ValidationState {
  isValid: boolean;
  messages: string[];
  institutionApprovedOk?: boolean;
  tournamentOpenOk?: boolean;
  uniquenessOk?: boolean; 
}


// --- Manage Team Players Modal Component ---
interface ManageTeamPlayersModalProps {
    isOpen: boolean;
    onClose: () => void;
    registration: TournamentRegistration;
    onSave: (registrationId: string, newPlayerIds: string[]) => void;
    allPlayers: Player[];
    allInstitutions: Institution[];
    allTournaments: Tournament[];
    allCategories: Category[];
}

const ManageTeamPlayersModal: React.FC<ManageTeamPlayersModalProps> = ({
    isOpen,
    onClose,
    registration,
    onSave,
    allPlayers,
    allInstitutions,
    allTournaments,
    allCategories,
}) => {
    const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);

    const { tournament, category, institution, institutionPlayers } = useMemo(() => {
        const currentTournament = allTournaments.find(t => t.id === registration.tournamentId);
        const currentCategory = allCategories.find(c => c.id === registration.categoryId);
        const currentInstitution = allInstitutions.find(i => i.id === registration.institutionId);
        
        let filteredPlayers = allPlayers.filter(p => p.current_institution_id === registration.institutionId);

        if (currentCategory && currentTournament) {
            // 1. Gender Filtering
            if (currentCategory.gender !== Gender.MIXED) {
                filteredPlayers = filteredPlayers.filter(player => player.gender === currentCategory.gender);
            }

            // 2. Age Filtering based on birth year
            if (currentCategory.max_age !== null) {
                const tournamentYear = new Date(currentTournament.startDate).getFullYear();
                const minBirthYear = tournamentYear - currentCategory.max_age;
                filteredPlayers = filteredPlayers.filter(player => {
                    if (!player.birth_date) return false;
                    const playerBirthYear = new Date(player.birth_date).getFullYear();
                    return playerBirthYear >= minBirthYear;
                });
            }
        }
        
        return { 
            tournament: currentTournament, 
            category: currentCategory,
            institution: currentInstitution,
            institutionPlayers: filteredPlayers,
        };
    }, [registration, allTournaments, allCategories, allInstitutions, allPlayers]);
    
    useEffect(() => {
        if (isOpen) {
            setSelectedPlayerIds(registration.playerIds);
        }
    }, [isOpen, registration.playerIds]);
    
    const availablePlayers = useMemo(() => {
      return institutionPlayers.filter(p => !selectedPlayerIds.includes(p.id));
    }, [institutionPlayers, selectedPlayerIds]);

    const selectedPlayers = useMemo(() => {
      return selectedPlayerIds.map(id => institutionPlayers.find(p => p.id === id)).filter((p): p is Player => !!p);
    }, [selectedPlayerIds, institutionPlayers]);
    
    const teamName = registration.teamName || institution?.name || 'Equipo';
    const maxPlayers = tournament?.maxPlayersPerTeam || 999;

    const handleAddPlayer = (playerId: string) => {
      if (selectedPlayerIds.length >= maxPlayers) {
        alert(`No se pueden añadir más jugadores. El límite para este torneo es ${maxPlayers}.`);
        return;
      }
      setSelectedPlayerIds(prev => [...prev, playerId]);
    };

    const handleRemovePlayer = (playerId: string) => {
      setSelectedPlayerIds(prev => prev.filter(id => id !== playerId));
    };

    const handleSave = () => {
      onSave(registration.id, selectedPlayerIds);
    };

    const renderPlayer = (player: Player, type: 'available' | 'selected') => {
        const button = type === 'available'
            ? <Button size="sm" variant="ghost" onClick={() => handleAddPlayer(player.id)} disabled={selectedPlayerIds.length >= maxPlayers} className="text-green-500 hover:text-green-700"><i className="fas fa-plus-circle"></i></Button>
            : <Button size="sm" variant="ghost" onClick={() => handleRemovePlayer(player.id)} className="text-red-500 hover:text-red-700"><i className="fas fa-minus-circle"></i></Button>;

        return (
            <li key={player.id} className="flex items-center justify-between p-1.5 bg-white rounded-md border hover:bg-gray-50">
                <div className="flex items-center truncate">
                    <span className="truncate text-sm" title={`${player.first_name} ${player.last_name}`}>
                        {player.first_name} {player.last_name}
                    </span>
                    <span className="text-xs text-gray-500 ml-1 truncate">({player.position || 'N/A'})</span>
                </div>
                {button}
            </li>
        );
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Gestionar Jugadores: ${teamName}`} size="2xl">
            <div className="space-y-4">
                <div className="p-2 bg-gray-100 rounded text-center">
                    <p className="text-sm">Torneo: <strong>{tournament?.name}</strong></p>
                    <p className="text-sm">Categoría: <strong>{category?.name}</strong></p>
                    <p className="font-semibold mt-1">
                        {selectedPlayerIds.length} / {tournament?.maxPlayersPerTeam ? tournament.maxPlayersPerTeam : 'Sin Límite'} Jugadores Seleccionados
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[50vh]">
                    <div className="border rounded-lg p-2 bg-gray-50 flex flex-col">
                        <h3 className="font-semibold text-center mb-2">Disponibles en {institution?.name}</h3>
                        <ul className="space-y-1 overflow-y-auto flex-grow">
                            {availablePlayers.length > 0 
                                ? availablePlayers.map(p => renderPlayer(p, 'available'))
                                : <p className="text-sm text-gray-500 text-center mt-4">No hay más jugadores disponibles que cumplan los criterios.</p>
                            }
                        </ul>
                    </div>
                    <div className="border rounded-lg p-2 bg-gray-50 flex flex-col">
                        <h3 className="font-semibold text-center mb-2">Seleccionados para el Equipo</h3>
                        <ul className="space-y-1 overflow-y-auto flex-grow">
                             {selectedPlayers.length > 0
                                ? selectedPlayers.map(p => renderPlayer(p, 'selected'))
                                : <p className="text-sm text-gray-500 text-center mt-4">Añada jugadores desde la lista de disponibles.</p>
                             }
                        </ul>
                    </div>
                </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t mt-4">
                <Button variant="secondary" onClick={onClose}>Cancelar</Button>
                <Button variant="primary" onClick={handleSave}>Guardar Equipo</Button>
            </div>
        </Modal>
    )
}

interface TournamentRegistrationManagerProps {
  currentUserRoleName: string | null;
  currentUserPrimaryInstitutionId: string | null;
}

export const TournamentRegistrationManager = ({ currentUserRoleName, currentUserPrimaryInstitutionId }: TournamentRegistrationManagerProps): JSX.Element => {
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRegistration, setEditingRegistration] = useState<TournamentRegistration | null>(null);
  const [formData, setFormData] = useState<TournamentRegistrationFormData>(initialFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<TournamentRegistration | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [players, setPlayers] = useState<Player[]>([]); 
  const [tournaments, setTournamentsData] = useState<Tournament[]>([]); 
  const [institutions, setInstitutionsData] = useState<Institution[]>([]); 
  const [categories, setCategories] = useState<Category[]>([]); 

  const [validationState, setValidationState] = useState<ValidationState>({ isValid: false, messages: [] });
  
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [currentRegForPlayerManagement, setCurrentRegForPlayerManagement] = useState<TournamentRegistration | null>(null);

  const isInstitutionAdmin = currentUserRoleName === 'Admin de Institución';

  useEffect(() => {
    setIsLoading(true);
    try {
        const storedRegistrations = localStorage.getItem(REGISTRATIONS_STORAGE_KEY);
        setRegistrations(storedRegistrations ? JSON.parse(storedRegistrations) : MOCK_REGISTRATIONS_INITIAL_SEED);
        if(!storedRegistrations) localStorage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(MOCK_REGISTRATIONS_INITIAL_SEED));

        const storedPlayers = localStorage.getItem(PLAYERS_STORAGE_KEY_TRM);
        setPlayers(storedPlayers ? JSON.parse(storedPlayers) : MOCK_PLAYERS_INITIAL_SEED_TRM);
        if(!storedPlayers) localStorage.setItem(PLAYERS_STORAGE_KEY_TRM, JSON.stringify(MOCK_PLAYERS_INITIAL_SEED_TRM));
        
        const storedTournaments = localStorage.getItem(TOURNAMENTS_STORAGE_KEY_TRM);
        const storedTournamentsParsed = storedTournaments ? JSON.parse(storedTournaments) : MOCK_TOURNAMENTS_INITIAL_SEED_TRM;
        const migratedTournaments = storedTournamentsParsed.map((t: any) => {
             if (t.categoryId && !t.categoryIds) {
                return { ...t, categoryIds: [t.categoryId], categoryId: undefined };
            }
            if (!t.categoryIds) {
                return { ...t, categoryIds: [] };
            }
            return t;
        });

        const activeOrPlannedTournaments = migratedTournaments
            .filter((t: Tournament) => t.status === TournamentStatus.PLANNED || t.status === TournamentStatus.ACTIVE);
        setTournamentsData(activeOrPlannedTournaments);
        if(!storedTournaments) localStorage.setItem(TOURNAMENTS_STORAGE_KEY_TRM, JSON.stringify(MOCK_TOURNAMENTS_INITIAL_SEED_TRM));
        
        const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY_TRM);
        setInstitutionsData(storedInstitutions ? JSON.parse(storedInstitutions) : MOCK_INSTITUTIONS_INITIAL_SEED_TRM);
        if(!storedInstitutions) localStorage.setItem(INSTITUTIONS_STORAGE_KEY_TRM, JSON.stringify(MOCK_INSTITUTIONS_INITIAL_SEED_TRM));

        const storedCategories = localStorage.getItem(CATEGORIES_STORAGE_KEY_TRM);
        setCategories(storedCategories ? JSON.parse(storedCategories) : MOCK_CATEGORIES_INITIAL_SEED_TRM);
        if(!storedCategories) localStorage.setItem(CATEGORIES_STORAGE_KEY_TRM, JSON.stringify(MOCK_CATEGORIES_INITIAL_SEED_TRM));

    } catch (error) {
        console.error("Error loading data from localStorage:", error);
        setRegistrations(MOCK_REGISTRATIONS_INITIAL_SEED);
        setPlayers(MOCK_PLAYERS_INITIAL_SEED_TRM);
        setTournamentsData(MOCK_TOURNAMENTS_INITIAL_SEED_TRM.filter(t => t.status === TournamentStatus.PLANNED || t.status === TournamentStatus.ACTIVE));
        setInstitutionsData(MOCK_INSTITUTIONS_INITIAL_SEED_TRM);
        setCategories(MOCK_CATEGORIES_INITIAL_SEED_TRM);
    } finally {
        setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    if(!isLoading){
        localStorage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(registrations));
    }
  }, [registrations, isLoading]);


  const validateCurrentRegistration = useCallback((
    institutionId: string | null,
    tournamentId: string | null,
    categoryId: string | null,
    currentRegistrations: TournamentRegistration[],
    allInstitutions: Institution[],
    allTournaments: Tournament[]
  ): ValidationState => {
    const messages: string[] = [];
    let isValid = true;
    let vInstitutionApprovedOk, vTournamentOpenOk, vUniquenessOk;

    const institution = allInstitutions.find(i => i.id === institutionId);
    const tournament = allTournaments.find(t => t.id === tournamentId);

    if (!institution || !tournament || !categoryId) {
      if (!institution) messages.push("Seleccione una institución.");
      if (!tournament) messages.push("Seleccione un torneo.");
      if (!categoryId) messages.push("Seleccione una categoría.");
      return { isValid: false, messages };
    }

    if (!institution.is_approved) {
      messages.push(`La institución '${institution.name}' no está aprobada por la federación.`);
      isValid = false;
      vInstitutionApprovedOk = false;
    } else { vInstitutionApprovedOk = true; }

    if (tournament.status !== TournamentStatus.PLANNED && tournament.status !== TournamentStatus.ACTIVE) {
      messages.push(`El torneo '${tournament.name}' no está abierto para inscripciones (Estado: ${tournament.status}).`);
      isValid = false;
      vTournamentOpenOk = false;
    } else { vTournamentOpenOk = true; }
    
    const existingReg = currentRegistrations.find(
      r => r.institutionId === institutionId &&
           r.tournamentId === tournamentId &&
           r.categoryId === categoryId &&
           (editingRegistration ? r.id !== editingRegistration.id : true) &&
           (r.status === TournamentRegistrationStatus.APPROVED || r.status === TournamentRegistrationStatus.PENDING_APPROVAL)
    );
    if (existingReg) {
      const categoryName = categories.find(c => c.id === categoryId)?.name || 'esta categoría';
      messages.push(`La institución '${institution.name}' ya tiene una inscripción activa o pendiente para '${categoryName}' en el torneo '${tournament.name}'.`);
      isValid = false;
      vUniquenessOk = false;
    } else { vUniquenessOk = true; }

    if (isValid && messages.length === 0 ) {
      if(vInstitutionApprovedOk) messages.unshift(`Institución '${institution.name}': OK (Aprobada).`);
      if(vTournamentOpenOk) messages.unshift(`Estado del torneo '${tournament.name}': OK (${tournament.status}).`);
      if(vUniquenessOk) messages.unshift(`Disponibilidad de cupo: OK.`);
    }

    return { isValid, messages, institutionApprovedOk: vInstitutionApprovedOk, tournamentOpenOk: vTournamentOpenOk, uniquenessOk: vUniquenessOk };
  }, [editingRegistration, categories]);

  useEffect(() => {
    if (isModalOpen) {
      const result = validateCurrentRegistration(formData.institutionId, formData.tournamentId, formData.categoryId, registrations, institutions, tournaments);
      setValidationState(result);
    }
  }, [formData.institutionId, formData.tournamentId, formData.categoryId, isModalOpen, registrations, institutions, tournaments, validateCurrentRegistration]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let finalValue: string | null = value;
    if (name === 'institutionId' || name === 'tournamentId' || name === 'categoryId') {
      finalValue = value === '' ? null : value;
    }
    
    const newFormData = { ...formData, [name]: finalValue };

    // If tournament changes, reset category
    if(name === 'tournamentId'){
        newFormData.categoryId = null;
    }
    
    setFormData(newFormData);
  }, [formData]);

  const openModalForCreate = useCallback(() => {
    setEditingRegistration(null);
    let prefilledFormData = {...initialFormData, registrationDate: new Date().toISOString().split('T')[0]};
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
        prefilledFormData.institutionId = currentUserPrimaryInstitutionId;
    }
    
    setFormData(prefilledFormData);
    
    let initialValidationMessage = "Seleccione institución y torneo para validar.";
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
        initialValidationMessage = "Seleccione un torneo y categoría para validar.";
    }
    
    setValidationState({ isValid: false, messages: [initialValidationMessage] });
    setIsModalOpen(true);
  }, [isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const openModalForEdit = useCallback((reg: TournamentRegistration) => {
    setEditingRegistration(reg);
    setFormData({
      institutionId: reg.institutionId,
      tournamentId: reg.tournamentId,
      categoryId: reg.categoryId,
      teamName: reg.teamName || '',
      registrationDate: reg.registrationDate,
      status: reg.status,
      notes: reg.notes || '',
    });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingRegistration(null);
  }, []);

  const handleSaveRegistration = useCallback(() => {
    if (!validationState.isValid && !editingRegistration) { // Allow editing existing invalid ones to fix them, but not create new invalid ones
      alert('La inscripción no cumple con todos los requisitos. Por favor, revisa los mensajes de validación.');
      return;
    }
    if(!formData.institutionId || !formData.tournamentId || !formData.categoryId || !formData.status){
        alert("Institución, Torneo, Categoría y Estado son obligatorios.");
        return;
    }

    const dataToSave: Omit<TournamentRegistration, 'id' | 'playerIds'> & { playerIds?: string[] } = {
      institutionId: formData.institutionId!,
      tournamentId: formData.tournamentId!,
      categoryId: formData.categoryId!,
      teamName: formData.teamName.trim() || null,
      registrationDate: formData.registrationDate,
      status: formData.status as TournamentRegistrationStatus,
      notes: formData.notes.trim() || null,
    };

    if (editingRegistration) {
      setRegistrations(prev =>
        prev.map(r => (r.id === editingRegistration.id ? { ...editingRegistration, ...dataToSave, playerIds: r.playerIds } : r)) 
      );
    } else {
      const newReg: TournamentRegistration = {
        id: `tr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...(dataToSave as Omit<TournamentRegistration, 'id' | 'playerIds'>), 
        playerIds: [], 
      };
      setRegistrations(prev => [newReg, ...prev]);
    }
    closeModal();
  }, [formData, editingRegistration, closeModal, validationState]);

  const handleDeleteRegistrationRequest = useCallback((reg: TournamentRegistration) => {
    setShowDeleteConfirm(reg);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setRegistrations(prev => prev.filter(r => r.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);
  
  const handleManagePlayers = (registration: TournamentRegistration) => {
    setCurrentRegForPlayerManagement(registration);
    setIsPlayerModalOpen(true);
  };
  
  const handleClosePlayerModal = useCallback(() => {
    setIsPlayerModalOpen(false);
    setCurrentRegForPlayerManagement(null);
  }, []);

  const handleSavePlayersForRegistration = useCallback((registrationId: string, newPlayerIds: string[]) => {
    setRegistrations(prev =>
      prev.map(reg => (reg.id === registrationId ? { ...reg, playerIds: newPlayerIds } : reg))
    );
    handleClosePlayerModal();
  }, [handleClosePlayerModal]);


  const institutionOptions = institutions.map(i => ({ value: i.id, label: `${i.name} ${i.is_approved ? "" : "(No Aprobada)"}` }));
  const tournamentOptions = tournaments.map(t => ({ value: t.id, label: `${t.name}` }));

  const categoryOptionsForSelectedTournament = useMemo(() => {
    if (!formData.tournamentId) return [];
    const tournament = tournaments.find(t => t.id === formData.tournamentId);
    if (!tournament) return [];
    return tournament.categoryIds
        .map(catId => categories.find(c => c.id === catId))
        .filter((c): c is Category => !!c)
        .map(c => ({ value: c.id, label: c.name }));
  }, [formData.tournamentId, tournaments, categories]);


  const columns: ColumnDefinition<TournamentRegistration>[] = [
    {
      key: 'institutionId', header: 'Institución',
      render: (reg) => institutions.find(i => i.id === reg.institutionId)?.name || 'Desconocida',
      cellClassName: 'font-semibold text-gray-900'
    },
    { key: 'teamName', header: 'Nombre Equipo', render: (reg) => reg.teamName || <span className="text-gray-400 italic">N/A</span> },
    { key: 'tournamentId', header: 'Torneo', render: (reg) => tournaments.find(t => t.id === reg.tournamentId)?.name || 'Desconocido' },
    { key: 'categoryId', header: 'Categoría', render: (reg) => categories.find(c => c.id === reg.categoryId)?.name || 'Desconocida' },
    { key: 'registrationDate', header: 'Fecha Insc.' },
    {
      key: 'status', header: 'Estado',
      render: (reg) => <span className={`px-2 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full ${reg.status === TournamentRegistrationStatus.APPROVED ? 'bg-green-100 text-green-800' : reg.status === TournamentRegistrationStatus.PENDING_APPROVAL ? 'bg-yellow-100 text-yellow-800' : reg.status === TournamentRegistrationStatus.REJECTED ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>{registrationStatusOptions.find(opt => opt.value === reg.status)?.label || reg.status}</span>,
    },
    {
      key: 'actions', 
      header: 'Jugadores',
      render: (reg) => (
        reg.status === TournamentRegistrationStatus.APPROVED ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); handleManagePlayers(reg); }}
            title="Gestionar Jugadores del Equipo"
            className="text-blue-600 hover:text-blue-800 p-1"
            leftIcon={<i className="fas fa-users-cog"></i>}
          >
            ({reg.playerIds.length})
          </Button>
        ) : (
          <span className="text-gray-400 italic text-xs">({reg.playerIds.length}) Pendiente Aprob.</span>
        )
      ),
      cellClassName: 'text-center'
    }
  ];
  
  const getValidationSymbol = (isValid?: boolean) => {
    if (isValid === undefined) return <i className="fas fa-minus text-gray-400 ml-2"></i>;
    return isValid ? <i className="fas fa-check-circle text-green-500 ml-2"></i> : <i className="fas fa-times-circle text-red-500 ml-2"></i>;
  };

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Inscripciones de Instituciones a Torneos</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Nueva Inscripción
        </Button>
      </div>

      <Table<TournamentRegistration>
        columns={columns}
        data={registrations}
        onEdit={openModalForEdit}
        onDelete={handleDeleteRegistrationRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No hay inscripciones. Haz clic en 'Nueva Inscripción'."
        rowKey="id"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingRegistration ? 'Editar Inscripción de Institución' : 'Nueva Inscripción de Institución'} size="2xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveRegistration(); }} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Select 
              label="Institución" 
              id="institutionId" 
              name="institutionId" 
              value={formData.institutionId || ''} 
              onChange={handleInputChange} 
              options={institutionOptions} 
              placeholder="Seleccione una institución" 
              required
              disabled={isInstitutionAdmin}
            />
            <Select label="Torneo" id="tournamentId" name="tournamentId" value={formData.tournamentId || ''} onChange={handleInputChange} options={tournamentOptions} placeholder="Seleccione un torneo" required />
          </div>

           <Select
              label="Categoría del Torneo"
              id="categoryId"
              name="categoryId"
              value={formData.categoryId || ''}
              onChange={handleInputChange}
              options={categoryOptionsForSelectedTournament}
              placeholder="Seleccione una categoría"
              required
              disabled={!formData.tournamentId}
              containerClassName={!formData.tournamentId ? 'opacity-50' : ''}
            />
          
          {formData.institutionId && formData.tournamentId && formData.categoryId && (
            <div className="p-3 border rounded-md bg-gray-50 my-4 text-sm">
              <h4 className="font-semibold mb-2 text-gray-700">Resumen de Validación:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                {validationState.messages.map((msg, idx) => (
                  <li key={idx} className={msg.toLowerCase().includes("error:") || msg.toLowerCase().includes("no está aprobada") || msg.toLowerCase().includes("no está abierto") || msg.toLowerCase().includes("ya tiene una inscripción") ? "text-red-600" : (msg.toLowerCase().includes("ok"))? "text-green-600" : ""}>{msg}</li>
                ))}
              </ul>
               <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
                    <span>Institución Aprobada: {getValidationSymbol(validationState.institutionApprovedOk)}</span>
                    <span>Torneo Abierto: {getValidationSymbol(validationState.tournamentOpenOk)}</span>
                    <span>Cupo Disponible: {getValidationSymbol(validationState.uniquenessOk)}</span>
                </div>
            </div>
          )}
          
          <Input label="Nombre del Equipo (opcional)" id="teamName" name="teamName" value={formData.teamName} onChange={handleInputChange} placeholder="Ej: Club Central - Categoría U16" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Input label="Fecha de Inscripción" id="registrationDate" name="registrationDate" type="date" value={formData.registrationDate} onChange={handleInputChange} required />
            <Select label="Estado de Inscripción" id="status" name="status" value={formData.status} onChange={handleInputChange} options={registrationStatusOptions} placeholder="Seleccione estado" required />
          </div>
          <Textarea label="Notas (opcional)" id="notes" name="notes" value={formData.notes} onChange={handleInputChange} rows={3} placeholder="Anotaciones adicionales..." />

          <div className="flex justify-end space-x-3 pt-3">
            <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
            <Button type="submit" variant="primary" isLoading={false} disabled={false || (!validationState.isValid && !editingRegistration) }>
              {editingRegistration ? 'Guardar Cambios' : 'Registrar Inscripción'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={cancelDelete}
        title="Confirmar Eliminación de Inscripción"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
              Eliminar Inscripción
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          ¿Estás seguro de que quieres eliminar la inscripción de la institución <strong className="font-medium">{institutions.find(i => i.id === showDeleteConfirm?.institutionId)?.name}</strong> 
          {showDeleteConfirm?.teamName && <> (Equipo: <strong className="font-medium">{showDeleteConfirm.teamName}</strong>)</>}
          &nbsp;en el torneo <strong className="font-medium">{tournaments.find(t => t.id === showDeleteConfirm?.tournamentId)?.name}</strong>?
        </p>
      </Modal>

      {isPlayerModalOpen && currentRegForPlayerManagement && (
        <ManageTeamPlayersModal
            isOpen={isPlayerModalOpen}
            onClose={handleClosePlayerModal}
            onSave={handleSavePlayersForRegistration}
            registration={currentRegForPlayerManagement}
            allPlayers={players}
            allInstitutions={institutions}
            allTournaments={tournaments}
            allCategories={categories}
        />
      )}

      <style>{`
        .animate-fade-in-slow { 
          animation: fade-in 0.5s ease-out forwards; 
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
