import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
    Tournament, 
    TournamentFormData, 
    TournamentStatus,
    TournamentRegistrationMode, 
    Season,
    Category,
    Institution
} from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const TOURNAMENTS_STORAGE_KEY = 'sgfv_tournaments';
const TOURNAMENT_CONFIGS_STORAGE_KEY = 'sgfv_tournament_category_configs';
const SEASONS_STORAGE_KEY_TM = 'sgfv_seasons';
const CATEGORIES_STORAGE_KEY_TM = 'sgfv_categories';
const INSTITUTIONS_STORAGE_KEY_TM = 'sgfv_institutions';


const MOCK_SEASONS_INITIAL_SEED_TM: Season[] = [];
const MOCK_CATEGORIES_INITIAL_SEED_TM: Category[] = [];
const MOCK_INSTITUTIONS_INITIAL_SEED_TM: Institution[] = [];
const MOCK_TOURNAMENTS_INITIAL_SEED: Tournament[] = [];

const initialTournamentFormData: TournamentFormData = {
  name: '',
  seasonId: null,
  categoryIds: [],
  startDate: new Date(new Date().setDate(new Date().getDate() + 16)).toISOString().split('T')[0],
  endDate: new Date(new Date().setDate(new Date().getDate() + 45)).toISOString().split('T')[0], 
  registrationStartDate: new Date().toISOString().split('T')[0],
  registrationEndDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString().split('T')[0],
  status: TournamentStatus.PLANNED,
  description: '',
  registrationMode: TournamentRegistrationMode.OPEN,
  maxTeamsPerCategory: '16',
  participantInstitutionIds: [],
};

const tournamentStatusOptions = Object.values(TournamentStatus).map(ts => ({ value: ts, label: ts }));
const registrationModeOptions = [
    { value: TournamentRegistrationMode.OPEN, label: 'Abierta (Cualquier institución aprobada puede inscribirse)' },
    { value: TournamentRegistrationMode.INVITATIONAL, label: 'Por Invitación (Solo instituciones seleccionadas)' },
];

interface TournamentManagerProps {
  onNavigateToDetail: (tournamentId: string) => void;
}

