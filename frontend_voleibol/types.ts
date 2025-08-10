// types.ts

// Enums
export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Femenino',
  MIXED = 'Mixto',
}

export enum EntityType {
  SEASON = 'Temporada',
  CATEGORY = 'Categoría',
  VENUE = 'Sede',
  INSTITUTION = 'Institución',
  PLAYER = 'Jugador',
  COACH = 'Técnico',
  REFEREE = 'Árbitro',
  USER = 'Usuario',
  ROLE = 'Rol', // For role management
  PLAYER_PASS = 'PaseJugador', // For player passes
  TOURNAMENT = 'Torneo', // For tournament management
  TOURNAMENT_REGISTRATION = 'InscripcionTorneo', // For tournament registrations
  MATCH = 'Partido', // For match/fixture management
  FINANCE_ACCOUNT = 'Plan de Cuentas',
  TRANSACTION = 'Transacción',
  INCOME_VOUCHER = 'ComprobanteIngreso',
  EXPENSE_VOUCHER = 'ComprobanteEgreso',
  SUPPLIER = 'Proveedor',
  TOURNAMENT_DETAIL = 'DetalleTorneo', // New virtual entity type for navigation
  
  // LOS CONECTORES REALES
  INSTITUTIONS_REAL = "institutions_real", // PARA CONECTAR BACK Y FRONT
}

export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
}

// For Player Passes
export enum PlayerPassStatus {
  PENDING = 'Pendiente',
  APPROVED_ORIGIN = 'Aprobado Origen',
  APPROVED_DESTINATION = 'Aprobado Destino',
  APPROVED_FEDERATION = 'Aprobado Federación',
  REJECTED = 'Rechazado',
  COMPLETED = 'Completado',
  CANCELLED = 'Cancelado',
}

export enum PassType {
  DEFINITIVE = 'Definitivo',
  LOAN = 'Préstamo',
  FIRST_REGISTRATION = 'PrimerRegistro',
}

// For Tournaments
export enum TournamentFormat {
  LEAGUE_ROUND_ROBIN = 'Liga (Todos contra Todos)',
  SINGLE_ELIMINATION = 'Eliminatoria Simple',
  GROUPS_THEN_KNOCKOUT = 'Grupos y Eliminatoria',
}

export enum TournamentStatus {
  PLANNED = 'Planificado',
  ACTIVE = 'Activo',
  COMPLETED = 'Completado',
  CANCELLED = 'Cancelado',
}

export enum TournamentRegistrationMode {
  OPEN = 'open',
  INVITATIONAL = 'invitational',
}

// For Tournament Registrations
export enum TournamentRegistrationStatus {
  PENDING_APPROVAL = 'Pendiente Aprobación',
  APPROVED = 'Aprobada',
  REJECTED = 'Rechazada',
  WITHDRAWN = 'Retirada', // Player/team withdrew after approval
}

// For Matches / Fixtures
export enum MatchStatus {
  SCHEDULED = 'Programado',
  IN_PROGRESS = 'En Curso',
  COMPLETED = 'Finalizado',
  POSTPONED = 'Aplazado',
  CANCELLED = 'Cancelado',
  WALKOVER_A = 'Gana Equipo A (NP)', // NP = No Presentación
  WALKOVER_B = 'Gana Equipo B (NP)',
}

// For Finance
export enum AccountType {
  ASSET = 'Activo',
  LIABILITY = 'Pasivo',
  EQUITY = 'Patrimonio',
  INCOME = 'Ingreso',
  EXPENSE = 'Gasto',
}


// Interfaces for main entities
export interface Season {
  id: string;
  name: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  is_active: boolean;
}

export interface Category {
  id: string;
  name: string;
  min_age: number | null;
  max_age: number | null;
  gender: Gender;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  capacity: number | null;
  surface_type: string;
  contact_info: string | null; // Email o teléfono
}

export interface Institution {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  email: string;
  phone: string | null;
  logo_url: string | null; // URL to the logo image
  is_approved: boolean; // Approved by the federation
}

