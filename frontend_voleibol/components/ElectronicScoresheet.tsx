// components/ElectronicScoresheet.tsx

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Match, MatchSetScore, Player, TournamentRegistration, Institution, Substitution, MatchStatus, Tournament, Category, Venue, Referee, User, Gender, TournamentCategoryConfig } from '../types';
import { Modal } from './Modal';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { Input } from './ui/Input';
import { CourtDisplay } from './CourtDisplay'; 
import { TimerModal } from './TimerModal';

interface ElectronicScoresheetProps {
  isOpen: boolean;
  onClose: () => void;
  matchToScore: Match | null;
  onSaveMatchData: (updatedMatch: Match) => void;
  teamARegistration: TournamentRegistration;
  teamBRegistration: TournamentRegistration;
  playersForTeamA: Player[];
  playersForTeamB: Player[];
  allInstitutions: Institution[];
  tournamentDetails?: Tournament; 
  categoryDetails?: Category[];   
  venueDetails?: Venue;   
  allReferees: Referee[];
  allUsers: User[];
  isReadOnly?: boolean;
  categoryConfig?: TournamentCategoryConfig | null;
}

const MAX_TIMEOUTS_PER_SET = 2;
const MAX_SUBSTITUTIONS_PER_SET = 6; 
const POINTS_TO_WIN_SET = 25;
const POINTS_TO_WIN_FINAL_SET = 15;
const MATCHES_STORAGE_KEY_ES = 'sgfv_matches';

const getPlayerDisplay = (players: Player[], jerseys: { [key: string]: string | null }, playerId: string | null): string => {
    if (!playerId) return 'N/A';
    const player = players.find(p => p.id === playerId);
    if (!player) return 'Desconocido';
    const jersey = jerseys[playerId] || player.jerseyNumber;
    return `(${jersey || '?'}) ${player.first_name.substring(0, 1)}. ${player.last_name}`;
};

const finalizeSetAndContinue = (matchData: Match, activeSetNumber: number, maxSetsForMatch: number): Match => {
    const updatedMatch = JSON.parse(JSON.stringify(matchData)) as Match;
    const setToUpdate = updatedMatch.detailedSetScores.find((s: MatchSetScore) => s.setNumber === activeSetNumber)!;
    
    if (setToUpdate.isCompleted) return updatedMatch;

    setToUpdate.isCompleted = true;
    if (setToUpdate.teamAScore > setToUpdate.teamBScore) {
        updatedMatch.teamASetsWon = (updatedMatch.teamASetsWon || 0) + 1;
    } else if (setToUpdate.teamBScore > setToUpdate.teamAScore) {
        updatedMatch.teamBSetsWon = (updatedMatch.teamBSetsWon || 0) + 1;
    }
    
    const setsToWin = Math.ceil(maxSetsForMatch / 2);
    const setsA = updatedMatch.teamASetsWon || 0;
    const setsB = updatedMatch.teamBSetsWon || 0;
    
    const isMatchOver = setsA === setsToWin || setsB === setsToWin;
    if (isMatchOver) { 
        updatedMatch.status = MatchStatus.COMPLETED;
        updatedMatch.winnerRegistrationId = setsA > setsB ? updatedMatch.teamARegistrationId : updatedMatch.teamBRegistrationId;
        updatedMatch.currentSetNumberPlaying = null;
    }
    return updatedMatch;
};


