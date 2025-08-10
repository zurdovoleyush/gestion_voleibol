import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Tournament,
  Category,
  TournamentRegistration,
  TournamentCategoryConfig,
  TournamentCategoryConfigFormData,
  TournamentFormat,
  VolleyballRuleSet,
  Match,
  MatchStatus
} from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';

const TOURNAMENTS_STORAGE_KEY = 'sgfv_tournaments';
const CATEGORIES_STORAGE_KEY = 'sgfv_categories';
const REGISTRATIONS_STORAGE_KEY = 'sgfv_tournament_registrations';
const CONFIGS_STORAGE_KEY = 'sgfv_tournament_category_configs';
const MATCHES_STORAGE_KEY = 'sgfv_matches';

const tournamentFormatOptions = Object.values(TournamentFormat).map(tf => ({ value: tf, label: tf }));

const initialCategoryConfigFormData: TournamentCategoryConfigFormData = {
  format: '',
  bestOf: '5',
  rules_pointsFor3_0Win: '3',
  rules_pointsFor3_1Win: '3',
  rules_pointsFor3_2Win: '2',
  rules_pointsFor3_2Loss: '1',
  rules_pointsFor2_0Win: '2',
  rules_pointsFor2_1Win: '2',
  rules_pointsFor2_1Loss: '1',
  rules_tieBreakingPolicy: '',
  leagueRounds: '1',
  hasPlayoffs: false,
  playoffTeamsCount: '8',
  octavosBestOf: '1',
  quarterfinalsBestOf: '1',
  semifinalsBestOf: '1',
  finalBestOf: '1',
};

const createNewMatchObject = (
    tournamentId: string,
    categoryId: string,
    round: string,
    matchNumber: number,
    teamAId: string,
    teamBId: string
): Match => {
    return {
        id: `m_${tournamentId}_${categoryId}_${matchNumber}_${Date.now()}`,
        tournamentId,
        categoryId,
        round,
        matchNumberInTournament: matchNumber,
        teamARegistrationId: teamAId,
        teamBRegistrationId: teamBId,
        teamASetsWon: null, teamBSetsWon: null,
        detailedSetScores: Array.from({ length: 5 }, (_, i) => ({ setNumber: i + 1, teamAScore: 0, teamBScore: 0, isCompleted: false, teamAStartingLineupPlayerIds: [], teamBStartingLineupPlayerIds: [], teamARotationPlayerIds: Array(6).fill(null), teamBRotationPlayerIds: Array(6).fill(null), teamATimeoutsCalled: 0, teamBTimeoutsCalled: 0, whoServesFirstInSet: null, currentServingTeamForSet: null, captainInCourtForSetTeamA: null, captainInCourtForSetTeamB: null })),
        matchDate: null, matchTime: null, venueId: null,
        mainRefereeId: null, secondRefereeId: null, scorerUserId: null,
        status: MatchStatus.SCHEDULED, notes: null, winnerRegistrationId: null,
        currentSetNumberPlaying: null, playerJerseyNumbers: {},
        liberoPlayerAId: null, liberoPlayerBId: null, substitutions: [],
        assistantScorerUserId: null, commissionerUserId: null,
        lineJudge1Id: null, lineJudge2Id: null, lineJudge3Id: null, lineJudge4Id: null,
        captainIdTeamA: null, captainIdTeamB: null,
        designatedLiberoIdsTeamA: [], designatedLiberoIdsTeamB: [],
        teamAMatchRoster: [], teamBMatchRoster: [],
    };
};