export interface Player {
  id: string;
  first_name: string;
  last_name: string;
  id_document: string; // DNI, Pasaporte, etc.
  birth_date: string; // YYYY-MM-DD
  gender: Gender; 
  photo_url: string | null; // URL to the player's photo
  license_id: string; // Identificador único de licencia federativa
  current_institution_id: string | null; // ID de la institución actual del jugador
  jerseyNumber: string | null; // Número de camiseta (default/global)
  position: string | null; // Posición del jugador (Ej: Armador, Central, Punta, Opuesto, Líbero)
}

export interface Coach {
  id: string;
  first_name: string;
  last_name: string;
  id_document: string;
  photo_url: string | null;
  license_id: string;
  certifications: string; // Podría ser un array o un string formateado
  current_institution_id: string | null; // ID de la institución actual del técnico
}

export interface Referee {
  id: string;
  first_name: string;
  last_name: string;
  id_document: string;
  photo_url: string | null;
  license_id: string;
  referee_category: string; // Ej: Nacional A, Provincial B
}

// User and Role Management
export interface ModulePermission {
  entityType: PermissibleEntityType; // The module/entity this permission applies to
  actions: PermissionAction[]; // Array of allowed actions
}

export interface UserRole {
  id: string;
  name: string;
  description?: string;
  permissions: ModulePermission[];
}

export interface User {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  roleId: string | null; // ID of the UserRole
  is_active: boolean;
  profileId?: string; // ID of the associated Player, Coach, Referee, or Institution record for self-management
  password?: string; // Optional: Used for storing admin-set password in localStorage for managed users
}

