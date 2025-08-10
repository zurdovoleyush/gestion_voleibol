import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { LoginScreen } from './components/LoginScreen';
import { EntityType, PermissionAction, User, ModulePermission, PermissibleEntityType, isPermissibleEntityType } from './types';
import { Button } from './components/ui/Button';
import { SeasonManager } from './components/SeasonManager';
import { CategoryManager } from './components/CategoryManager';
import { VenueManager } from './components/VenueManager';
import { InstitutionManager } from './components/InstitutionManager';
import { PlayerManager } from './components/PlayerManager';
import { CoachManager } from './components/CoachManager';
import { RefereeManager } from './components/RefereeManager';
import UserManager from './components/UserManager';
import { RoleManager } from './components/RoleManager'; 
import { PlayerPassManager } from './components/PlayerPassManager';
import { TournamentManager } from './components/TournamentManager';
import { TournamentRegistrationManager } from './components/TournamentRegistrationManager';
import { FixtureManager } from './components/FixtureManager';
import { TournamentDetail } from './components/TournamentDetail';
import { FinancialManager } from './components/FinancialManager';
import { SupplierManager } from './components/SupplierManager';
import { RefereeDashboard } from './components/RefereeDashboard';
import Institutions from "./components/Institutions";
import Seasons from "./components/Seasons";

const App = (): JSX.Element => {
  const [activeView, setActiveView] = useState<EntityType>(EntityType.SEASON);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<ModulePermission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentDetailTournamentId, setCurrentDetailTournamentId] = useState<string | null>(null);
  const [currentFixture, setCurrentFixture] = useState<{tournamentId: string, categoryId: string} | null>(null);
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);

  const isAuthenticated = !!currentUser;

  useEffect(() => {
    const initializeUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const user = await getCurrentUser(token);
          const role = await getUserRole(user.roleId);
          setCurrentUser(user);
          setPermissions(role.permissions);
        } catch (err) {
          console.error('Error loading user', err);
          localStorage.removeItem('token');
        }
      }
      setIsLoading(false);
    };
    initializeUser();
  }, []);

  const handleLoginSuccess = async (username: string, password: string): Promise<boolean> => {
    try {
      const { access } = await loginUser(username, password);
      localStorage.setItem('token', access);
      const user = await getCurrentUser(access);
      const role = await getUserRole(user.roleId);
      setCurrentUser(user);
      setPermissions(role.permissions);
      setActiveView(EntityType.SEASON);
      setIsSidebarHidden(false);
      return true;
    } catch (error) {
      console.error("Login failed", error);
      return false;
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('token');
    setActiveView(EntityType.SEASON);
    setCurrentDetailTournamentId(null);
    setCurrentFixture(null);
    setIsSidebarHidden(false);
  };

  const hasPermission = (entityType: PermissibleEntityType, action: PermissionAction): boolean => {
    return permissions.some(p => p.entityType === entityType && p.actions.includes(action));
  };

  const renderActiveView = () => {
    if (!currentUser) return null;

    if(activeView === EntityType.TOURNAMENT_DETAIL && currentDetailTournamentId) {
        return <TournamentDetail tournamentId={currentDetailTournamentId} onNavigateToFixture={() => {}} onNavigateBack={() => setActiveView(EntityType.TOURNAMENT)} />;
    }

    switch (activeView) {
      case EntityType.SEASON: return <Seasons />;
      case EntityType.CATEGORY: return <CategoryManager />;
      case EntityType.VENUE: return <VenueManager />;
      case EntityType.INSTITUTION: return <Institutions />;
      case EntityType.PLAYER: return <PlayerManager currentUserRoleName={currentUser.roleId} currentUserPrimaryInstitutionId={currentUser.profileId ?? null} />;
      case EntityType.COACH: return <CoachManager currentUserRoleName={currentUser.roleId} currentUserPrimaryInstitutionId={currentUser.profileId ?? null} />;
      case EntityType.REFEREE: return <RefereeManager currentUserRoleName={currentUser.roleId} />;
      case EntityType.USER: return <UserManager roles={[]} isLoadingRoles={false} />;
      case EntityType.ROLE: return <RoleManager roles={[]} setRoles={() => {}} isLoading={false} setIsLoading={() => {}} />;
      case EntityType.PLAYER_PASS: return <PlayerPassManager currentUserRoleName={currentUser.roleId} currentUserPrimaryInstitutionId={currentUser.profileId ?? null} />;
      case EntityType.TOURNAMENT: return <TournamentManager onNavigateToDetail={(id) => setCurrentDetailTournamentId(id)} />;
      case EntityType.TOURNAMENT_REGISTRATION: return <TournamentRegistrationManager currentUserRoleName={currentUser.roleId} currentUserPrimaryInstitutionId={currentUser.profileId ?? null} />;
      case EntityType.MATCH: return <FixtureManager tournamentId={currentFixture?.tournamentId || ''} categoryId={currentFixture?.categoryId || ''} onNavigateBack={() => setActiveView(EntityType.TOURNAMENT_DETAIL)} />;
      case EntityType.FINANCE_ACCOUNT:
      case EntityType.TRANSACTION:
      case EntityType.INCOME_VOUCHER:
      case EntityType.EXPENSE_VOUCHER: return <FinancialManager />;
      case EntityType.SUPPLIER: return <SupplierManager />;
      default: return <div className="text-red-500">Vista no encontrada</div>;
    }
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-gray-100"><i className="fas fa-spinner fa-spin text-4xl text-blue-500"></i></div>;
  }

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-gray-100 font-inter text-gray-800">
      {!isSidebarHidden && (
        <Sidebar 
          activeView={activeView} 
          onNavClick={setActiveView} 
          onLogout={handleLogout} 
          userPermissions={permissions}
        />
      )}
      <main className={isSidebarHidden ? "w-full h-full overflow-y-auto" : "flex-1 p-6 sm:p-8 md:p-10 overflow-y-auto"}>
        {renderActiveView()}
      </main>
    </div>
  );
};

export default App;
