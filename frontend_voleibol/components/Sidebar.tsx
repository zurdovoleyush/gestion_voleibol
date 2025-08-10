import React from 'react';
import { EntityType, PermissionAction, PermissibleEntityType } from '../types';
import { Button } from './ui/Button';

interface SidebarProps {
  activeView: EntityType;
  onNavClick: (view: EntityType) => void;
  onLogout: () => void;
  userPermissions: { entityType: PermissibleEntityType; actions: PermissionAction[] }[];
}

interface NavItemProps {
  view: EntityType;
  label: string;
  iconClass: string;
  isActive: boolean;
  onClick: (view: EntityType) => void;
}

const NavItem = ({ view, label, iconClass, isActive, onClick }: NavItemProps) => (
  <li role="menuitem">
    <button
      className={`
        w-full flex items-center px-4 py-3 text-left cursor-pointer rounded-lg
        transition-all duration-200 ease-in-out transform hover:scale-105
        focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75
        ${isActive ? 'bg-blue-700 text-white shadow-lg' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}
      `}
      onClick={() => onClick(view)}
      aria-current={isActive ? 'page' : undefined}
    >
      <i className={`${iconClass} w-6 h-6 mr-3 text-lg transition-transform duration-200 ${isActive ? 'rotate-[-5deg]' : ''}`}></i>
      <span className="font-medium text-sm">{label}</span>
    </button>
  </li>
);