// Form Data Interfaces (for modals/forms)
export interface SeasonFormData {
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface CategoryFormData {
  name: string;
  min_age: number | null;
  max_age: number | null;
  gender: Gender;
}

export interface VenueFormData {
  name: string;
  address: string;
  capacity: number | null;
  surface_type: string;
  contact_info: string | null;
}

export interface InstitutionFormData {
  name: string;
  address: string;
  city: string;
  province: string;
  email: string;
  phone: string | null;
  logo_url: string | null; // Base64 string or URL for preview
  is_approved: boolean;
}

export interface PlayerFormData {
  first_name: string;
  last_name: string;
  id_document: string;
  birth_date: string;
  gender: Gender; 
  photo_url: string | null; // Base64 string or URL for preview
  license_id: string;
  current_institution_id: string | null;
  jerseyNumber: string | null;
  position: string | null;
}

export interface CoachFormData {
  first_name: string;
  last_name: string;
  id_document: string;
  photo_url: string | null; // Base64 string or URL for preview
  license_id: string;
  certifications: string;
  current_institution_id: string | null;
}

export interface RefereeFormData {
  first_name: string;
  last_name: string;
  id_document: string;
  photo_url: string | null; // Base64 string or URL for preview
  license_id: string;
  referee_category: string;
}

export interface UserFormData {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  roleId: string | null; // Selected role ID for the user
  is_active: boolean;
  password?: string; // Optional for editing, required for creation
  confirm_password?: string;
  profileId?: string; // For linking user to their specific profile entity if applicable
}

export interface UserRoleFormData {
  name: string;
  description?: string;
  permissions: ModulePermission[]; // This will be handled by RolePermissionsFormState in the form
}

// Specific types for Role Management form
// Defines which entities can have permissions set on them
export type PermissibleEntityType =
  | EntityType.SEASON
  | EntityType.CATEGORY
  | EntityType.VENUE
  | EntityType.INSTITUTION
  | EntityType.PLAYER
  | EntityType.COACH
  | EntityType.REFEREE
  | EntityType.USER
  | EntityType.PLAYER_PASS
  | EntityType.TOURNAMENT
  | EntityType.TOURNAMENT_REGISTRATION
  | EntityType.MATCH
  | EntityType.ROLE
  | EntityType.FINANCE_ACCOUNT
  | EntityType.TRANSACTION
  | EntityType.INCOME_VOUCHER
  | EntityType.EXPENSE_VOUCHER
  | EntityType.SUPPLIER;


export const ALL_PERMISSIBLE_ENTITY_TYPES: PermissibleEntityType[] = [
  EntityType.SEASON,
  EntityType.CATEGORY,
  EntityType.VENUE,
  EntityType.INSTITUTION,
  EntityType.PLAYER,
  EntityType.COACH,
  EntityType.REFEREE,
  EntityType.USER,
  EntityType.PLAYER_PASS,
  EntityType.TOURNAMENT,
  EntityType.TOURNAMENT_REGISTRATION,
  EntityType.MATCH,
  EntityType.ROLE,
  EntityType.FINANCE_ACCOUNT,
  EntityType.TRANSACTION,
  EntityType.INCOME_VOUCHER,
  EntityType.EXPENSE_VOUCHER,
  EntityType.SUPPLIER,
];

// Type guard to check if an EntityType is a PermissibleEntityType
export const isPermissibleEntityType = (entity: EntityType): entity is PermissibleEntityType => {
  // We cast to PermissibleEntityType because .includes is not smart enough to narrow.
  // The check is valid because TOURNAMENT_DETAIL is the only one missing.
  return ALL_PERMISSIBLE_ENTITY_TYPES.includes(entity as PermissibleEntityType);
};

// Structure for managing permissions in the Role form state
export type RolePermissionsFormState = {
  [K in PermissibleEntityType]?: { // K is one of the PermissibleEntityTypes e.g. EntityType.SEASON
    [A in PermissionAction]?: boolean; // A is one of PermissionAction e.g. 'create'
  };
};

// Player Pass System Types
export interface PlayerPass {
  id: string;
  playerId: string; // FK to Player.id
  seasonId: string; // FK to Season.id
  originInstitutionId: string | null; // FK to Institution.id, null if first registration
  destinationInstitutionId: string; // FK to Institution.id
  passType: PassType;
  requestDate: string; // YYYY-MM-DD
  approvalDate: string | null; // YYYY-MM-DD, final approval date
  status: PlayerPassStatus;
  startDate: string; // YYYY-MM-DD, effective start date of the pass
  endDate: string | null; // YYYY-MM-DD, for loans or temporary passes
  notes: string | null;
  documentUrl: string | null; // URL to an attached document (e.g., pass form)
}

export interface PlayerPassFormData {
  playerId: string | null; // Selected player ID
  seasonId: string | null; // Selected season ID
  originInstitutionId: string | null; // Selected origin institution ID
  destinationInstitutionId: string | null; // Selected destination institution ID
  passType: PassType | ''; // Allow empty for initial select state
  requestDate: string; // YYYY-MM-DD
  approvalDate?: string | null; // YYYY-MM-DD, optional initially
  status: PlayerPassStatus | ''; // Allow empty for initial select state
  startDate: string; // YYYY-MM-DD
  endDate?: string | null; // YYYY-MM-DD, for loans
  notes?: string | null;
  documentUrl?: string | null; // URL to an attached document
}

// Tournament System Types
export interface VolleyballRuleSet {
  pointsFor3_0Win?: number;
  pointsFor3_1Win?: number;
  pointsFor3_2Win?: number;
  pointsFor3_2Loss?: number;
  pointsFor2_0Win?: number;
  pointsFor2_1Win?: number;
  pointsFor2_1Loss?: number;
  tieBreakingPolicy: string | null;
}

export interface Tournament {
  id: string;
  name: string;
  seasonId: string;
  categoryIds: string[];
  startDate: string;
  endDate: string;
  registrationStartDate: string;
  registrationEndDate: string;
  status: TournamentStatus;
  description: string | null;
  registrationMode: TournamentRegistrationMode;
  maxTeamsPerCategory: number | null;
  maxPlayersPerTeam?: number | null;
  participantInstitutionIds: string[];
}

export interface TournamentFormData {
  name: string;
  seasonId: string | null;
  categoryIds: string[];
  startDate: string;
  endDate: string;
  registrationStartDate: string;
  registrationEndDate: string;
  status: TournamentStatus | '';
  description: string;
  registrationMode: TournamentRegistrationMode | '';
  maxTeamsPerCategory: string;
  participantInstitutionIds: string[];
}

export interface TournamentCategoryConfig {
  id: string; // Composite key, e.g., `${tournamentId}_${categoryId}`
  tournamentId: string;
  categoryId: string;
  isLocked: boolean;
  format: TournamentFormat;
  bestOf: 3 | 5;
  rules: VolleyballRuleSet | null;
  leagueRounds?: number;
  hasPlayoffs?: boolean;
  playoffTeamsCount?: number;
  octavosBestOf?: 1 | 3 | 5;
  quarterfinalsBestOf?: 1 | 3 | 5;
  semifinalsBestOf?: 1 | 3 | 5;
  finalBestOf?: 1 | 3 | 5;
}

export interface TournamentCategoryConfigFormData {
  format: TournamentFormat | '';
  bestOf: '3' | '5' | '';
  rules_pointsFor3_0Win: string;
  rules_pointsFor3_1Win: string;
  rules_pointsFor3_2Win: string;
  rules_pointsFor3_2Loss: string;
  rules_pointsFor2_0Win: string;
  rules_pointsFor2_1Win: string;
  rules_pointsFor2_1Loss: string;
  rules_tieBreakingPolicy: string;
  leagueRounds: string;
  hasPlayoffs: boolean;
  playoffTeamsCount: string;
  octavosBestOf: '1' | '3' | '5' | '';
  quarterfinalsBestOf: '1' | '3' | '5' | '';
  semifinalsBestOf: '1' | '3' | '5' | '';
  finalBestOf: '1' | '3' | '5' | '';
}

// Tournament Registration System Types
export interface TournamentRegistration {
  id: string;
  institutionId: string; 
  tournamentId: string; 
  categoryId: string;
  teamName: string | null; 
  registrationDate: string; 
  status: TournamentRegistrationStatus;
  playerIds: string[]; 
  notes: string | null;
}

export interface TournamentRegistrationFormData {
  institutionId: string | null; 
  tournamentId: string | null; 
  categoryId: string | null;
  teamName: string; 
  registrationDate: string;
  status: TournamentRegistrationStatus | ''; 
  notes: string;
}

// Match / Fixture System Types

// Detailed score for a single set, including lineups and timeouts for that set
export interface MatchSetScore {
  setNumber: number;
  teamAScore: number;
  teamBScore: number;
  isCompleted: boolean;
  teamAStartingLineupPlayerIds: string[]; // Players who started the set for Team A (ordered 1-6)
  teamBStartingLineupPlayerIds: string[]; // Players who started the set for Team B (ordered 1-6)
  teamARotationPlayerIds: (string | null)[]; // Current player IDs in court positions 1-6 for Team A
  teamBRotationPlayerIds: (string | null)[]; // Current player IDs in court positions 1-6 for Team B
  teamATimeoutsCalled: number; // Count of timeouts called by Team A in this set
  teamBTimeoutsCalled: number; // Count of timeouts called by Team B in this set
  whoServesFirstInSet: 'A' | 'B' | null; // Which team was designated to serve first
  currentServingTeamForSet: 'A' | 'B' | null; // Which team is currently serving
  captainInCourtForSetTeamA: string | null; // Player ID of captain in court for Team A this set
  captainInCourtForSetTeamB: string | null; // Player ID of captain in court for Team B this set
}

// Represents a player substitution event
export interface Substitution {
  id: string;
  matchId: string; // FK to Match.id
  setNumber: number; // Set number in which substitution occurred
  teamRegistrationId: string; // Team that made the substitution (FK to TournamentRegistration.id)
  playerOutId: string; // Player leaving the court (FK to Player.id)
  playerInId: string; // Player entering the court (FK to Player.id)
  scoreAtSubstitution: { teamAScore: number; teamBScore: number }; // Score when substitution happened
  timestamp: string; // ISO string for when it happened
  isLiberoSubstitution?: boolean;
}

export interface Match {
  id: string;
  tournamentId: string;
  categoryId: string; // A match now belongs to a specific category within a tournament
  round: string; 
  matchNumberInTournament: number; 
  teamARegistrationId: string | null; 
  teamBRegistrationId: string | null; 
  teamASetsWon: number | null;
  teamBSetsWon: number | null;
  detailedSetScores: MatchSetScore[]; // Replaces simple setScores
  matchDate: string | null; 
  matchTime: string | null; 
  venueId: string | null; 
  
