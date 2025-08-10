// components/FixtureManager.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Match,
  MatchFormData,
  MatchStatus,
  Tournament,
  TournamentCategoryConfig,
  TournamentRegistration,
  TournamentRegistrationStatus,
  Venue,
  Referee,
  User,
  Institution,
  Player, 
  Category
} from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';
import { ElectronicScoresheet } from './ElectronicScoresheet'; 

const MATCHES_STORAGE_KEY = 'sgfv_matches';
const TOURNAMENTS_STORAGE_KEY_FM = 'sgfv_tournaments';
const TOURNAMENT_CONFIGS_STORAGE_KEY_FM = 'sgfv_tournament_category_configs';
const REGISTRATIONS_STORAGE_KEY_FM = 'sgfv_tournament_registrations';
const VENUES_STORAGE_KEY_FM = 'sgfv_venues';
const REFEREES_STORAGE_KEY_FM = 'sgfv_referees';
const USERS_STORAGE_KEY_FM = 'sgfv_users_managed'; 
const INSTITUTIONS_STORAGE_KEY_FM = 'sgfv_institutions';
const PLAYERS_STORAGE_KEY_FM = 'sgfv_players';
const CATEGORIES_STORAGE_KEY_FM = 'sgfv_categories';


const initialMatchFormData = (tournamentId: string, categoryId: string): MatchFormData => ({
    tournamentId: tournamentId,
    categoryId: categoryId,
    round: '',
    matchNumberInTournament: '',
    teamARegistrationId: null,
    teamBRegistrationId: null,
    teamASetsWon: '',
    teamBSetsWon: '',
    matchDate: new Date().toISOString().split('T')[0],
    matchTime: '12:00',
    venueId: null,
    mainRefereeId: null,
    secondRefereeId: null,
    scorerUserId: null,
    status: MatchStatus.SCHEDULED,
    notes: '',
});

const matchStatusOptions = Object.values(MatchStatus).map(s => ({ value: s, label: s.replace(/_/g, ' ').replace('(NP)', '[No Presentación]') }));

interface FixtureManagerProps {
  tournamentId: string;
  categoryId: string;
  onNavigateBack: () => void;
}