const generateRoundRobinFixtures = (teams: TournamentRegistration[], tournamentId: string, categoryId: string): Match[] => {
    const localTeams = [...teams];
    if (localTeams.length < 2) return [];
    if (localTeams.length % 2 !== 0) {
        localTeams.push({ id: 'BYE_TEAM_ID' } as any);
    }
    const numRounds = localTeams.length - 1;
    const matches: Match[] = [];
    let matchNumber = 1;
    for (let round = 0; round < numRounds; round++) {
        for (let i = 0; i < localTeams.length / 2; i++) {
            const teamA = localTeams[i];
            const teamB = localTeams[localTeams.length - 1 - i];
            if (teamA.id !== 'BYE_TEAM_ID' && teamB.id !== 'BYE_TEAM_ID') {
                matches.push(createNewMatchObject(tournamentId, categoryId, `Ronda ${round + 1}`, matchNumber++, teamA.id, teamB.id));
            }
        }
        localTeams.splice(1, 0, localTeams.pop()!);
    }
    return matches;
};

const generateSingleEliminationFixtures = (teams: TournamentRegistration[], tournamentId: string, categoryId: string): Match[] => {
    const shuffledTeams = [...teams].sort(() => 0.5 - Math.random());
    const matches: Match[] = [];
    let matchNumber = 1;
    for (let i = 0; i < Math.floor(shuffledTeams.length / 2); i++) {
        matches.push(createNewMatchObject(tournamentId, categoryId, 'Ronda 1', matchNumber++, shuffledTeams[i*2].id, shuffledTeams[i*2+1].id));
    }
    return matches;
};

interface TournamentDetailProps {
    tournamentId: string;
    onNavigateToFixture: (tournamentId: string, categoryId: string) => void;
    onNavigateBack: () => void;
}

