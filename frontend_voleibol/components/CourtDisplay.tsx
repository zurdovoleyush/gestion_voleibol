

import React from 'react';
import { Player } from '../types';

interface CourtDisplayProps {
  teamName: string;
  rotationPlayerIds: (string | null)[]; // Array of 6 player IDs for positions 1-6
  teamPlayers: Player[]; // Full list of players for the team to get details
  isServingTeam: boolean;
  liberoId: string | null;
  captainInCourtId: string | null;
  matchPlayerJerseys: { [playerId: string]: string | null; }; // Match-specific jersey numbers
  displaySide: 'left' | 'right';
  simpleMode?: boolean;
  onPositionClick?: (positionIndex: number) => void;
  isLineupEditable?: boolean;
}

const toRoman = (num: number): string => {
  if (num < 1 || num > 6) return num.toString();
  return ["I", "II", "III", "IV", "V", "VI"][num - 1];
};

const courtPositionDefinitions = {
  p1: { positionNumber: 1, arrayIndex: 0, label: 'P1 (Zag. Der./Serv.)' },
  p2: { positionNumber: 2, arrayIndex: 1, label: 'P2 (Del. Der.)' },
  p3: { positionNumber: 3, arrayIndex: 2, label: 'P3 (Del. Cen.)' },
  p4: { positionNumber: 4, arrayIndex: 3, label: 'P4 (Del. Izq.)' },
  p5: { positionNumber: 5, arrayIndex: 4, label: 'P5 (Zag. Izq.)' },
  p6: { positionNumber: 6, arrayIndex: 5, label: 'P6 (Zag. Cen.)' },
};


const teamALayout3x2 = [
  courtPositionDefinitions.p5, courtPositionDefinitions.p4,
  courtPositionDefinitions.p6, courtPositionDefinitions.p3,
  courtPositionDefinitions.p1, courtPositionDefinitions.p2,
];

const teamBLayout3x2 = [
  courtPositionDefinitions.p2, courtPositionDefinitions.p1,
  courtPositionDefinitions.p3, courtPositionDefinitions.p6,
  courtPositionDefinitions.p4, courtPositionDefinitions.p5,
];


export const CourtDisplay = ({
    teamName,
    rotationPlayerIds,
    teamPlayers,
    isServingTeam,
    liberoId,
    captainInCourtId,
    matchPlayerJerseys,
    displaySide,
    simpleMode = false,
    onPositionClick,
    isLineupEditable = false,
}: CourtDisplayProps): JSX.Element => {

  const getPlayerDetails = (playerId: string | null): Player | null => {
    if (!playerId) return null;
    return teamPlayers.find(p => p.id === playerId) || null;
  };

  const getDisplayJerseyNumber = (player: Player | null): string => {
    if (!player) return '?';
    return matchPlayerJerseys[player.id] || player.jerseyNumber || '?';
  };

  const courtLayoutToRender = displaySide === 'left' ? teamALayout3x2 : teamBLayout3x2;

  return (
    <div className={`p-2 border-2 rounded-lg shadow-sm h-full flex flex-col ${simpleMode ? 'border-teal-400 bg-orange-300' : 'border-orange-200 bg-orange-100'}`}>
      {!simpleMode && <h3 className="text-sm font-semibold text-center mb-1 text-gray-700">{teamName}</h3>}
      <div className="grid grid-cols-2 grid-rows-3 gap-1 flex-grow min-h-0">
        {courtLayoutToRender.map(({ positionNumber, arrayIndex, label }) => {
          const playerId = rotationPlayerIds[arrayIndex];
          const player = getPlayerDetails(playerId);
          const displayJersey = getDisplayJerseyNumber(player);
          const isServerPosition = positionNumber === 1;
          const isPlayerLibero = playerId !== null && playerId === liberoId;
          const isCaptainInCourt = playerId !== null && playerId === captainInCourtId;
          const playerFullName = player ? `${player.first_name} ${player.last_name}` : 'Vacío';
          const titleText = `${label} - ${displayJersey} ${playerFullName}`;
          
          const teamColorClass = displaySide === 'left' ? 'bg-blue-600' : 'bg-blue-900';
          const liberoColorClass = 'bg-pink-500';

          const isClickable = !simpleMode && isLineupEditable && onPositionClick;

          const baseClasses = `
            border rounded flex flex-col items-center justify-center p-1 text-center transition-all relative aspect-square min-h-[75px] min-w-[75px] overflow-hidden
          `;
          const stateClasses = `
            ${simpleMode ? 'border-transparent' : (isCaptainInCourt ? 'bg-amber-100 text-amber-800 border-amber-400' : isPlayerLibero ? 'bg-pink-100 text-pink-700 border-pink-300' : 'bg-white text-gray-800 border-gray-300')}
            ${isServingTeam && isServerPosition && !simpleMode ? 'ring-2 ring-offset-1 ring-green-500 shadow-lg' : ''}
          `;
          const interactionClasses = isClickable ? 'cursor-pointer hover:bg-blue-50 hover:border-blue-400' : 'cursor-default';

          const content = (
            <>
              {simpleMode ? (
                <>
                  {player && (
                    <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center ${isPlayerLibero ? liberoColorClass : teamColorClass} shadow-lg`}>
                        <span className="text-white text-2xl sm:text-3xl font-bold">{toRoman(positionNumber)}</span>
                    </div>
                  )}
                  {isServingTeam && isServerPosition && player && !isPlayerLibero && (
                      <i className="fas fa-volleyball-ball text-white text-sm absolute bottom-1 right-1" style={{ textShadow: '0 0 3px black' }}></i>
                  )}
                </>
              ) : (
                <>
                  {isCaptainInCourt && !isPlayerLibero && (
                    <i className="fas fa-crown text-amber-500 text-xs absolute top-1 left-1" title="Capitán en Cancha"></i>
                  )}
                  <span className={`text-2xl font-bold ${isPlayerLibero ? 'text-pink-700' : isCaptainInCourt ? 'text-amber-800' : 'text-blue-600'}`}>
                    {isCaptainInCourt ? <u>{displayJersey}</u> : displayJersey}
                  </span>
                  <span className="text-xs text-gray-600 leading-tight mt-0.5 truncate max-w-full px-0.5">
                    {player ? `${player.first_name.substring(0,1)}. ${player.last_name.split(' ')[0]}` : 'Vacío'}
                  </span>
                  <span className="text-xxs text-gray-500 leading-tight truncate max-w-full px-0.5">
                    {label.split('(')[0].trim()}
                  </span>
                  {isServingTeam && isServerPosition && !isPlayerLibero && (
                    <i className="fas fa-volleyball-ball text-green-600 text-xs absolute bottom-1 right-1"></i>
                  )}
                </>
              )}
            </>
          );

          return isClickable ? (
            <button
              key={`${displaySide}-${positionNumber}`}
              type="button"
              title={titleText}
              onClick={() => onPositionClick(arrayIndex)}
              className={`${baseClasses} ${stateClasses} ${interactionClasses}`}
            >
              {content}
            </button>
          ) : (
            <div
              key={`${displaySide}-${positionNumber}`}
              title={titleText}
              className={`${baseClasses} ${stateClasses} ${interactionClasses}`}
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
};