export const FixtureManager = ({ tournamentId, categoryId, onNavigateBack }: FixtureManagerProps): JSX.Element => {
  const [allMatches, setAllMatches] = useState<Match[]>([]);
  const [matchesForCurrentCategory, setMatchesForCurrentCategory] = useState<Match[]>([]);
  const [currentTournament, setCurrentTournament] = useState<Tournament | null>(null);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [registrationsForCategory, setRegistrationsForCategory] = useState<TournamentRegistration[]>([]);
  const [categoryConfig, setCategoryConfig] = useState<TournamentCategoryConfig | null>(null);
  
  const [venues, setVenues] = useState<Venue[]>([]);
  const [referees, setReferees] = useState<Referee[]>([]);
  const [users, setUsers] = useState<User[]>([]); 
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);


  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [formData, setFormData] = useState<MatchFormData>(initialMatchFormData(tournamentId, categoryId));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Match | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isScoresheetModalOpen, setIsScoresheetModalOpen] = useState(false);
  const [currentMatchForScoresheet, setCurrentMatchForScoresheet] = useState<Match | null>(null);
  const [playersForTeamA, setPlayersForTeamA] = useState<Player[]>([]);
  const [playersForTeamB, setPlayersForTeamB] = useState<Player[]>([]);
  const [teamARegistration, setTeamARegistration] = useState<TournamentRegistration | undefined>(undefined);
  const [teamBRegistration, setTeamBRegistration] = useState<TournamentRegistration | undefined>(undefined);
  const [scoresheetTournamentDetails, setScoresheetTournamentDetails] = useState<Tournament | undefined>(undefined);
  const [scoresheetCategoryDetails, setScoresheetCategoryDetails] = useState<Category[] | undefined>(undefined);
  const [scoresheetVenueDetails, setScoresheetVenueDetails] = useState<Venue | undefined>(undefined);
  

  useEffect(() => {
    setIsLoading(true);
    try {
        const storedMatches = localStorage.getItem(MATCHES_STORAGE_KEY);
        setAllMatches(storedMatches ? JSON.parse(storedMatches) : []);

        const storedTournaments = localStorage.getItem(TOURNAMENTS_STORAGE_KEY_FM);
        const foundTournament = storedTournaments ? JSON.parse(storedTournaments).find((t: Tournament) => t.id === tournamentId) || null : null;
        setCurrentTournament(foundTournament);
        setScoresheetTournamentDetails(foundTournament); 
        
        const storedCategories = localStorage.getItem(CATEGORIES_STORAGE_KEY_FM);
        const allCats = storedCategories ? JSON.parse(storedCategories) : [];
        setAllCategories(allCats);
        const foundCategory = allCats.find((c: Category) => c.id === categoryId) || null;
        setCurrentCategory(foundCategory);

        const storedConfigs = localStorage.getItem(TOURNAMENT_CONFIGS_STORAGE_KEY_FM);
        if(storedConfigs) {
            const allConfigs = JSON.parse(storedConfigs);
            const foundConfig = allConfigs.find((c: TournamentCategoryConfig) => c.tournamentId === tournamentId && c.categoryId === categoryId) || null;
            setCategoryConfig(foundConfig);
        }
        
        const storedRegistrations = localStorage.getItem(REGISTRATIONS_STORAGE_KEY_FM);
        const tournamentRegs = storedRegistrations ? JSON.parse(storedRegistrations).filter((reg: TournamentRegistration) => reg.tournamentId === tournamentId && reg.categoryId === categoryId && reg.status === TournamentRegistrationStatus.APPROVED) : [];
        setRegistrationsForCategory(tournamentRegs);
        
        const storedVenues = localStorage.getItem(VENUES_STORAGE_KEY_FM);
        setVenues(storedVenues ? JSON.parse(storedVenues) : []);

        const storedReferees = localStorage.getItem(REFEREES_STORAGE_KEY_FM);
        setReferees(storedReferees ? JSON.parse(storedReferees) : []);

        const storedUsers = localStorage.getItem(USERS_STORAGE_KEY_FM);
        setUsers(storedUsers ? JSON.parse(storedUsers) : []);
        
        const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY_FM);
        setInstitutions(storedInstitutions ? JSON.parse(storedInstitutions) : []);

        const storedPlayers = localStorage.getItem(PLAYERS_STORAGE_KEY_FM);
        setAllPlayers(storedPlayers ? JSON.parse(storedPlayers) : []);

        setFormData(initialMatchFormData(tournamentId, categoryId)); 
    } catch (error) {
        console.error("Error loading data from localStorage for FixtureManager:", error);
    } finally {
        setIsLoading(false);
    }
  }, [tournamentId, categoryId]);

  useEffect(() => {
      setMatchesForCurrentCategory(allMatches.filter(match => match.tournamentId === tournamentId && match.categoryId === categoryId));
  }, [allMatches, tournamentId, categoryId]);

  useEffect(() => {
    if(!isLoading) {
        localStorage.setItem(MATCHES_STORAGE_KEY, JSON.stringify(allMatches));
    }
  }, [allMatches, isLoading]);


  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let finalValue: string | null = value;

    if (['teamARegistrationId', 'teamBRegistrationId', 'venueId', 'mainRefereeId', 'secondRefereeId', 'scorerUserId'].includes(name)) {
        finalValue = value === '' ? null : value;
    }
    
    setFormData(prev => ({ ...prev, [name]: finalValue as string }));
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingMatch(null);
    setFormData(initialMatchFormData(tournamentId, categoryId));
    setIsMatchModalOpen(true);
  }, [tournamentId, categoryId]);

  const openModalForEdit = useCallback((match: Match) => {
    setEditingMatch(match);
    setFormData({
        tournamentId: match.tournamentId,
        categoryId: match.categoryId,
        round: match.round,
        matchNumberInTournament: match.matchNumberInTournament.toString(),
        teamARegistrationId: match.teamARegistrationId,
        teamBRegistrationId: match.teamBRegistrationId,
        teamASetsWon: match.teamASetsWon?.toString() ?? '',
        teamBSetsWon: match.teamBSetsWon?.toString() ?? '',
        matchDate: match.matchDate || '',
        matchTime: match.matchTime || '',
        venueId: match.venueId,
        mainRefereeId: match.mainRefereeId,
        secondRefereeId: match.secondRefereeId,
        scorerUserId: match.scorerUserId,
        status: match.status,
        notes: match.notes || '',
    });
    setIsMatchModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsMatchModalOpen(false);
    setEditingMatch(null);
  }, []);

  const handleSaveMatch = useCallback(() => {
    if (!formData.round.trim() || !formData.matchNumberInTournament.trim() || !formData.status) {
      alert('Ronda, Número de Partido y Estado son obligatorios.');
      return;
    }
    if (formData.teamARegistrationId && formData.teamARegistrationId === formData.teamBRegistrationId) {
        alert('El Equipo A no puede ser igual al Equipo B.');
        return;
    }
    const matchNumber = parseInt(formData.matchNumberInTournament, 10);
    if (isNaN(matchNumber) || matchNumber <=0) {
        alert('El número de partido debe ser un entero positivo.');
        return;
    }
    
    let winnerId: string | null = null;
    if (formData.status === MatchStatus.COMPLETED) {
        const setsA = formData.teamASetsWon ? parseInt(formData.teamASetsWon, 10) : -1;
        const setsB = formData.teamBSetsWon ? parseInt(formData.teamBSetsWon, 10) : -1;
        if (setsA > setsB) winnerId = formData.teamARegistrationId;
        else if (setsB > setsA) winnerId = formData.teamBRegistrationId;
    } else if (formData.status === MatchStatus.WALKOVER_A) {
        winnerId = formData.teamARegistrationId;
    } else if (formData.status === MatchStatus.WALKOVER_B) {
        winnerId = formData.teamBRegistrationId;
    }

    const matchDataFromSimpleForm: Partial<Match> = {
      tournamentId: formData.tournamentId,
      categoryId: formData.categoryId,
      round: formData.round.trim(),
      matchNumberInTournament: matchNumber,
      teamARegistrationId: formData.teamARegistrationId,
      teamBRegistrationId: formData.teamBRegistrationId,
      teamASetsWon: formData.teamASetsWon.trim() === '' ? null : parseInt(formData.teamASetsWon, 10),
      teamBSetsWon: formData.teamBSetsWon.trim() === '' ? null : parseInt(formData.teamBSetsWon, 10),
      matchDate: formData.matchDate || null,
      matchTime: formData.matchTime || null,
      venueId: formData.venueId,
      mainRefereeId: formData.mainRefereeId, 
      secondRefereeId: formData.secondRefereeId, 
      scorerUserId: formData.scorerUserId, 
      status: formData.status as MatchStatus,
      notes: formData.notes.trim() || null,
      winnerRegistrationId: winnerId,
    };

    if (editingMatch) {
      setAllMatches(prev =>
        prev.map(m => (m.id === editingMatch.id ? { ...m, ...matchDataFromSimpleForm, } : m)) 
      );
    } else {
      const newMatch: Match = {
        id: `m_${tournamentId}_${categoryId}_${matchNumber}_${Date.now()}`,
        detailedSetScores: Array.from({ length: 5 }, (_, i) => ({
            setNumber: i + 1, teamAScore: 0, teamBScore: 0, isCompleted: false,
            teamAStartingLineupPlayerIds: [], teamBStartingLineupPlayerIds: [],
            teamARotationPlayerIds: Array(6).fill(null), teamBRotationPlayerIds: Array(6).fill(null),
            teamATimeoutsCalled: 0, teamBTimeoutsCalled: 0,
            whoServesFirstInSet: null, currentServingTeamForSet: null,
            captainInCourtForSetTeamA: null, captainInCourtForSetTeamB: null,
        })),
        ...matchDataFromSimpleForm,
        playerJerseyNumbers: {},
        substitutions: [],
      } as Match;
      setAllMatches(prev => [newMatch, ...prev]);
    }
    closeModal();
  }, [formData, editingMatch, closeModal, tournamentId, categoryId]);

  const handleDeleteMatchRequest = useCallback((match: Match) => {
    setShowDeleteConfirm(match);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setAllMatches(prev => prev.filter(m => m.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const handleOpenScoresheet = (match: Match) => {
    const regA = registrationsForCategory.find(r => r.id === match.teamARegistrationId);
    const regB = registrationsForCategory.find(r => r.id === match.teamBRegistrationId);

    if (!regA || !regB) {
        alert("No se pudieron encontrar las inscripciones de los equipos para este partido.");
        return;
    }
    setTeamARegistration(regA);
    setTeamBRegistration(regB);

    setPlayersForTeamA(allPlayers.filter(p => regA.playerIds.includes(p.id)));
    setPlayersForTeamB(allPlayers.filter(p => regB.playerIds.includes(p.id)));
    
    setScoresheetCategoryDetails(allCategories.filter(c => c.id === categoryId));
    setScoresheetVenueDetails(venues.find(v => v.id === match.venueId));
    
    setCurrentMatchForScoresheet(match);
    setIsScoresheetModalOpen(true);
  };

  const handleCloseScoresheet = () => {
    setIsScoresheetModalOpen(false);
    setCurrentMatchForScoresheet(null);
    setScoresheetTournamentDetails(undefined);
    setScoresheetCategoryDetails(undefined);
    setScoresheetVenueDetails(undefined);
  };

  const handleSaveMatchDataFromScoresheet = (updatedMatch: Match) => {
    setAllMatches(prevMatches => 
      prevMatches.map(m => m.id === updatedMatch.id ? updatedMatch : m)
    );
    handleCloseScoresheet();
  };

  const getTeamName = (registrationId: string | null): string => {
    if (!registrationId) return 'Equipo TBD';
    const reg = registrationsForCategory.find(r => r.id === registrationId);
    if (!reg) return `Equipo ID ${registrationId} (No encontrado)`;
    
    const inst = institutions.find(i => i.id === reg.institutionId);
    return reg.teamName || inst?.name || `Equipo ID ${reg.id}`;
  };

  const teamOptions = registrationsForCategory.map(reg => ({
    value: reg.id,
    label: getTeamName(reg.id)
  }));
  const venueOptions = venues.map(v => ({ value: v.id, label: v.name }));
  const refereeOptions = referees.map(r => ({ value: r.id, label: `${r.first_name} ${r.last_name} (${r.referee_category})` }));
  const scorerOptions = users.map(u => ({value: u.id, label: `${u.first_name} ${u.last_name} (${u.username})`}));


  const columns: ColumnDefinition<Match>[] = [
    { key: 'round', header: 'Ronda', render: (m) => <span title={m.round} className="truncate block max-w-[150px]">{m.round}</span> },
    { key: 'matchNumberInTournament', header: 'N°', render: (m) => `#${m.matchNumberInTournament}`},
    { key: 'teamARegistrationId', header: 'Equipo A', render: (m) => getTeamName(m.teamARegistrationId) },
    { key: 'teamBRegistrationId', header: 'Equipo B', render: (m) => getTeamName(m.teamBRegistrationId) },
    { 
      key: 'score', 
      header: 'Resultado', 
      render: (m) => {
        if (m.status === MatchStatus.COMPLETED || m.status === MatchStatus.WALKOVER_A || m.status === MatchStatus.WALKOVER_B) {
            if (m.teamASetsWon !== null && m.teamBSetsWon !== null) {
                 return `${m.teamASetsWon} - ${m.teamBSetsWon}`;
            }
             if (m.status === MatchStatus.WALKOVER_A) return "G.A (NP)";
             if (m.status === MatchStatus.WALKOVER_B) return "G.B (NP)";
        }
        return <span className="text-gray-400 italic">Pend.</span>;
      },
      cellClassName: 'text-center font-semibold'
    },
    { key: 'matchDate', header: 'Fecha', render: (m) => m.matchDate || '-' },
    { key: 'matchTime', header: 'Hora', render: (m) => m.matchTime || '-' },
    { key: 'status', header: 'Estado', render: (m) => <span className={`px-2 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full ${ { [MatchStatus.SCHEDULED]: 'bg-blue-100 text-blue-800', [MatchStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800', [MatchStatus.COMPLETED]: 'bg-green-100 text-green-800', [MatchStatus.POSTPONED]: 'bg-orange-100 text-orange-800', [MatchStatus.CANCELLED]: 'bg-red-100 text-red-800', [MatchStatus.WALKOVER_A]: 'bg-purple-100 text-purple-800', [MatchStatus.WALKOVER_B]: 'bg-purple-100 text-purple-800' }[m.status] || 'bg-gray-100 text-gray-800' }`}>{matchStatusOptions.find(opt => opt.value === m.status)?.label || m.status}</span> },
    {
        key: 'actions',
        header: 'Planilla',
        render: (match) => (
            <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleOpenScoresheet(match);}}
                title="Abrir Planilla Electrónica"
                className="text-teal-600 hover:text-teal-800 p-1"
                disabled={match.status === MatchStatus.CANCELLED || !match.teamARegistrationId || !match.teamBRegistrationId} 
            >
                <i className="fas fa-clipboard-list text-base"></i>
            </Button>
        ),
        cellClassName: "text-center"
    }
  ];

  if (isLoading && !currentTournament) {
    return <div className="p-6 text-center"><i className="fas fa-spinner fa-spin text-2xl text-blue-500"></i> Cargando datos del fixture...</div>;
  }
  if (!currentTournament || !currentCategory) {
    return <div className="p-6 bg-red-100 text-red-700 rounded-md">Error: No se pudo cargar la información del torneo o la categoría. <Button onClick={onNavigateBack} variant="secondary" className="ml-2">Volver</Button></div>;
  }
  
  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Fixture: {currentTournament.name}</h1>
            <h2 className="text-lg text-gray-600 -mt-1">{currentCategory.name}</h2>
            <Button onClick={onNavigateBack} variant="link" size="sm" leftIcon={<i className="fas fa-arrow-left"></i>} className="mt-1">
                Volver a Detalles del Torneo
            </Button>
        </div>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Añadir Partido Manualmente
        </Button>
      </div>

      <Table<Match>
        columns={columns}
        data={matchesForCurrentCategory}
        onEdit={openModalForEdit}
        onDelete={handleDeleteMatchRequest}
        isLoading={isLoading && !isMatchModalOpen && !showDeleteConfirm && !isScoresheetModalOpen}
        emptyStateMessage="No hay partidos programados para esta categoría."
        rowKey="id"
        actionColumnHeader="Editar/Eliminar"
      />

      <Modal isOpen={isMatchModalOpen} onClose={closeModal} title={editingMatch ? 'Editar Partido' : 'Añadir Nuevo Partido'} size="2xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveMatch(); }} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Input label="Ronda" id="round" name="round" value={formData.round} onChange={handleInputChange} required placeholder="Ej: Fase Grupos - Ronda 1"/>
            <Input label="N° Partido en Torneo" id="matchNumberInTournament" name="matchNumberInTournament" type="number" min="1" value={formData.matchNumberInTournament} onChange={handleInputChange} required placeholder="Ej: 1"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Select label="Equipo A" id="teamARegistrationId" name="teamARegistrationId" value={formData.teamARegistrationId || ''} onChange={handleInputChange} options={teamOptions} placeholder="Seleccione Equipo A" />
            <Select label="Equipo B" id="teamBRegistrationId" name="teamBRegistrationId" value={formData.teamBRegistrationId || ''} onChange={handleInputChange} options={teamOptions} placeholder="Seleccione Equipo B" />
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Input label="Fecha Partido" id="matchDate" name="matchDate" type="date" value={formData.matchDate} onChange={handleInputChange} />
            <Input label="Hora Partido" id="matchTime" name="matchTime" type="time" value={formData.matchTime} onChange={handleInputChange} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Input label="Sets Ganados Equipo A" id="teamASetsWon" name="teamASetsWon" type="number" min="0" max="3" value={formData.teamASetsWon} onChange={handleInputChange} placeholder="Ej: 3 (si completado)"/>
            <Input label="Sets Ganados Equipo B" id="teamBSetsWon" name="teamBSetsWon" type="number" min="0" max="3" value={formData.teamBSetsWon} onChange={handleInputChange} placeholder="Ej: 1 (si completado)"/>
          </div>
          <Select label="Sede (Opcional)" id="venueId" name="venueId" value={formData.venueId || ''} onChange={handleInputChange} options={venueOptions} placeholder="Seleccione una sede" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
            <Select label="Árbitro Principal (Opcional)" id="mainRefereeId" name="mainRefereeId" value={formData.mainRefereeId || ''} onChange={handleInputChange} options={refereeOptions} placeholder="Seleccione árbitro" />
            <Select label="Árbitro Secundario (Opcional)" id="secondRefereeId" name="secondRefereeId" value={formData.secondRefereeId || ''} onChange={handleInputChange} options={refereeOptions} placeholder="Seleccione árbitro" />
          </div>
          <Select label="Anotador (Opcional)" id="scorerUserId" name="scorerUserId" value={formData.scorerUserId || ''} onChange={handleInputChange} options={scorerOptions} placeholder="Seleccione anotador" />
          <Select label="Estado del Partido" id="status" name="status" value={formData.status} onChange={handleInputChange} options={matchStatusOptions} placeholder="Seleccione estado" required />
          <Textarea label="Notas (Opcional)" id="notes" name="notes" value={formData.notes} onChange={handleInputChange} rows={2} placeholder="Comentarios adicionales sobre el partido..." />
          
          <div className="flex justify-end space-x-3 pt-3">
             <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
             <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                {editingMatch ? 'Guardar Cambios' : 'Crear Partido'}
             </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={cancelDelete}
        title="Confirmar Eliminación de Partido"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
              Eliminar Partido
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          ¿Estás seguro de que quieres eliminar el partido <strong className="font-medium">"{showDeleteConfirm?.round} - N°{showDeleteConfirm?.matchNumberInTournament}"</strong> entre <strong className="font-medium">{getTeamName(showDeleteConfirm?.teamARegistrationId || null)}</strong> y <strong className="font-medium">{getTeamName(showDeleteConfirm?.teamBRegistrationId || null)}</strong>?
        </p>
      </Modal>

      {currentMatchForScoresheet && teamARegistration && teamBRegistration && (
        <ElectronicScoresheet
          isOpen={isScoresheetModalOpen}
          onClose={handleCloseScoresheet}
          matchToScore={currentMatchForScoresheet}
          onSaveMatchData={handleSaveMatchDataFromScoresheet}
          teamARegistration={teamARegistration}
          teamBRegistration={teamBRegistration}
          playersForTeamA={playersForTeamA}
          playersForTeamB={playersForTeamB}
          allInstitutions={institutions} 
          tournamentDetails={scoresheetTournamentDetails}
          categoryDetails={scoresheetCategoryDetails}
          venueDetails={scoresheetVenueDetails}
          allReferees={referees} 
          allUsers={users}
          categoryConfig={categoryConfig}
        />
      )}

      <style>{`
        .animate-fade-in-slow { animation: fade-in 0.5s ease-out forwards; }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};