  // Officiating Team
  mainRefereeId: string | null; // 1er Árbitro (Required for scoresheet finalization)
  secondRefereeId: string | null; // 2do Árbitro
  scorerUserId: string | null; // Planillero
  assistantScorerUserId: string | null; // Asistente Planillero
  commissionerUserId: string | null; // Veedor
  lineJudge1Id: string | null;
  lineJudge2Id: string | null;
  lineJudge3Id: string | null;
  lineJudge4Id: string | null;
  
  status: MatchStatus;
  notes: string | null;
  winnerRegistrationId: string | null; 
  
  // New fields for advanced scoresheet
  currentSetNumberPlaying: number | null; // Tracks the set currently being scored
  playerJerseyNumbers: { [playerId: string]: string | null; }; // Match-specific jersey numbers

  // Libero currently active on court (might be managed by substitution logic)
  liberoPlayerAId: string | null; 
  liberoPlayerBId: string | null; 
  
  substitutions: Substitution[]; // Log of all substitutions in the match
  
  // Match-level team designations
  captainIdTeamA: string | null; // Designated team captain for Team A
  captainIdTeamB: string | null; // Designated team captain for Team B
  designatedLiberoIdsTeamA: string[]; // Up to two designated liberos for Team A for the match
  designatedLiberoIdsTeamB: string[]; // Up to two designated liberos for Team B for the match

