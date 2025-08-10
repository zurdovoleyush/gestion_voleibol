// components/RefereeDashboard.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Match,
  MatchStatus,
  Tournament,
  TournamentRegistration,
  Venue,
  Referee,
  User,
  Institution,
  Player, 
  Category
} from '../types';
import { Button } from './ui/Button';
import { ElectronicScoresheet } from './ElectronicScoresheet'; 
import { CourtDisplay } from './CourtDisplay';

const MATCHES_STORAGE_KEY = 'sgfv_matches';
const TOURNAMENTS_STORAGE_KEY_RD = 'sgfv_tournaments';
const REGISTRATIONS_STORAGE_KEY_RD = 'sgfv_tournament_registrations';
const VENUES_STORAGE_KEY_RD = 'sgfv_venues';
const REFEREES_STORAGE_KEY_RD = 'sgfv_referees';
const USERS_STORAGE_KEY_RD = 'sgfv_users_managed';
const INSTITUTIONS_STORAGE_KEY_RD = 'sgfv_institutions';
const PLAYERS_STORAGE_KEY_RD = 'sgfv_players';
const CATEGORIES_STORAGE_KEY_RD = 'sgfv_categories';

interface RefereeDashboardProps {
  currentUser: User;
  setSidebarHidden: (hidden: boolean) => void;
}

// --- RefereeMatchView Component (Inlined) ---
interface AllData {
    matches: Match[],
    tournaments: Tournament[],
    registrations: TournamentRegistration[],
    venues: Venue[],
    referees: Referee[],
    users: User[],
    institutions: Institution[],
    players: Player[],
    categories: Category[],
}

interface RefereeMatchViewProps {
    initialMatch: Match;
    allData: AllData;
    onBack: () => void;
}