export const Sidebar = ({ activeView, onNavClick, onLogout, userPermissions }: SidebarProps) => {
  const hasPermission = (entityType: PermissibleEntityType, action: PermissionAction) =>
    userPermissions?.some(p => p.entityType === entityType && p.actions.includes(action));

  const isFinancialSectionActive = [
    EntityType.FINANCE_ACCOUNT,
    EntityType.TRANSACTION,
    EntityType.INCOME_VOUCHER,
    EntityType.EXPENSE_VOUCHER
  ].includes(activeView);

  return (
    <aside className="w-60 md:w-64 bg-gray-800 text-white p-5 shadow-2xl flex flex-col">
      <div className="text-2xl md:text-3xl font-bold mb-8 text-center">
        <span className="text-blue-400">SGFV</span>
        <span className="text-gray-200"> Admin</span>
      </div>

      <nav aria-label="Main navigation" className="flex-grow">

        {/* Configuración */}
        {(hasPermission(EntityType.SEASON, PermissionAction.READ) || hasPermission(EntityType.CATEGORY, PermissionAction.READ) || hasPermission(EntityType.VENUE, PermissionAction.READ)) && (
          <>
            <p className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider">Configuración</p>
            <ul className="space-y-1.5 mb-6" role="menu">
              {hasPermission(EntityType.SEASON, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.SEASON}
                  label="Temporadas"
                  iconClass="fas fa-calendar-alt"
                  isActive={activeView === EntityType.SEASON}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.CATEGORY, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.CATEGORY}
                  label="Categorías"
                  iconClass="fas fa-tags"
                  isActive={activeView === EntityType.CATEGORY}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.VENUE, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.VENUE}
                  label="Sedes"
                  iconClass="fas fa-landmark"
                  isActive={activeView === EntityType.VENUE}
                  onClick={onNavClick}
                />
              )}
            </ul>
          </>
        )}

        {/* Afiliaciones */}
        {(hasPermission(EntityType.INSTITUTION, PermissionAction.READ) || hasPermission(EntityType.PLAYER, PermissionAction.READ) || hasPermission(EntityType.PLAYER_PASS, PermissionAction.READ) || hasPermission(EntityType.COACH, PermissionAction.READ) || hasPermission(EntityType.REFEREE, PermissionAction.READ)) && (
          <>
            <p className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider">Afiliaciones</p>
            <ul className="space-y-1.5 mb-6" role="menu">
              {hasPermission(EntityType.INSTITUTION, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.INSTITUTION}
                  label="Instituciones"
                  iconClass="fas fa-university"
                  isActive={activeView === EntityType.INSTITUTION}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.PLAYER, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.PLAYER}
                  label="Jugadores"
                  iconClass="fas fa-users"
                  isActive={activeView === EntityType.PLAYER}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.PLAYER_PASS, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.PLAYER_PASS}
                  label="Pases de Jugadores"
                  iconClass="fas fa-exchange-alt"
                  isActive={activeView === EntityType.PLAYER_PASS}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.COACH, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.COACH}
                  label="Técnicos"
                  iconClass="fas fa-chalkboard-teacher"
                  isActive={activeView === EntityType.COACH}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.REFEREE, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.REFEREE}
                  label="Árbitros"
                  iconClass="fas fa-flag"
                  isActive={activeView === EntityType.REFEREE}
                  onClick={onNavClick}
                />
              )}
            </ul>
          </>
        )}

        {/* Competiciones */}
        {(hasPermission(EntityType.TOURNAMENT, PermissionAction.READ) || hasPermission(EntityType.TOURNAMENT_REGISTRATION, PermissionAction.READ)) && (
          <>
            <p className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider">Competiciones</p>
            <ul className="space-y-1.5 mb-6" role="menu">
              {hasPermission(EntityType.TOURNAMENT, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.TOURNAMENT}
                  label="Torneos"
                  iconClass="fas fa-trophy"
                  isActive={activeView === EntityType.TOURNAMENT}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.TOURNAMENT_REGISTRATION, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.TOURNAMENT_REGISTRATION}
                  label="Inscripciones"
                  iconClass="fas fa-file-signature"
                  isActive={activeView === EntityType.TOURNAMENT_REGISTRATION}
                  onClick={onNavClick}
                />
              )}
            </ul>
          </>
        )}

        {/* Contabilidad */}
        {hasPermission(EntityType.FINANCE_ACCOUNT, PermissionAction.READ) && (
          <>
            <p className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider">Contabilidad</p>
            <ul className="space-y-1.5 mb-6" role="menu">
              <NavItem
                view={EntityType.FINANCE_ACCOUNT}
                label="Cuentas"
                iconClass="fas fa-book"
                isActive={isFinancialSectionActive}
                onClick={onNavClick}
              />
              {hasPermission(EntityType.SUPPLIER, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.SUPPLIER}
                  label="Proveedores"
                  iconClass="fas fa-truck"
                  isActive={activeView === EntityType.SUPPLIER}
                  onClick={onNavClick}
                />
              )}
            </ul>
          </>
        )}

        {/* Administración */}
        {(hasPermission(EntityType.USER, PermissionAction.READ) || hasPermission(EntityType.ROLE, PermissionAction.READ)) && (
          <>
            <p className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider">Administración</p>
            <ul className="space-y-1.5" role="menu">
              {hasPermission(EntityType.USER, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.USER}
                  label="Usuarios"
                  iconClass="fas fa-users-cog"
                  isActive={activeView === EntityType.USER}
                  onClick={onNavClick}
                />
              )}
              {hasPermission(EntityType.ROLE, PermissionAction.READ) && (
                <NavItem
                  view={EntityType.ROLE}
                  label="Roles"
                  iconClass="fas fa-user-shield"
                  isActive={activeView === EntityType.ROLE}
                  onClick={onNavClick}
                />
              )}
            </ul>
          </>
        )}

      </nav>

      <div className="mt-auto">
        <Button
          variant="danger"
          size="md"
          onClick={onLogout}
          className="w-full mt-6"
          leftIcon={<i className="fas fa-sign-out-alt"></i>}
        >
          Cerrar Sesión
        </Button>
        <div className="pt-8 text-center text-gray-500 text-xs">
          <p>&copy; {new Date().getFullYear()} Proyecto SGFV</p>
          <p>Gestión Federación Voleibol</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