export const ElectronicScoresheet = ({
  isOpen,
  onClose,
  matchToScore,
  onSaveMatchData,
  teamARegistration,
  teamBRegistration,
  playersForTeamA,
  playersForTeamB,
  allInstitutions,
  tournamentDetails,
  categoryDetails,
  venueDetails,
  allReferees,
  allUsers,
  isReadOnly = false,
  categoryConfig,
}: ElectronicScoresheetProps): JSX.Element | null => {
  const [localMatchData, setLocalMatchData] = useState<Match | null>(null);
  const [activeSetNumber, setActiveSetNumber] = useState<number>(1);
  const [isTeamASideLeft, setIsTeamASideLeft] = useState(true);
  const sidesSwitchedInFinalSet = useRef(false);
  
  const [showTeamConfigModal, setShowTeamConfigModal] = useState<{ teamKey: 'A' | 'B' } | null>(null);
  const [showSubModal, setShowSubModal] = useState<{ team: 'A' | 'B', setNumber: number } | null>(null);
  const [showLiberoSubModal, setShowLiberoSubModal] = useState<{ team: 'A' | 'B'; liberoToEnterId: string; } | null>(null);
  const [timerModalState, setTimerModalState] = useState<{ isOpen: boolean; duration: number; title: string; }>({ isOpen: false, duration: 0, title: '' });
  const [liberoWarningModal, setLiberoWarningModal] = useState<{isOpen: boolean, teamName: string}>({isOpen: false, teamName: ''});
  const [sideSwitchNotification, setSideSwitchNotification] = useState(false);
  
  const [lineupSelection, setLineupSelection] = useState<{ teamKey: 'A' | 'B', positionIndex: number } | null>(null);
  const [captainInCourtSelection, setCaptainInCourtSelection] = useState<{ teamKey: 'A' | 'B' } | null>(null);

  const teamAName = teamARegistration.teamName || allInstitutions.find(i => i.id === teamARegistration.institutionId)?.name || 'Equipo A';
  const teamBName = teamBRegistration.teamName || allInstitutions.find(i => i.id === teamBRegistration.institutionId)?.name || 'Equipo B';
  
  const maxSetsForMatch = categoryConfig?.bestOf || 5;
  
  const isMatchInProgress = localMatchData?.status === MatchStatus.IN_PROGRESS;
  const isCurrentSetStarted = isMatchInProgress && localMatchData?.currentSetNumberPlaying === activeSetNumber;

  const triggerSideSwitch = useCallback(() => {
    setIsTeamASideLeft(p => !p);
    setSideSwitchNotification(true);
    setTimeout(() => setSideSwitchNotification(false), 3000);
  }, []);

  useEffect(() => {
    if (localMatchData && !isReadOnly) {
      try {
        const allMatchesText = localStorage.getItem(MATCHES_STORAGE_KEY_ES);
        if (allMatchesText) {
            const allMatches = JSON.parse(allMatchesText) as Match[];
            const updatedMatches = allMatches.map(m => m.id === localMatchData.id ? localMatchData : m);
            localStorage.setItem(MATCHES_STORAGE_KEY_ES, JSON.stringify(updatedMatches));
        }
      } catch (error) {
          console.error("Error during auto-save:", error);
      }
    }
  }, [localMatchData, isReadOnly]);

  useEffect(() => {
    if (isReadOnly && isOpen && localMatchData) {
        const intervalId = setInterval(() => {
            const allMatchesText = localStorage.getItem(MATCHES_STORAGE_KEY_ES);
            if (allMatchesText) {
                const allMatches = JSON.parse(allMatchesText);
                const updatedMatchFromServer = allMatches.find((m: Match) => m.id === localMatchData.id);
                if (updatedMatchFromServer && JSON.stringify(updatedMatchFromServer) !== JSON.stringify(localMatchData)) {
                    setLocalMatchData(updatedMatchFromServer);
                }
            }
        }, 3000);

        return () => clearInterval(intervalId);
    }
  }, [isReadOnly, isOpen, localMatchData]);


  useEffect(() => {
    if (matchToScore) {
      const matchCopy = JSON.parse(JSON.stringify(matchToScore)) as Match;
      
      if (!matchCopy.detailedSetScores || matchCopy.detailedSetScores.length === 0) {
        matchCopy.detailedSetScores = [];
      }
      
      const existingSetNumbers = new Set(matchCopy.detailedSetScores.map(s => s.setNumber));
      for (let i = 1; i <= maxSetsForMatch; i++) {
        if (!existingSetNumbers.has(i)) {
             matchCopy.detailedSetScores.push({
                setNumber: i, teamAScore: 0, teamBScore: 0, isCompleted: false,
                teamAStartingLineupPlayerIds: [], teamBStartingLineupPlayerIds: [],
                teamARotationPlayerIds: Array(6).fill(null), teamBRotationPlayerIds: Array(6).fill(null),
                teamATimeoutsCalled: 0, teamBTimeoutsCalled: 0,
                whoServesFirstInSet: null, currentServingTeamForSet: null,
                captainInCourtForSetTeamA: null, captainInCourtForSetTeamB: null,
            });
        } else {
            const set = matchCopy.detailedSetScores.find(s => s.setNumber === i);
            if (set) {
                set.teamARotationPlayerIds = set.teamARotationPlayerIds && set.teamARotationPlayerIds.length === 6 ? set.teamARotationPlayerIds : Array(6).fill(null);
                set.teamBRotationPlayerIds = set.teamBRotationPlayerIds && set.teamBRotationPlayerIds.length === 6 ? set.teamBRotationPlayerIds : Array(6).fill(null);
                set.whoServesFirstInSet = set.whoServesFirstInSet || null;
                set.currentServingTeamForSet = set.currentServingTeamForSet || null;
                set.teamAStartingLineupPlayerIds = set.teamAStartingLineupPlayerIds || [];
                set.teamBStartingLineupPlayerIds = set.teamBStartingLineupPlayerIds || [];
                set.teamATimeoutsCalled = set.teamATimeoutsCalled || 0;
                set.teamBTimeoutsCalled = set.teamBTimeoutsCalled || 0;
                set.captainInCourtForSetTeamA = set.captainInCourtForSetTeamA || null;
                set.captainInCourtForSetTeamB = set.captainInCourtForSetTeamB || null;
            }
        }
      }
      matchCopy.detailedSetScores.sort((a,b) => a.setNumber - b.setNumber);
      
      matchCopy.playerJerseyNumbers = matchCopy.playerJerseyNumbers || {};
      matchCopy.captainIdTeamA = matchCopy.captainIdTeamA || null;
      matchCopy.captainIdTeamB = matchCopy.captainIdTeamB || null;
      matchCopy.designatedLiberoIdsTeamA = matchCopy.designatedLiberoIdsTeamA || [];
      matchCopy.designatedLiberoIdsTeamB = matchCopy.designatedLiberoIdsTeamB || [];
      matchCopy.liberoPlayerAId = matchCopy.liberoPlayerAId || null;
      matchCopy.liberoPlayerBId = matchCopy.liberoPlayerBId || null;

      sidesSwitchedInFinalSet.current = false;
      setIsTeamASideLeft(true);

      setLocalMatchData(matchCopy);
      setActiveSetNumber(matchCopy.currentSetNumberPlaying || matchCopy.detailedSetScores.find(s => !s.isCompleted)?.setNumber || 1);
    }
  }, [matchToScore, isOpen, maxSetsForMatch]);

  const getCurrentSet = (): MatchSetScore | undefined => {
    return localMatchData?.detailedSetScores.find(s => s.setNumber === activeSetNumber);
  };

  const handleSetWhoServesFirst = (team: 'A' | 'B') => {
    setLocalMatchData(prevMatch => {
        if (!prevMatch || isReadOnly) return prevMatch;
        const currentSet = prevMatch.detailedSetScores.find(s => s.setNumber === activeSetNumber);
        if (currentSet && !currentSet.isCompleted && !currentSet.whoServesFirstInSet) {
            const updatedMatch = JSON.parse(JSON.stringify(prevMatch));
            const setToUpdate = updatedMatch.detailedSetScores.find((s: MatchSetScore) => s.setNumber === activeSetNumber)!;
            setToUpdate.whoServesFirstInSet = team;
            return updatedMatch;
        }
        return prevMatch;
    });
  };
  
  const handleRotateTeam = (teamKey: 'teamARotationPlayerIds' | 'teamBRotationPlayerIds', currentSetRef: MatchSetScore) => {
    const rotation = currentSetRef[teamKey] as (string | null)[];
    if (rotation.length === 6 && rotation.every(id => id !== null)) {
        const newRotation: (string | null)[] = [
            rotation[5], rotation[0], rotation[1],
            rotation[2], rotation[3], rotation[4],
        ];
        currentSetRef[teamKey] = newRotation;
    }
  };

  const updateSetScore = (scoringTeam: 'A' | 'B', increment: number) => {
    if (isReadOnly) return;
    setLocalMatchData(prevMatch => {
      if (!prevMatch || prevMatch.status !== MatchStatus.IN_PROGRESS) return prevMatch;
      
      const matchDataCopy = JSON.parse(JSON.stringify(prevMatch)) as Match;
      const currentSet = matchDataCopy.detailedSetScores.find(s => s.setNumber === activeSetNumber);

      if (!currentSet || currentSet.isCompleted || !currentSet.currentServingTeamForSet) return prevMatch;
      
      const previouslyServingTeam = currentSet.currentServingTeamForSet;
      
      if (scoringTeam === 'A') {
        currentSet.teamAScore = Math.max(0, currentSet.teamAScore + increment);
      } else {
        currentSet.teamBScore = Math.max(0, currentSet.teamBScore + increment);
      }

      if (increment > 0) { 
          if (previouslyServingTeam !== scoringTeam) { 
              const liberoId = scoringTeam === 'A' ? matchDataCopy.liberoPlayerAId : matchDataCopy.liberoPlayerBId;
              const rotationKey = scoringTeam === 'A' ? 'teamARotationPlayerIds' : 'teamBRotationPlayerIds';
              const rotationToCheck = currentSet[rotationKey];
              if (liberoId && rotationToCheck[4] === liberoId) { 
                  const teamName = scoringTeam === 'A' ? teamAName : teamBName;
                  setTimeout(() => setLiberoWarningModal({ isOpen: true, teamName }), 0);
              }
              
              handleRotateTeam(rotationKey, currentSet);
          }
          currentSet.currentServingTeamForSet = scoringTeam;
      }

      if (activeSetNumber === maxSetsForMatch && !sidesSwitchedInFinalSet.current) {
          if (currentSet.teamAScore === 8 || currentSet.teamBScore === 8) {
              sidesSwitchedInFinalSet.current = true;
              triggerSideSwitch();
              setTimeout(() => setTimerModalState({ isOpen: true, duration: 60, title: 'Cambio de Lado' }), 0);
          }
      }

      const pointsToWinThisSet = activeSetNumber === maxSetsForMatch ? POINTS_TO_WIN_FINAL_SET : POINTS_TO_WIN_SET;
      const scoreA = currentSet.teamAScore;
      const scoreB = currentSet.teamBScore;
      const hasWinner = (scoreA >= pointsToWinThisSet && scoreA >= scoreB + 2) || (scoreB >= pointsToWinThisSet && scoreB >= scoreA + 2);

      if (hasWinner) {
          const finalizedMatch = finalizeSetAndContinue(matchDataCopy, activeSetNumber, maxSetsForMatch);
          const setsA = finalizedMatch.teamASetsWon || 0;
          const setsB = finalizedMatch.teamBSetsWon || 0;
          const setsToWin = Math.ceil(maxSetsForMatch / 2);
          if (setsA < setsToWin && setsB < setsToWin) {
              triggerSideSwitch();
              setTimeout(() => setTimerModalState({ isOpen: true, duration: 180, title: 'Descanso entre Sets' }), 0);
          }
          return finalizedMatch;
      }

      return matchDataCopy;
    });
  };

  const handleStartSet = () => {
    if (isReadOnly) return;
    setLocalMatchData(prevMatch => {
        if (!prevMatch) return null;
        const currentSet = prevMatch.detailedSetScores.find(s => s.setNumber === activeSetNumber);
        if (!currentSet || !currentSet.whoServesFirstInSet) {
            alert("Por favor, designa qué equipo sirve primero para este set.");
            return prevMatch;
        }
        if (currentSet.teamAStartingLineupPlayerIds.filter(p=>p).length !== 6 || currentSet.teamBStartingLineupPlayerIds.filter(p=>p).length !== 6) {
            alert("Ambos equipos deben tener 6 jugadores en su alineación inicial para comenzar el set.");
            return prevMatch;
        }
        
        const teamAPlayersMissingJersey = currentSet.teamAStartingLineupPlayerIds.filter(pId => pId && !prevMatch.playerJerseyNumbers[pId]);
        const teamBPlayersMissingJersey = currentSet.teamBStartingLineupPlayerIds.filter(pId => pId && !prevMatch.playerJerseyNumbers[pId]);

        if (teamAPlayersMissingJersey.length > 0 || teamBPlayersMissingJersey.length > 0) {
            alert("Todos los jugadores en la alineación inicial deben tener un número de camiseta asignado. Revise la Configuración de Equipo.");
            return prevMatch;
        }
        
        const teamACaptain = prevMatch.captainIdTeamA;
        if (teamACaptain && !currentSet.teamAStartingLineupPlayerIds.includes(teamACaptain) && !currentSet.captainInCourtForSetTeamA) {
            alert(`El capitán del equipo ${teamAName} no está en la cancha. Por favor, designe un capitán en cancha para este set.`);
            return prevMatch;
        }
        const teamBCaptain = prevMatch.captainIdTeamB;
        if (teamBCaptain && !currentSet.teamBStartingLineupPlayerIds.includes(teamBCaptain) && !currentSet.captainInCourtForSetTeamB) {
            alert(`El capitán del equipo ${teamBName} no está en la cancha. Por favor, designe un capitán en cancha para este set.`);
            return prevMatch;
        }

        const updatedMatch = JSON.parse(JSON.stringify(prevMatch)) as Match;
        const setToUpdate = updatedMatch.detailedSetScores.find((s: MatchSetScore) => s.setNumber === activeSetNumber)!;

        if (updatedMatch.status === MatchStatus.SCHEDULED) {
            updatedMatch.status = MatchStatus.IN_PROGRESS;
        }
        updatedMatch.currentSetNumberPlaying = activeSetNumber;
        setToUpdate.currentServingTeamForSet = setToUpdate.whoServesFirstInSet; 

        setToUpdate.teamARotationPlayerIds = [...setToUpdate.teamAStartingLineupPlayerIds];
        setToUpdate.teamBRotationPlayerIds = [...setToUpdate.teamBStartingLineupPlayerIds];
        
        return updatedMatch;
    });
  };
  
  const handleStartNextSet = () => {
    if (isReadOnly) return;
    if (localMatchData && localMatchData.status !== MatchStatus.COMPLETED && activeSetNumber < maxSetsForMatch) {
        const nextSetNumber = activeSetNumber + 1;
        setActiveSetNumber(nextSetNumber);
        setLocalMatchData(prev => prev ? {...prev, currentSetNumberPlaying: nextSetNumber} : null);
    } else {
        alert("No se puede iniciar el siguiente set. El partido puede haber terminado o ya está en el último set.");
    }
  };

  const handleFinalizeMatch = () => {
    if (isReadOnly) return;
    if (localMatchData) {
      if (!localMatchData.mainRefereeId) {
        alert("Por favor, designe el 1er Árbitro para el partido antes de finalizar.");
        return;
      }

      const setsToWin = Math.ceil(maxSetsForMatch / 2);
      const setsA = localMatchData.teamASetsWon || 0;
      const setsB = localMatchData.teamBSetsWon || 0;
      if ( (setsA === setsToWin || setsB === setsToWin) || 
           [MatchStatus.WALKOVER_A, MatchStatus.WALKOVER_B].includes(localMatchData.status)
         ) {
        const finalMatchData = {...localMatchData};
        if(finalMatchData.status === MatchStatus.IN_PROGRESS && (setsA === setsToWin || setsB === setsToWin)){
            finalMatchData.status = MatchStatus.COMPLETED;
        }
        if(finalMatchData.status === MatchStatus.COMPLETED){
            finalMatchData.winnerRegistrationId = setsA > setsB ? finalMatchData.teamARegistrationId : finalMatchData.teamBRegistrationId;
        } else if (finalMatchData.status === MatchStatus.WALKOVER_A){
            finalMatchData.winnerRegistrationId = finalMatchData.teamARegistrationId;
            finalMatchData.teamASetsWon = setsToWin; 
            finalMatchData.teamBSetsWon = 0;
        } else if (finalMatchData.status === MatchStatus.WALKOVER_B){
            finalMatchData.winnerRegistrationId = finalMatchData.teamBRegistrationId;
            finalMatchData.teamBSetsWon = setsToWin; 
            finalMatchData.teamASetsWon = 0;
        }
        onSaveMatchData(finalMatchData);
      } else {
        alert('El partido no ha concluido o el resultado no es válido para finalizar.');
      }
    }
  };
  
  const handleSaveTeamConfiguration = (
    teamKey: 'A' | 'B', roster: string[], jerseys: { [pId: string]: string | null }, captainId: string | null, liberos: string[]
  ) => {
    if (isReadOnly) return;
    setLocalMatchData(prevMatch => {
        if (!prevMatch) return null;
        const updatedMatch = JSON.parse(JSON.stringify(prevMatch)) as Match;
        updatedMatch.playerJerseyNumbers = { ...updatedMatch.playerJerseyNumbers, ...jerseys };
        if (teamKey === 'A') {
            updatedMatch.teamAMatchRoster = roster; updatedMatch.captainIdTeamA = captainId; updatedMatch.designatedLiberoIdsTeamA = liberos;
        } else {
            updatedMatch.teamBMatchRoster = roster; updatedMatch.captainIdTeamB = captainId; updatedMatch.designatedLiberoIdsTeamB = liberos;
        }
        return updatedMatch;
    });
    setShowTeamConfigModal(null);
  };

  const handleTimeout = (team: 'A' | 'B') => {
    if (isReadOnly) return;
    setLocalMatchData(prevMatch => {
      if (!prevMatch) return null;
      const currentSet = prevMatch.detailedSetScores.find(s => s.setNumber === activeSetNumber);
      if (currentSet && !currentSet.isCompleted && prevMatch.status === MatchStatus.IN_PROGRESS) {
        const timeoutsCalled = team === 'A' ? currentSet.teamATimeoutsCalled : currentSet.teamBTimeoutsCalled;
        if (timeoutsCalled < MAX_TIMEOUTS_PER_SET) {
          const updatedMatch = JSON.parse(JSON.stringify(prevMatch)) as Match;
          const setToUpdate = updatedMatch.detailedSetScores.find((s: MatchSetScore) => s.setNumber === activeSetNumber)!;
          if (team === 'A') { setToUpdate.teamATimeoutsCalled++; } else { setToUpdate.teamBTimeoutsCalled++; }
          setTimeout(() => setTimerModalState({ isOpen: true, duration: 30, title: 'Tiempo de Descanso' }), 0);
          return updatedMatch;
        } else {
          alert("Máximo de tiempos muertos alcanzado para este equipo en este set.");
        }
      }
      return prevMatch;
    });
  };

  const handleSubstitutionSave = (team: 'A' | 'B', setNumber: number, playerInId: string, playerOutId: string) => {
    // Implementation omitted for brevity in this thought process, but it would handle regular substitutions.
  };

  const handleLiberoSubstitutionSave = (team: 'A' | 'B', liberoInId: string, playerOutId: string) => {
     // Implementation omitted for brevity in this thought process, but it would handle libero substitutions.
  };
    
  const handleLiberoExit = (team: 'A' | 'B', liberoOutId: string) => {
     // Implementation omitted for brevity in this thought process, but it would handle libero exiting.
  };

  const handleSelectPlayerForLineup = (playerId: string) => {
    if (!lineupSelection || isReadOnly) return;
    const { teamKey, positionIndex } = lineupSelection;
    setLocalMatchData(prevMatch => {
      if (!prevMatch) return null;
      const updatedMatch = JSON.parse(JSON.stringify(prevMatch));
      const currentSet = updatedMatch.detailedSetScores.find((s: MatchSetScore) => s.setNumber === activeSetNumber);
      if (!currentSet) return prevMatch;
      const lineupKey = teamKey === 'A' ? 'teamAStartingLineupPlayerIds' : 'teamBStartingLineupPlayerIds';
      const lineup = [...(currentSet[lineupKey] || Array(6).fill(null))];
      while (lineup.length < 6) { lineup.push(null); }
      const oldIndex = lineup.indexOf(playerId);
      if (oldIndex > -1) { lineup[oldIndex] = null; }
      const playerInTargetPosition = lineup[positionIndex];
      if (playerInTargetPosition && oldIndex > -1) { lineup[oldIndex] = playerInTargetPosition; }
      lineup[positionIndex] = playerId;
      currentSet[lineupKey] = lineup;
      return updatedMatch;
    });
    setLineupSelection(null);
  };

  // ... (Other handlers like handleOfficialSelect, handleOpenLineupSelector, etc.)

  if (!isOpen || !localMatchData) return null;

  const { teamAName: leftTeamName, teamBName: rightTeamName } = useMemo(() => {
    return {
      teamAName: isTeamASideLeft ? teamAName : teamBName,
      teamBName: isTeamASideLeft ? teamBName : teamAName,
    };
  }, [isTeamASideLeft, teamAName, teamBName]);
  
  const currentSetData = getCurrentSet();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Planilla Electrónica" size="full">
      <div className="h-full flex flex-col bg-gray-50 relative">
        {sideSwitchNotification && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/70 text-white px-6 py-3 rounded-lg z-50 animate-fade-in-out">
            <i className="fas fa-sync-alt mr-2 animate-spin-slow"></i>
            Cambiando lados de la cancha...
          </div>
        )}
        <header className="flex-shrink-0 p-2 bg-white shadow-md z-10">
          {/* Header content with match info, set selector, etc. */}
        </header>

        <main className="flex-grow flex flex-col md:flex-row p-2 gap-2 overflow-auto">
          {/* Main Content: Score panels, court displays */}
        </main>

        <footer className="flex-shrink-0 p-2 bg-white shadow-t-md z-10 grid grid-cols-1 md:grid-cols-3 gap-2">
            {/* Action Buttons: Start Set, Timeout, Sub, Finalize, etc. */}
            <div className="flex items-center justify-center gap-2">
                {localMatchData?.status === MatchStatus.SCHEDULED && (
                    <Button variant="ghost" onClick={triggerSideSwitch} title="Cambiar lados de la cancha antes de empezar">
                        <i className="fas fa-exchange-alt mr-2"></i> Cambiar Lados
                    </Button>
                )}
                {!isCurrentSetStarted && currentSetData && !currentSetData.isCompleted && (
                    <Button onClick={handleStartSet} variant="success" size="lg" className="w-full" leftIcon={<i className="fas fa-play-circle"></i>}>
                        Iniciar Set {activeSetNumber}
                    </Button>
                )}
                {isCurrentSetStarted && (
                    <Button onClick={() => {}} variant="danger" size="lg" className="w-full" disabled>
                       Set en Curso
                    </Button>
                )}
                {currentSetData?.isCompleted && localMatchData.status !== MatchStatus.COMPLETED && (
                     <Button onClick={handleStartNextSet} variant="success" size="lg" className="w-full" leftIcon={<i className="fas fa-step-forward"></i>}>
                        Ir al Próximo Set
                    </Button>
                )}
            </div>
        </footer>
      </div>

      <TimerModal {...timerModalState} onClose={() => setTimerModalState({ isOpen: false, duration: 0, title: '' })} />
      <Modal isOpen={liberoWarningModal.isOpen} onClose={() => setLiberoWarningModal({isOpen: false, teamName: ''})} title="Advertencia de Rotación Ilegal" size="md">
        <div className="text-center p-4">
          <i className="fas fa-exclamation-triangle text-5xl text-yellow-500 mb-4"></i>
          <p className="text-lg">
            El líbero del equipo <strong>{liberoWarningModal.teamName}</strong> está a punto de rotar a una posición delantera (P4).
          </p>
          <p className="mt-2 text-gray-600">
            Debe realizar una sustitución del líbero para evitar una falta de rotación.
          </p>
        </div>
        <div className="flex justify-center p-4 border-t">
          <Button onClick={() => setLiberoWarningModal({isOpen: false, teamName: ''})}>Entendido</Button>
        </div>
      </Modal>

      {/* Other Modals (Team Config, Substitution, etc.) would go here */}

      <style>{`
        @keyframes fade-in-out {
          0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
          10%, 90% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
        .animate-fade-in-out {
          animation: fade-in-out 3s ease-in-out forwards;
        }
        .animate-spin-slow {
          animation: spin 2s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Modal>
  );
};