const RefereeMatchView = ({ initialMatch, allData, onBack }: RefereeMatchViewProps) => {
    const [localMatchData, setLocalMatchData] = useState(initialMatch);
    
    const { activeSetNumber, isTeamASideLeft } = useMemo(() => {
        const setNumber = localMatchData.currentSetNumberPlaying || 
                            localMatchData.detailedSetScores.find(s => !s.isCompleted)?.setNumber || 1;
        const sideLeft = setNumber % 2 !== 0;
        return { activeSetNumber: setNumber, isTeamASideLeft: sideLeft };
    }, [localMatchData]);


    useEffect(() => {
        const intervalId = setInterval(() => {
            const allMatchesText = localStorage.getItem(MATCHES_STORAGE_KEY);
            if (allMatchesText) {
                const allMatches = JSON.parse(allMatchesText) as Match[];
                const updatedMatchFromServer = allMatches.find(m => m.id === localMatchData.id);
                if (updatedMatchFromServer && JSON.stringify(updatedMatchFromServer) !== JSON.stringify(localMatchData)) {
                    setLocalMatchData(updatedMatchFromServer);
                }
            }
        }, 3000); // Poll every 3 seconds

        return () => clearInterval(intervalId);
    }, [localMatchData]);

    const { teamAName, teamBName, teamAReg, teamBReg, tournament, category } = useMemo(() => {
        const regA = allData.registrations.find(r => r.id === localMatchData.teamARegistrationId);
        const regB = allData.registrations.find(r => r.id === localMatchData.teamBRegistrationId);
        const instA = allData.institutions.find(i => i.id === regA?.institutionId);
        const instB = allData.institutions.find(i => i.id === regB?.institutionId);
        const tourney = allData.tournaments.find(t => t.id === localMatchData.tournamentId);
        const cat = tourney?.categoryIds.length ? allData.categories.find(c => c.id === tourney.categoryIds[0]) : undefined;
        return {
            teamAName: regA?.teamName || instA?.name || 'Equipo A',
            teamBName: regB?.teamName || instB?.name || 'Equipo B',
            teamAReg: regA,
            teamBReg: regB,
            tournament: tourney,
            category: cat
        };
    }, [localMatchData, allData]);

    const currentSetData = localMatchData.detailedSetScores.find(s => s.setNumber === activeSetNumber);

    if (!currentSetData) {
        return <div className="p-4 text-center text-red-500">Error: No se pudieron cargar los datos del set actual.</div>;
    }

    const isCurrentSetStarted = localMatchData.status === MatchStatus.IN_PROGRESS && localMatchData.currentSetNumberPlaying === activeSetNumber;
    
    const teamARotationToShow = (isCurrentSetStarted && currentSetData.teamARotationPlayerIds.some(id => id !== null))
        ? currentSetData.teamARotationPlayerIds
        : currentSetData.teamAStartingLineupPlayerIds;

    const teamBRotationToShow = (isCurrentSetStarted && currentSetData.teamBRotationPlayerIds.some(id => id !== null))
        ? currentSetData.teamBRotationPlayerIds
        : currentSetData.teamBStartingLineupPlayerIds;

    const playersForTeamA = teamAReg ? allData.players.filter(p => p.current_institution_id === teamAReg.institutionId) : [];
    const playersForTeamB = teamBReg ? allData.players.filter(p => p.current_institution_id === teamBReg.institutionId) : [];

    const leftPanel = isTeamASideLeft 
        ? { name: teamAName, score: currentSetData.teamAScore, timeouts: currentSetData.teamATimeoutsCalled, color: 'bg-blue-600' }
        : { name: teamBName, score: currentSetData.teamBScore, timeouts: currentSetData.teamBTimeoutsCalled, color: 'bg-blue-900' };
    
    const rightPanel = isTeamASideLeft
        ? { name: teamBName, score: currentSetData.teamBScore, timeouts: currentSetData.teamBTimeoutsCalled, color: 'bg-blue-900' }
        : { name: teamAName, score: currentSetData.teamAScore, timeouts: currentSetData.teamATimeoutsCalled, color: 'bg-blue-600' };
    
    const teamAData = { name: teamAName, rotation: teamARotationToShow, players: playersForTeamA, isServing: currentSetData.currentServingTeamForSet === 'A', liberoId: localMatchData.liberoPlayerAId, captainId: currentSetData.captainInCourtForSetTeamA };
    const teamBData = { name: teamBName, rotation: teamBRotationToShow, players: playersForTeamB, isServing: currentSetData.currentServingTeamForSet === 'B', liberoId: localMatchData.liberoPlayerBId, captainId: currentSetData.captainInCourtForSetTeamB };

    const leftCourtData = isTeamASideLeft ? teamAData : teamBData;
    const rightCourtData = isTeamASideLeft ? teamBData : teamAData;


    return (
        <div className="bg-gray-100 p-2 sm:p-4 h-full flex flex-col font-sans animate-fade-in-slow">
            <header className="flex-shrink-0 mb-2 flex items-center justify-between">
                <Button onClick={onBack} variant="secondary" size="sm" leftIcon={<i className="fas fa-arrow-left"></i>}>
                    Volver
                </Button>
                <div className="text-center">
                    <h1 className="font-bold text-gray-700">{tournament?.name}</h1>
                    <p className="text-xs text-gray-500">{category?.name} - {localMatchData.round}</p>
                </div>
                <div className="w-24"></div>
            </header>

            <main className="flex-grow overflow-y-auto">
                <div className="flex items-center justify-around p-2">
                    <div className="text-center font-semibold bg-white px-4 py-1 rounded-lg shadow-sm">{leftPanel.name}</div>
                    <div className="text-center">
                        <span className="font-bold text-gray-700 text-lg">{localMatchData.teamASetsWon || 0} - {localMatchData.teamBSetsWon || 0}</span>
                        <i className="fas fa-volleyball-ball text-gray-400 block text-3xl my-1"></i>
                        <span className="font-mono text-gray-500 text-sm">SET {activeSetNumber}</span>
                    </div>
                    <div className="text-center font-semibold bg-white px-4 py-1 rounded-lg shadow-sm">{rightPanel.name}</div>
                </div>

                <div className="flex items-center justify-around my-4">
                    <div className={`${leftPanel.color} w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center shadow-lg`}>
                        <span className="text-white text-5xl sm:text-7xl font-bold">{leftPanel.score}</span>
                    </div>
                   
                     <div className={`${rightPanel.color} w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center shadow-lg`}>
                        <span className="text-white text-5xl sm:text-7xl font-bold">{rightPanel.score}</span>
                    </div>
                </div>

                 <div className="bg-white rounded-lg shadow-inner p-1 mt-4">
                    <div className="grid grid-cols-2 gap-2">
                         <CourtDisplay 
                            teamName={leftCourtData.name} 
                            rotationPlayerIds={leftCourtData.rotation} 
                            teamPlayers={leftCourtData.players} 
                            isServingTeam={leftCourtData.isServing}
                            liberoId={leftCourtData.liberoId}
                            captainInCourtId={leftCourtData.captainId}
                            matchPlayerJerseys={localMatchData.playerJerseyNumbers}
                            displaySide={'left'}
                            simpleMode={true}
                         />
                         <CourtDisplay
                            teamName={rightCourtData.name}
                            rotationPlayerIds={rightCourtData.rotation}
                            teamPlayers={rightCourtData.players}
                            isServingTeam={rightCourtData.isServing}
                            liberoId={rightCourtData.liberoId}
                            captainInCourtId={rightCourtData.captainId}
                            matchPlayerJerseys={localMatchData.playerJerseyNumbers}
                            displaySide={'right'}
                            simpleMode={true}
                         />
                    </div>
                </div>

            </main>
        </div>
    )
}