export const TournamentDetail = ({ tournamentId, onNavigateToFixture, onNavigateBack }: TournamentDetailProps) => {
    const [tournament, setTournament] = useState<Tournament | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
    const [configs, setConfigs] = useState<TournamentCategoryConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
    const [currentCategoryToConfigure, setCurrentCategoryToConfigure] = useState<Category | null>(null);
    const [configFormData, setConfigFormData] = useState<TournamentCategoryConfigFormData>(initialCategoryConfigFormData);
    const [existingConfig, setExistingConfig] = useState<TournamentCategoryConfig | null>(null);

    useEffect(() => {
        setIsLoading(true);
        try {
            const allTournaments = JSON.parse(localStorage.getItem(TOURNAMENTS_STORAGE_KEY) || '[]');
            setTournament(allTournaments.find((t: Tournament) => t.id === tournamentId) || null);

            const allCategories = JSON.parse(localStorage.getItem(CATEGORIES_STORAGE_KEY) || '[]');
            setCategories(allCategories);

            const allRegistrations = JSON.parse(localStorage.getItem(REGISTRATIONS_STORAGE_KEY) || '[]');
            setRegistrations(allRegistrations.filter((r: TournamentRegistration) => r.tournamentId === tournamentId));
            
            const allConfigs = JSON.parse(localStorage.getItem(CONFIGS_STORAGE_KEY) || '[]');
            setConfigs(allConfigs.filter((c: TournamentCategoryConfig) => c.tournamentId === tournamentId));

        } catch (error) {
            console.error("Error loading tournament details:", error);
        } finally {
            setIsLoading(false);
        }
    }, [tournamentId]);

    const handleOpenConfigModal = useCallback((category: Category) => {
        setCurrentCategoryToConfigure(category);
        const existing = configs.find(c => c.categoryId === category.id);
        setExistingConfig(existing || null);
        if (existing) {
            setConfigFormData({
                format: existing.format,
                bestOf: existing.bestOf.toString() as '3' | '5',
                rules_pointsFor3_0Win: existing.rules?.pointsFor3_0Win?.toString() ?? '',
                rules_pointsFor3_1Win: existing.rules?.pointsFor3_1Win?.toString() ?? '',
                rules_pointsFor3_2Win: existing.rules?.pointsFor3_2Win?.toString() ?? '',
                rules_pointsFor3_2Loss: existing.rules?.pointsFor3_2Loss?.toString() ?? '',
                rules_pointsFor2_0Win: existing.rules?.pointsFor2_0Win?.toString() ?? '',
                rules_pointsFor2_1Win: existing.rules?.pointsFor2_1Win?.toString() ?? '',
                rules_pointsFor2_1Loss: existing.rules?.pointsFor2_1Loss?.toString() ?? '',
                rules_tieBreakingPolicy: existing.rules?.tieBreakingPolicy || '',
                leagueRounds: existing.leagueRounds?.toString() || '1',
                hasPlayoffs: existing.hasPlayoffs || false,
                playoffTeamsCount: existing.playoffTeamsCount?.toString() || '8',
                octavosBestOf: existing.octavosBestOf?.toString() as '1' | '3' | '5' | '' || '1',
                quarterfinalsBestOf: existing.quarterfinalsBestOf?.toString() as '1' | '3' | '5' | '' || '1',
                semifinalsBestOf: existing.semifinalsBestOf?.toString() as '1' | '3' | '5' | '' || '1',
                finalBestOf: existing.finalBestOf?.toString() as '1' | '3' | '5' | '' || '1',
            });
        } else {
            setConfigFormData(initialCategoryConfigFormData);
        }
        setIsConfigModalOpen(true);
    }, [configs]);

    const handleConfigInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            setConfigFormData(prev => ({...prev, [name]: (e.target as HTMLInputElement).checked }));
        } else {
            setConfigFormData(prev => ({ ...prev, [name]: value }));
        }
    }, []);

    const handleSaveConfigAndGenerateFixture = useCallback(() => {
        if (!currentCategoryToConfigure || !configFormData.format || !configFormData.bestOf) {
            alert("Formato y 'Mejor de' son obligatorios.");
            return;
        }

        const parseNumericInput = (val: string): number | null => val.trim() === '' ? null : parseInt(val, 10);
        const parseBestOf = (val: string): 1 | 3 | 5 | undefined => val ? parseInt(val, 10) as 1 | 3 | 5 : undefined;

        const rules: VolleyballRuleSet = { tieBreakingPolicy: configFormData.rules_tieBreakingPolicy.trim() || null };
        if (configFormData.bestOf === '5') {
            rules.pointsFor3_0Win = parseNumericInput(configFormData.rules_pointsFor3_0Win) ?? 3;
            rules.pointsFor3_1Win = parseNumericInput(configFormData.rules_pointsFor3_1Win) ?? 3;
            rules.pointsFor3_2Win = parseNumericInput(configFormData.rules_pointsFor3_2Win) ?? 2;
            rules.pointsFor3_2Loss = parseNumericInput(configFormData.rules_pointsFor3_2Loss) ?? 1;
        } else {
            rules.pointsFor2_0Win = parseNumericInput(configFormData.rules_pointsFor2_0Win) ?? 2;
            rules.pointsFor2_1Win = parseNumericInput(configFormData.rules_pointsFor2_1Win) ?? 2;
            rules.pointsFor2_1Loss = parseNumericInput(configFormData.rules_pointsFor2_1Loss) ?? 1;
        }

        const newConfig: TournamentCategoryConfig = {
            id: `${tournamentId}_${currentCategoryToConfigure.id}`,
            tournamentId,
            categoryId: currentCategoryToConfigure.id,
            isLocked: true,
            format: configFormData.format as TournamentFormat,
            bestOf: parseInt(configFormData.bestOf, 10) as 3 | 5,
            rules,
            leagueRounds: parseNumericInput(configFormData.leagueRounds) ?? undefined,
            hasPlayoffs: configFormData.hasPlayoffs,
            playoffTeamsCount: configFormData.hasPlayoffs ? parseNumericInput(configFormData.playoffTeamsCount) : undefined,
            octavosBestOf: configFormData.hasPlayoffs ? parseBestOf(configFormData.octavosBestOf) : undefined,
            quarterfinalsBestOf: configFormData.hasPlayoffs ? parseBestOf(configFormData.quarterfinalsBestOf) : undefined,
            semifinalsBestOf: configFormData.hasPlayoffs ? parseBestOf(configFormData.semifinalsBestOf) : undefined,
            finalBestOf: configFormData.hasPlayoffs ? parseBestOf(configFormData.finalBestOf) : undefined,
        };

        const allConfigs = JSON.parse(localStorage.getItem(CONFIGS_STORAGE_KEY) || '[]');
        const updatedConfigs = [...allConfigs.filter((c: any) => c.id !== newConfig.id), newConfig];
        localStorage.setItem(CONFIGS_STORAGE_KEY, JSON.stringify(updatedConfigs));
        setConfigs(updatedConfigs);

        const teamsForFixture = registrations.filter(r => r.categoryId === currentCategoryToConfigure.id);
        let newMatches: Match[] = [];
        if (configFormData.format === TournamentFormat.LEAGUE_ROUND_ROBIN) {
            newMatches = generateRoundRobinFixtures(teamsForFixture, tournamentId, currentCategoryToConfigure.id);
        } else if (configFormData.format === TournamentFormat.SINGLE_ELIMINATION) {
            newMatches = generateSingleEliminationFixtures(teamsForFixture, tournamentId, currentCategoryToConfigure.id);
        } else {
            alert("Generación de fixture para este formato aún no implementada.");
        }

        if (newMatches.length > 0) {
            const allMatches = JSON.parse(localStorage.getItem(MATCHES_STORAGE_KEY) || '[]');
            const updatedMatches = [...allMatches, ...newMatches];
            localStorage.setItem(MATCHES_STORAGE_KEY, JSON.stringify(updatedMatches));
        }

        setIsConfigModalOpen(false);
    }, [configFormData, currentCategoryToConfigure, tournamentId, registrations]);


    if (isLoading) return <div className="p-6 text-center"><i className="fas fa-spinner fa-spin text-2xl text-blue-500"></i></div>;
    if (!tournament) return <div className="p-6 bg-red-100 text-red-700 rounded-md">Error: Torneo no encontrado.</div>;

    const tournamentCategories = tournament.categoryIds.map(id => categories.find(c => c.id === id)).filter(Boolean) as Category[];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">{tournament.name}</h1>
                    <p className="text-gray-500">{tournament.description}</p>
                </div>
                <Button onClick={onNavigateBack} variant="secondary" size="sm" leftIcon={<i className="fas fa-arrow-left"></i>}>
                    Volver a Lista de Torneos
                </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tournamentCategories.map(category => {
                    const categoryRegistrations = registrations.filter(r => r.categoryId === category.id);
                    const categoryConfig = configs.find(c => c.categoryId === category.id);
                    return (
                        <div key={category.id} className="bg-white border rounded-lg shadow-md p-4 flex flex-col justify-between">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-800">{category.name}</h3>
                                <p className="text-gray-600">
                                    <span className="font-bold text-2xl text-blue-600">{categoryRegistrations.length}</span> Equipos Inscritos
                                </p>
                                {categoryConfig && (
                                    <div className="text-xs mt-2 p-2 bg-gray-50 rounded">
                                        <p><strong>Formato:</strong> {categoryConfig.format}</p>
                                        <p><strong>Mejor de:</strong> {categoryConfig.bestOf} sets</p>
                                        {categoryConfig.hasPlayoffs && <p><strong>Playoffs:</strong> {categoryConfig.playoffTeamsCount} equipos</p>}
                                    </div>
                                )}
                            </div>
                            <div className="mt-4 flex flex-col space-y-2">
                                <Button
                                    variant={categoryConfig?.isLocked ? "secondary" : "primary"}
                                    onClick={() => handleOpenConfigModal(category)}
                                    leftIcon={<i className="fas fa-cogs"></i>}
                                >
                                    {categoryConfig?.isLocked ? "Ver Configuración" : "Configurar Formato"}
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => onNavigateToFixture(tournamentId, category.id)}
                                    disabled={!categoryConfig?.isLocked}
                                    title={!categoryConfig?.isLocked ? "Configure el formato para ver el fixture" : ""}
                                    leftIcon={<i className="fas fa-calendar-alt"></i>}
                                >
                                    Ver Fixture
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {isConfigModalOpen && currentCategoryToConfigure && (
                <Modal isOpen={isConfigModalOpen} onClose={() => setIsConfigModalOpen(false)} title={`Configurar Formato: ${currentCategoryToConfigure.name}`} size="2xl">
                    <form onSubmit={(e) => { e.preventDefault(); handleSaveConfigAndGenerateFixture(); }} className="space-y-6">
                       <div className="border-b pb-4">
                        <h3 className="text-lg font-medium">Formato y Reglamento</h3>
                         <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                           <Select label="Formato" name="format" value={configFormData.format} onChange={handleConfigInputChange} options={tournamentFormatOptions} required disabled={existingConfig?.isLocked} />
                           <Select label="Mejor de" name="bestOf" value={configFormData.bestOf} onChange={handleConfigInputChange} options={[{value: '3', label: '3 sets'}, {value: '5', label: '5 sets'}]} required disabled={existingConfig?.isLocked} />
                         </div>
                       </div>
                        
                        {configFormData.format === TournamentFormat.LEAGUE_ROUND_ROBIN && (
                         <div className="border-b pb-4">
                            <h3 className="text-lg font-medium">Liga y Playoffs</h3>
                             <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Input label="N° de Ruedas" name="leagueRounds" type="number" min="1" value={configFormData.leagueRounds} onChange={handleConfigInputChange} disabled={existingConfig?.isLocked} />
                                <div className="flex items-center pt-7"><input type="checkbox" id="hasPlayoffs" name="hasPlayoffs" checked={configFormData.hasPlayoffs} onChange={handleConfigInputChange} className="h-4 w-4" disabled={existingConfig?.isLocked} /><label htmlFor="hasPlayoffs" className="ml-2">Tiene Playoffs</label></div>
                             </div>
                             {configFormData.hasPlayoffs && (
                                <div className="mt-4 p-2 bg-gray-50 rounded grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                    <Select label="Clasifican" name="playoffTeamsCount" value={configFormData.playoffTeamsCount} onChange={handleConfigInputChange} options={[{value: '2', label: '2'},{value: '4', label: '4'},{value: '8', label: '8'},{value: '16', label: '16'}]} disabled={existingConfig?.isLocked}/>
                                    {Number(configFormData.playoffTeamsCount) >= 16 && <Select label="Octavos" name="octavosBestOf" value={configFormData.octavosBestOf} onChange={handleConfigInputChange} options={[{value:'1', label:'1 p.'},{value:'3', label:'3 p.'},{value:'5', label:'5 p.'}]} disabled={existingConfig?.isLocked}/>}
                                    {Number(configFormData.playoffTeamsCount) >= 8 && <Select label="Cuartos" name="quarterfinalsBestOf" value={configFormData.quarterfinalsBestOf} onChange={handleConfigInputChange} options={[{value:'1', label:'1 p.'},{value:'3', label:'3 p.'},{value:'5', label:'5 p.'}]} disabled={existingConfig?.isLocked}/>}
                                    {Number(configFormData.playoffTeamsCount) >= 4 && <Select label="Semis" name="semifinalsBestOf" value={configFormData.semifinalsBestOf} onChange={handleConfigInputChange} options={[{value:'1', label:'1 p.'},{value:'3', label:'3 p.'},{value:'5', label:'5 p.'}]} disabled={existingConfig?.isLocked}/>}
                                    {Number(configFormData.playoffTeamsCount) >= 2 && <Select label="Final" name="finalBestOf" value={configFormData.finalBestOf} onChange={handleConfigInputChange} options={[{value:'1', label:'1 p.'},{value:'3', label:'3 p.'},{value:'5', label:'5 p.'}]} disabled={existingConfig?.isLocked}/>}
                                </div>
                             )}
                         </div>
                        )}

                       <div className="flex justify-end space-x-3 pt-3">
                           <Button type="button" variant="secondary" onClick={() => setIsConfigModalOpen(false)}>Cancelar</Button>
                           {!existingConfig?.isLocked && (
                               <Button type="submit">Guardar y Generar Fixture</Button>
                           )}
                       </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};