  // Match Roster
  teamAMatchRoster?: string[];
  teamBMatchRoster?: string[];
}

export interface MatchFormData {
  tournamentId: string; 
  categoryId: string;
  round: string;
  matchNumberInTournament: string; 
  teamARegistrationId: string | null;
  teamBRegistrationId: string | null;
  teamASetsWon: string; 
  teamBSetsWon: string; 
  matchDate: string; 
  matchTime: string; 
  venueId: string | null;
  mainRefereeId: string | null; // Basic assignment from fixture form
  secondRefereeId: string | null; // Basic assignment from fixture form
  scorerUserId: string | null; // Basic assignment from fixture form
  status: MatchStatus | ''; 
  notes: string;
}


// --- Finance Module Types ---

export interface FinanceAccount {
  id: string;
  name: string;
  code: string; // e.g., "1.01.01"
  type: AccountType;
  description: string | null;
  is_active: boolean;
  is_debit: boolean; // True if it's a Debit account (Assets, Expenses), false for Credit (Liabilities, Equity, Income)
  parent_id: string | null; // For hierarchical structure
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  debit_account_id: string; // Account to be debited
  credit_account_id: string; // Account to be credited
  related_entity_type?: EntityType; // e.g., 'InscripcionTorneo'
  related_entity_id?: string; // e.g., the ID of the tournament registration
  notes: string | null;
}

export interface IncomeVoucher {
  id: string;
  voucherNumber: number; // e.g. 20240001
  date: string;
  institutionId: string; // Who is paying us
  description: string;
  amount: number;
  incomeAccountId: string; // FK to FinanceAccount (type: Income)
  transactionId: string; // FK to Transaction
  notes: string | null;
}

export interface ExpenseVoucher {
  id: string;
  voucherNumber: number;
  date: string;
  supplierId: string; // Who we are paying
  description: string;
  amount: number;
  expenseAccountId: string; // FK to FinanceAccount (type: Expense)
  transactionId: string; // FK to Transaction
  notes: string | null;
}

export interface Supplier {
  id: string;
  name: string;
  tax_id: string | null; // CUIT/CUIL
  contact_info: string | null;
}

export interface FinanceAccountFormData {
  name: string;
  code: string;
  type: AccountType | '';
  description: string;
  is_active: boolean;
  parent_id: string | null;
}

export interface TransactionFormData {
  date: string;
  description: string;
  amount: string;
  debit_account_id: string | null;
  credit_account_id: string | null;
  notes: string;
}

export interface IncomeVoucherFormData {
    date: string;
    institutionId: string | null;
    description: string;
    amount: string;
    incomeAccountId: string | null;
    notes: string;
}

export interface ExpenseVoucherFormData {
    date: string;
    supplierId: string | null;
    description: string;
    amount: string;
    expenseAccountId: string | null;
    notes: string;
}

export interface SupplierFormData {
  name: string;
  tax_id: string | null;
  contact_info: string | null;
}