export const RefereeDashboard = ({ currentUser, setSidebarHidden }: RefereeDashboardProps): JSX.Element => {
  const [assignedMatches, setAssignedMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const [allData, setAllData] = useState<AllData>({
    matches: [], tournaments: [], registrations: [], venues: [],
    referees: [], users: [], institutions: [], players: [], categories: [],
  });
  
  const [isScoresheetModalOpen, setIsScoresheetModalOpen] = useState(false);


  useEffect(() => {
    setIsLoading(true);
    try {
      const storedMatches = JSON.parse(localStorage.getItem(MATCHES_STORAGE_KEY) || '[]');
      const storedTournaments = JSON.parse(localStorage.getItem(TOURNAMENTS_STORAGE_KEY_RD) || '[]');
      const storedRegistrations = JSON.parse(localStorage.getItem(REGISTRATIONS_STORAGE_KEY_RD) || '[]');
      const storedVenues = JSON.parse(localStorage.getItem(VENUES_STORAGE_KEY_RD) || '[]');
      const storedReferees = JSON.parse(localStorage.getItem(REFEREES_STORAGE_KEY_RD) || '[]');
      const storedUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY_RD) || '[]');
      const storedInstitutions = JSON.parse(localStorage.getItem(INSTITUTIONS_STORAGE_KEY_RD) || '[]');
      const storedPlayers = JSON.parse(localStorage.getItem(PLAYERS_STORAGE_KEY_RD) || '[]');
      const storedCategories = JSON.parse(localStorage.getItem(CATEGORIES_STORAGE_KEY_RD) || '[]');

      setAllData({
        matches: storedMatches,
        tournaments: storedTournaments,
        registrations: storedRegistrations,
        venues: storedVenues,
        referees: storedReferees,
        users: storedUsers,
        institutions: storedInstitutions,
        players: storedPlayers,
        categories: storedCategories,
      });

      const refereeProfileId = currentUser.profileId;
      if (refereeProfileId) {
        const filteredMatches = storedMatches.filter((match: Match) => 
          match.mainRefereeId === refereeProfileId ||
          match.secondRefereeId === refereeProfileId ||
          match.lineJudge1Id === refereeProfileId ||
          match.lineJudge2Id === refereeProfileId ||
          match.lineJudge3Id === refereeProfileId ||
          match.lineJudge4Id === refereeProfileId
        );
        setAssignedMatches(filteredMatches.sort((a,b) => (b.matchDate ? new Date(b.matchDate).getTime() : 0) - (a.matchDate ? new Date(a.matchDate).getTime() : 0)));
      }
    } catch (error) {
      console.error("Error loading data for Referee Dashboard:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser.profileId]);

  useEffect(() => {
      setSidebarHidden(!!selectedMatch);
      // Optional: Cleanup when component unmounts
      return () => {
          setSidebarHidden(false);
      };
  }, [selectedMatch, setSidebarHidden]);

  const getTeamName = (registrationId: string | null): string => {
    if (!registrationId) return 'Equipo TBD';
    const reg = allData.registrations.find(r => r.id === registrationId);
    if (!reg) return `Equipo no encontrado`;
    const inst = allData.institutions.find(i => i.id === reg.institutionId);
    return reg.teamName || inst?.name || `Equipo ID ${reg.id}`;
  };
  
  const getTournamentName = (tournamentId: string): string => {
      return allData.tournaments.find(t => t.id === tournamentId)?.name || 'Torneo Desconocido';
  }
  
  const handleCloseScoresheet = () => {
    setIsScoresheetModalOpen(false);
    // When closing the full scoresheet, we might want to also exit the focused match view
    setSelectedMatch(null); 
  };
  
  const scoresheetProps = useMemo(() => {
    if (!isScoresheetModalOpen || !selectedMatch) return null;
    
    const match = selectedMatch;
    const regA = allData.registrations.find(r => r.id === match.teamARegistrationId);
    const regB = allData.registrations.find(r => r.id === match.teamBRegistrationId);
    
    if (!regA || !regB) return null;

    const tournamentDetails = allData.tournaments.find(t => t.id === match.tournamentId);
    let categoryDetails: Category[] | undefined;
    if (tournamentDetails?.categoryIds) {
        categoryDetails = allData.categories.filter(c => tournamentDetails.categoryIds.includes(c.id));
    }

    return {
      matchToScore: match,
      teamARegistration: regA,
      teamBRegistration: regB,
      playersForTeamA: allData.players.filter(p => regA.playerIds.includes(p.id)),
      playersForTeamB: allData.players.filter(p => regB.playerIds.includes(p.id)),
      allInstitutions: allData.institutions,
      tournamentDetails: tournamentDetails,
      categoryDetails: categoryDetails,
      venueDetails: allData.venues.find(v => v.id === match.venueId),
      allReferees: allData.referees,
      allUsers: allData.users,
    };
  }, [isScoresheetModalOpen, selectedMatch, allData]);

  const renderMatchCard = (match: Match) => {
      const statusColors = {
        [MatchStatus.SCHEDULED]: 'border-blue-500',
        [MatchStatus.IN_PROGRESS]: 'border-yellow-500 animate-pulse',
        [MatchStatus.COMPLETED]: 'border-green-500',
        [MatchStatus.POSTPONED]: 'border-orange-500',
        [MatchStatus.CANCELLED]: 'border-red-500',
        [MatchStatus.WALKOVER_A]: 'border-purple-500',
        [MatchStatus.WALKOVER_B]: 'border-purple-500',
      };
      
      const teamAName = getTeamName(match.teamARegistrationId);
      const teamBName = getTeamName(match.teamBRegistrationId);
      const score = (match.status === MatchStatus.COMPLETED && match.teamASetsWon !== null && match.teamBSetsWon !== null)
        ? `${match.teamASetsWon} - ${match.teamBSetsWon}`
        : match.status.replace(/_/g, ' ');

      return (
        <div key={match.id} onClick={() => setSelectedMatch(match)} className={`bg-white rounded-lg shadow-md p-4 border-l-4 ${statusColors[match.status] || 'border-gray-300'} flex flex-col md:flex-row md:items-center md:justify-between gap-4 cursor-pointer hover:shadow-lg hover:border-l-8 transition-all`}>
            <div className="flex-grow">
                <p className="text-xs text-gray-500">{getTournamentName(match.tournamentId)} - Ronda: {match.round}</p>
                <p className="font-bold text-lg text-gray-800">{teamAName} vs {teamBName}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span><i className="fas fa-calendar-alt mr-1 text-gray-400"></i>{match.matchDate || 'N/A'}</span>
                    <span><i className="fas fa-clock mr-1 text-gray-400"></i>{match.matchTime || 'N/A'}</span>
                </div>
            </div>
            <div className="flex-shrink-0 flex flex-col items-start md:items-end gap-2">
                <p className="font-bold text-xl">{score}</p>
                 <Button variant="primary" size="sm" onClick={(e) => { e.stopPropagation(); setIsScoresheetModalOpen(true); setSelectedMatch(match); }} leftIcon={<i className="fas fa-clipboard-list"></i>}>
                  Ver Planilla Completa
                </Button>
            </div>
        </div>
      );
  }

  if (isLoading) {
    return <div className="text-center p-8"><i className="fas fa-spinner fa-spin text-2xl text-blue-500"></i> Cargando partidos...</div>;
  }
  
  if (selectedMatch && !isScoresheetModalOpen) {
    return <RefereeMatchView initialMatch={selectedMatch} allData={allData} onBack={() => setSelectedMatch(null)} />;
  }

  return (
    <div className="space-y-6 animate-fade-in-slow">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Mis Partidos Asignados</h1>
        
        {assignedMatches.length > 0 ? (
            <div className="space-y-4">
                {assignedMatches.map(renderMatchCard)}
            </div>
        ) : (
            <div className="text-center p-8 bg-white rounded-lg shadow">
                <i className="fas fa-whistle fa-3x text-gray-400 mb-4"></i>
                <h2 className="text-xl font-semibold text-gray-700">No tienes partidos asignados.</h2>
                <p className="text-gray-500">Cuando seas asignado a un partido, aparecerá aquí.</p>
            </div>
        )}

        {isScoresheetModalOpen && scoresheetProps && (
            <ElectronicScoresheet
                isOpen={isScoresheetModalOpen}
                onClose={handleCloseScoresheet}
                onSaveMatchData={() => {}} // No-op as it's read-only
                isReadOnly={true}
                {...scoresheetProps}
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