export const TournamentManager = ({ onNavigateToDetail }: TournamentManagerProps): JSX.Element => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [formData, setFormData] = useState<TournamentFormData>(initialTournamentFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Tournament | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [seasonsList, setSeasonsList] = useState<Season[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [institutionsList, setInstitutionsList] = useState<Institution[]>([]);
  
  const [categoryToAdd, setCategoryToAdd] = useState<string>('');

  useEffect(() => {
    setIsLoading(true);
    try {
        const storedTournamentsRaw = localStorage.getItem(TOURNAMENTS_STORAGE_KEY);
        setTournaments(storedTournamentsRaw ? JSON.parse(storedTournamentsRaw) : MOCK_TOURNAMENTS_INITIAL_SEED);

        const storedSeasons = localStorage.getItem(SEASONS_STORAGE_KEY_TM);
        setSeasonsList(storedSeasons ? JSON.parse(storedSeasons) : MOCK_SEASONS_INITIAL_SEED_TM);
        
        const storedCategories = localStorage.getItem(CATEGORIES_STORAGE_KEY_TM);
        setCategoriesList(storedCategories ? JSON.parse(storedCategories) : MOCK_CATEGORIES_INITIAL_SEED_TM);

        const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY_TM);
        setInstitutionsList(storedInstitutions ? JSON.parse(storedInstitutions) : MOCK_INSTITUTIONS_INITIAL_SEED_TM);

    } catch (error) {
        console.error("Error loading data from localStorage:", error);
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if(!isLoading) {
        localStorage.setItem(TOURNAMENTS_STORAGE_KEY, JSON.stringify(tournaments));
    }
  }, [tournaments, isLoading]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'participantInstitutionIds') {
        const selectElement = e.target as HTMLSelectElement;
        const selectedOptions = Array.from(selectElement.selectedOptions).map(option => option.value);
        setFormData(prev => ({ ...prev, [name]: selectedOptions }));
    }
    else {
        let processedValue: string | null | TournamentStatus | TournamentRegistrationMode = value;
        if (name === 'seasonId') {
            processedValue = value === '' ? null : value;
        } else if (name === 'status' || name === 'registrationMode') {
            processedValue = value === '' ? '' : value as (TournamentStatus | TournamentRegistrationMode);
        }
        setFormData(prev => ({ ...prev, [name]: processedValue }));
    }
  }, []);
  
  const handleAddCategory = useCallback(() => {
    if (categoryToAdd && !formData.categoryIds.includes(categoryToAdd)) {
        setFormData(prev => ({
            ...prev,
            categoryIds: [...prev.categoryIds, categoryToAdd]
        }));
        setCategoryToAdd('');
    }
  }, [categoryToAdd, formData.categoryIds]);

  const handleRemoveCategory = useCallback((idToRemove: string) => {
    setFormData(prev => ({
        ...prev,
        categoryIds: prev.categoryIds.filter(id => id !== idToRemove)
    }));
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingTournament(null);
    const activeSeason = seasonsList.find(s => s.is_active);
    setFormData({
        ...initialTournamentFormData,
        seasonId: activeSeason ? activeSeason.id : null,
    });
    setCategoryToAdd('');
    setIsModalOpen(true);
  }, [seasonsList]);

  const openModalForEdit = useCallback((tournament: Tournament) => {
    setEditingTournament(tournament);
    setFormData({
        name: tournament.name,
        seasonId: tournament.seasonId,
        categoryIds: tournament.categoryIds || [],
        startDate: tournament.startDate,
        endDate: tournament.endDate,
        registrationStartDate: tournament.registrationStartDate || tournament.startDate,
        registrationEndDate: tournament.registrationEndDate || tournament.startDate,
        status: tournament.status,
        description: tournament.description || '',
        registrationMode: tournament.registrationMode || TournamentRegistrationMode.OPEN,
        maxTeamsPerCategory: tournament.maxTeamsPerCategory?.toString() ?? '',
        participantInstitutionIds: tournament.participantInstitutionIds || [],
    });
    setCategoryToAdd('');
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingTournament(null);
  }, []);

  const handleSaveTournament = useCallback(() => {
    if (!formData.name.trim() || !formData.seasonId || !formData.categoryIds.length || !formData.status || !formData.registrationMode || !formData.registrationStartDate || !formData.registrationEndDate) {
      alert('Nombre, Temporada, Categoría(s), Fechas de Inscripción, Estado y Tipo de Inscripción son obligatorios.');
      return;
    }
    
    if (new Date(formData.registrationStartDate) >= new Date(formData.registrationEndDate)) {
        alert('La fecha de inicio de inscripción debe ser anterior a la fecha de fin de inscripción.');
        return;
    }

    if (new Date(formData.registrationEndDate) >= new Date(formData.startDate)) {
        alert('El fin de las inscripciones debe ser antes del inicio del torneo.');
        return;
    }
    
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
        alert('La fecha de inicio del torneo debe ser anterior a la fecha de fin.');
        return;
    }

    const parseNumericInput = (val: string): number | null => val.trim() === '' ? null : parseInt(val, 10);
    
    const tournamentData: Omit<Tournament, 'id'> = {
        name: formData.name.trim(),
        seasonId: formData.seasonId!,
        categoryIds: formData.categoryIds,
        startDate: formData.startDate,
        endDate: formData.endDate,
        registrationStartDate: formData.registrationStartDate,
        registrationEndDate: formData.registrationEndDate,
        status: formData.status as TournamentStatus, 
        description: formData.description.trim() || null,
        registrationMode: formData.registrationMode as TournamentRegistrationMode,
        maxTeamsPerCategory: parseNumericInput(formData.maxTeamsPerCategory),
        participantInstitutionIds: formData.participantInstitutionIds,
    };

    if (editingTournament) {
      setTournaments(prev =>
        prev.map(t => (t.id === editingTournament.id ? { ...editingTournament, ...tournamentData } : t))
      );
    } else {
      const newTournament: Tournament = {
        id: `t_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...tournamentData,
      };
      setTournaments(prev => [newTournament, ...prev]);
    }
    closeModal();
  }, [formData, editingTournament, closeModal]);

  const handleDeleteTournamentRequest = useCallback((tournamentToDelete: Tournament) => {
    setShowDeleteConfirm(tournamentToDelete);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setTournaments(prev => prev.filter(t => t.id !== showDeleteConfirm.id));
      // Also remove related configs
      const storedConfigs = localStorage.getItem(TOURNAMENT_CONFIGS_STORAGE_KEY);
      if(storedConfigs){
        const configs = JSON.parse(storedConfigs);
        const filteredConfigs = configs.filter((c: any) => c.tournamentId !== showDeleteConfirm.id);
        localStorage.setItem(TOURNAMENT_CONFIGS_STORAGE_KEY, JSON.stringify(filteredConfigs));
      }

      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const seasonOptions = seasonsList.map(s => ({ value: s.id, label: s.name }));
  const categoryOptions = categoriesList.map(c => ({ value: c.id, label: c.name }));
  const institutionOptions = institutionsList.filter(i => i.is_approved).map(i => ({ value: i.id, label: i.name }));
  
  const availableCategoryOptions = useMemo(() => {
      return categoryOptions.filter(opt => !formData.categoryIds.includes(opt.value as string));
  }, [categoryOptions, formData.categoryIds]);

  const activeSeason = seasonsList.find(s => s.is_active);
  const isSeasonLockedForCreation = !editingTournament && !!activeSeason;

  const columns: ColumnDefinition<Tournament>[] = [
    { 
        key: 'name', 
        header: 'Nombre Torneo', 
        cellClassName: 'font-semibold text-gray-900', 
        render: (t) => <span title={t.name} className="truncate block max-w-xs">{t.name}</span>
    },
    { key: 'seasonId', header: 'Temporada', render: (t) => seasonsList.find(s => s.id === t.seasonId)?.name || 'N/A' },
    { 
        key: 'registrationDates', 
        header: 'Inscripción',
        render: (t) => (
            <div className="text-xs">
                <p><strong>Desde:</strong> {t.registrationStartDate}</p>
                <p><strong>Hasta:</strong> {t.registrationEndDate}</p>
            </div>
        )
    },
    { 
        key: 'categoryIds', 
        header: 'Categorías', 
        render: (t) => (
            <div className="flex flex-wrap gap-1 max-w-sm">
              {t.categoryIds.length > 0 ? t.categoryIds.map(id => {
                const category = categoriesList.find(c => c.id === id);
                return category ? (
                  <span key={id} className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full shadow-sm">
                    {category.name}
                  </span>
                ) : null;
              }) : <span className="text-gray-400 italic">N/A</span>}
            </div>
        ),
        cellClassName: "py-2"
    },
    { key: 'status', header: 'Estado', render: (t) => <span className={`px-2 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full ${t.status === TournamentStatus.ACTIVE ? 'bg-green-100 text-green-800' : t.status === TournamentStatus.PLANNED ? 'bg-blue-100 text-blue-800' : t.status === TournamentStatus.COMPLETED ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'}`}>{tournamentStatusOptions.find(opt => opt.value === t.status)?.label || t.status}</span> },
    { key: 'maxTeamsPerCategory', header: 'Max Equipos', render: (t) => t.maxTeamsPerCategory ?? 'Abierto' },
    {
        key: 'actions', 
        header: 'Gestionar',
        render: (tournament) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { e.stopPropagation(); onNavigateToDetail(tournament.id); }}
            title="Gestionar Torneo y Fixtures"
            className="text-indigo-600 hover:text-indigo-800 p-1"
          >
            <i className="fas fa-arrow-right text-base"></i>
          </Button>
        ),
        cellClassName: 'text-center',
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestionar Torneos</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Crear Torneo
        </Button>
      </div>

      <Table<Tournament>
        columns={columns}
        data={tournaments}
        onEdit={openModalForEdit}
        onDelete={handleDeleteTournamentRequest}
        onRowClick={(tournament) => onNavigateToDetail(tournament.id)}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No se encontraron torneos. Haz clic en 'Crear Torneo' para empezar."
        rowKey="id"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingTournament ? 'Editar Torneo' : 'Crear Nuevo Torneo'} size="2xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveTournament(); }} className="space-y-6">
          
          <div className="border-b border-gray-200 pb-4">
            <h3 className="text-lg font-medium leading-6 text-gray-900">Información Básica</h3>
            <div className="mt-4 grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
              <Input label="Nombre del Torneo" id="name" name="name" value={formData.name} onChange={handleInputChange} required autoFocus placeholder="Ej: Copa de Verano"/>
              <Select 
                label="Temporada" 
                id="seasonId" 
                name="seasonId" 
                value={formData.seasonId || ''} 
                onChange={handleInputChange} 
                options={seasonOptions} 
                placeholder="Seleccione una temporada" 
                required
                disabled={isSeasonLockedForCreation}
                title={isSeasonLockedForCreation ? "La temporada activa se selecciona por defecto." : ""}
              />
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Categorías</label>
                 <div className="p-2 border rounded-md min-h-[4rem] bg-gray-50 flex flex-wrap gap-2">
                    {formData.categoryIds.length > 0 ? formData.categoryIds.map(id => {
                        const category = categoriesList.find(c => c.id === id);
                        return (
                            <span key={id} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800 animate-fade-in-fast">
                                {category ? category.name : 'ID Desconocido'}
                                <button
                                    type="button"
                                    className="ml-1.5 flex-shrink-0 text-blue-500 hover:text-blue-700 focus:outline-none"
                                    onClick={() => handleRemoveCategory(id)}
                                    aria-label={`Quitar ${category?.name}`}
                                >
                                    <i className="fas fa-times-circle text-sm"></i>
                                </button>
                            </span>
                        );
                    }) : <p className="text-sm text-gray-500 italic p-1">Ninguna categoría seleccionada.</p>}
                </div>
                <div className="flex items-end gap-2 mt-2">
                    <Select
                        label=""
                        value={categoryToAdd}
                        onChange={(e) => setCategoryToAdd(e.target.value)}
                        options={availableCategoryOptions}
                        placeholder="Añadir categoría..."
                        containerClassName="flex-grow !mb-0"
                    />
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleAddCategory}
                        disabled={!categoryToAdd}
                        leftIcon={<i className="fas fa-plus"></i>}
                        className="flex-shrink-0"
                    >
                        Añadir
                    </Button>
                </div>
              </div>
              <div>
                <Input label="Fecha de Inicio del Torneo" id="startDate" name="startDate" type="date" value={formData.startDate} onChange={handleInputChange} required />
                <Input label="Fecha de Fin del Torneo" id="endDate" name="endDate" type="date" value={formData.endDate} onChange={handleInputChange} required />
              </div>
            </div>
            <Textarea label="Descripción (opcional)" id="description" name="description" value={formData.description} onChange={handleInputChange} rows={3} placeholder="Breve descripción del torneo..." className="mt-4" />
          </div>

           <div className="border-b border-gray-200 pb-4">
            <h3 className="text-lg font-medium leading-6 text-gray-900">Participantes e Inscripción</h3>
            <div className="mt-4 grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
                <Input label="Inicio de Inscripción" id="registrationStartDate" name="registrationStartDate" type="date" value={formData.registrationStartDate} onChange={handleInputChange} required />
                <Input label="Fin de Inscripción" id="registrationEndDate" name="registrationEndDate" type="date" value={formData.registrationEndDate} onChange={handleInputChange} required />
                 <Input label="Máx. Equipos por Categoría" id="maxTeamsPerCategory" name="maxTeamsPerCategory" type="number" min="2" value={formData.maxTeamsPerCategory} onChange={handleInputChange} placeholder="Ej: 16 (vacío para sin límite)" />
                 <Select label="Tipo de Inscripción" id="registrationMode" name="registrationMode" value={formData.registrationMode} onChange={handleInputChange} options={registrationModeOptions} placeholder="Seleccione modalidad" required />
            </div>
             {formData.registrationMode === TournamentRegistrationMode.INVITATIONAL && (
                <div className="mt-4">
                    <label htmlFor="participantInstitutionIds" className="block text-sm font-medium text-gray-700 mb-1">
                      Instituciones Invitadas
                    </label>
                    <Select
                        id="participantInstitutionIds"
                        name="participantInstitutionIds"
                        multiple
                        value={formData.participantInstitutionIds}
                        onChange={handleInputChange}
                        options={institutionOptions}
                        containerClassName="mt-1"
                        className="h-40"
                    />
                    <p className="mt-1 text-xs text-gray-500">Seleccione las instituciones que están invitadas a este torneo. Solo estas podrán inscribirse.</p>
                </div>
             )}
          </div>
           <Select label="Estado del Torneo" id="status" name="status" value={formData.status} onChange={handleInputChange} options={tournamentStatusOptions} placeholder="Seleccione un estado" required />
          
          <div className="flex justify-end space-x-3 pt-4">
             <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
             <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                {editingTournament ? 'Guardar Cambios' : 'Crear Torneo'}
             </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={cancelDelete}
        title="Confirmar Eliminación de Torneo"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
              Eliminar Torneo
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          ¿Estás seguro de que quieres eliminar el torneo <strong className="font-medium">"{showDeleteConfirm?.name}"</strong>? 
          Esta acción no se puede deshacer y podría afectar datos relacionados (configuraciones, inscripciones, partidos, etc).
        </p>
      </Modal>
      <style>{`
        .animate-fade-in-slow { animation: fade-in 0.5s ease-out forwards; }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-fast { animation: fade-in-fast 0.2s ease-out forwards; }
        @keyframes fade-in-fast {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        select[multiple] {
           overflow-y: auto;
           padding: 0.5rem; 
        }
      `}</style>
    </div>
  );
};