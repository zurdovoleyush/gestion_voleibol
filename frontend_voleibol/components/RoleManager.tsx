import React, { useState, useEffect, useCallback } from 'react';
import { 
    UserRole, 
    UserRoleFormData, 
    ModulePermission, 
    PermissionAction, 
    PermissibleEntityType, 
    ALL_PERMISSIBLE_ENTITY_TYPES,
    RolePermissionsFormState,
    EntityType
} from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const initialRoleFormData: UserRoleFormData = {
  name: '',
  description: '',
  permissions: [],
};

// Helper to get a display name for EntityType
const getEntityTypeDisplayName = (entityType: PermissibleEntityType): string => {
  switch (entityType) {
    case EntityType.SEASON: return 'Temporadas';
    case EntityType.CATEGORY: return 'Categorías';
    case EntityType.VENUE: return 'Sedes';
    case EntityType.INSTITUTION: return 'Instituciones';
    case EntityType.PLAYER: return 'Jugadores';
    case EntityType.COACH: return 'Técnicos';
    case EntityType.REFEREE: return 'Árbitros';
    case EntityType.USER: return 'Usuarios del Sistema';
    case EntityType.PLAYER_PASS: return 'Pases de Jugadores';
    case EntityType.TOURNAMENT: return 'Torneos';
    case EntityType.TOURNAMENT_REGISTRATION: return 'Inscripciones a Torneos';
    case EntityType.MATCH: return 'Partidos/Fixtures';
    default: return entityType;
  }
};

const ALL_PERMISSION_ACTIONS: PermissionAction[] = [
    PermissionAction.CREATE,
    PermissionAction.READ,
    PermissionAction.UPDATE,
    PermissionAction.DELETE,
];

// Helper to convert ModulePermission[] to RolePermissionsFormState
const permissionsToFormState = (modulePermissions: ModulePermission[]): RolePermissionsFormState => {
  const formState: RolePermissionsFormState = {};
  ALL_PERMISSIBLE_ENTITY_TYPES.forEach(entityType => {
    formState[entityType] = {};
    const modulePerm = modulePermissions.find(p => p.entityType === entityType);
    ALL_PERMISSION_ACTIONS.forEach(action => {
      (formState[entityType]!)[action] = modulePerm ? modulePerm.actions.includes(action) : false;
    });
  });
  return formState;
};

// Helper to convert RolePermissionsFormState back to ModulePermission[]
const formStateToPermissions = (formState: RolePermissionsFormState): ModulePermission[] => {
  const modulePermissions: ModulePermission[] = [];
  for (const entityTypeStr in formState) {
    const entityType = entityTypeStr as PermissibleEntityType;
    const actionsMap = formState[entityType];
    if (actionsMap) {
      const grantedActions = ALL_PERMISSION_ACTIONS.filter(action => actionsMap[action]);
      if (grantedActions.length > 0) {
        modulePermissions.push({ entityType, actions: grantedActions });
      }
    }
  }
  return modulePermissions;
};


interface RoleManagerProps {
  roles: UserRole[];
  setRoles: React.Dispatch<React.SetStateAction<UserRole[]>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const RoleManager = ({ roles, setRoles, isLoading, setIsLoading }: RoleManagerProps): JSX.Element => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<UserRole | null>(null);
  const [formData, setFormData] = useState<UserRoleFormData>(initialRoleFormData);
  const [formPermissions, setFormPermissions] = useState<RolePermissionsFormState>(permissionsToFormState([]));
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<UserRole | null>(null);
  
  // Internal loading state for save/delete operations to not conflict with prop
  const [isSubmitting, setIsSubmitting] = useState(false);


  const handlePermissionChange = useCallback((entityType: PermissibleEntityType, action: PermissionAction, checked: boolean) => {
    setFormPermissions(prev => ({
        ...prev,
        [entityType]: {
            ...(prev[entityType] || {}),
            [action]: checked,
        }
    }));
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingRole(null);
    setFormData(initialRoleFormData);
    setFormPermissions(permissionsToFormState([])); // Reset permissions form
    setIsModalOpen(true);
  }, []);

  const openModalForEdit = useCallback((role: UserRole) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions, // This will be converted for the form
    });
    setFormPermissions(permissionsToFormState(role.permissions));
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingRole(null);
  }, []);

  const handleSaveRole = useCallback(() => {
    if (!formData.name.trim()) {
      alert('El nombre del rol es obligatorio.');
      return;
    }

    const finalPermissions = formStateToPermissions(formPermissions);
    const roleDataToSave: UserRoleFormData = { ...formData, permissions: finalPermissions };

    setIsSubmitting(true);
    setTimeout(() => { // Simulate API call
      if (editingRole) {
        setRoles(prevRoles =>
          prevRoles.map(r =>
            r.id === editingRole.id ? { ...editingRole, ...roleDataToSave } : r
          )
        );
      } else {
        const newRole: UserRole = {
          id: `role_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          ...roleDataToSave,
        };
        setRoles(prevRoles => [newRole, ...prevRoles]);
      }
      setIsSubmitting(false);
      closeModal();
    }, 500);
  }, [formData, formPermissions, editingRole, closeModal, setRoles]);

  const handleDeleteRoleRequest = useCallback((roleToDelete: UserRole) => {
    setShowDeleteConfirm(roleToDelete);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setIsSubmitting(true);
      setTimeout(() => { // Simulate API call
        setRoles(prevRoles => prevRoles.filter(r => r.id !== showDeleteConfirm.id));
        setShowDeleteConfirm(null);
        setIsSubmitting(false);
      }, 500);
    }
  }, [showDeleteConfirm, setRoles]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const columns: ColumnDefinition<UserRole>[] = [
    { key: 'name', header: 'Nombre Rol', cellClassName: 'font-semibold text-gray-900' },
    { key: 'description', header: 'Descripción', render: (role) => role.description || <span className="text-gray-400 italic">N/A</span> },
    { 
      key: 'permissions', 
      header: 'Permisos Asignados', 
      render: (role) => {
        const count = role.permissions.reduce((sum, p) => sum + p.actions.length, 0);
        const moduleCount = role.permissions.length;
        return `${count} permisos en ${moduleCount} módulos`;
      }
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestionar Roles de Usuario</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Añadir Rol
        </Button>
      </div>

      <Table<UserRole>
        columns={columns}
        data={roles}
        onEdit={openModalForEdit}
        onDelete={handleDeleteRoleRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No se encontraron roles. Haz clic en 'Añadir Rol' para crear uno."
        rowKey="id"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingRole ? 'Editar Rol' : 'Añadir Nuevo Rol'} size="3xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveRole(); }} className="space-y-6">
          <Input
            label="Nombre del Rol"
            id="name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
            required
            placeholder="Ej: Editor Jefe, Administrador de Club"
            autoFocus
          />
          <Textarea
            label="Descripción (opcional)"
            id="description"
            name="description"
            value={formData.description || ''}
            onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}
            rows={2}
            placeholder="Breve descripción de las responsabilidades del rol"
          />

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Asignar Permisos por Módulo</h3>
            {ALL_PERMISSIBLE_ENTITY_TYPES.map(entityType => (
              <div key={entityType} className="p-3 border rounded-md shadow-sm bg-gray-50">
                <h4 className="text-md font-semibold text-gray-700 mb-2">{getEntityTypeDisplayName(entityType)}</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2">
                  {ALL_PERMISSION_ACTIONS.map(action => (
                    <div key={action} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`${entityType}_${action}`}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                        checked={formPermissions[entityType]?.[action] || false}
                        onChange={(e) => handlePermissionChange(entityType, action, e.target.checked)}
                        disabled={isSubmitting}
                      />
                      <label htmlFor={`${entityType}_${action}`} className="ml-2 text-sm text-gray-700 capitalize cursor-pointer">
                        {action === PermissionAction.CREATE ? 'Crear' : 
                         action === PermissionAction.READ ? 'Ver' : 
                         action === PermissionAction.UPDATE ? 'Editar' : 
                         action === PermissionAction.DELETE ? 'Eliminar' : action}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-3 pt-3">
             <Button type="button" variant="secondary" onClick={closeModal} disabled={isSubmitting}>Cancelar</Button>
             <Button type="submit" variant="primary" isLoading={isSubmitting} disabled={isSubmitting}>
                {editingRole ? 'Guardar Cambios' : 'Crear Rol'}
             </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={cancelDelete}
        title="Confirmar Eliminación de Rol"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={cancelDelete} disabled={isSubmitting}>Cancelar</Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={isSubmitting} disabled={isSubmitting}>
              Eliminar Rol
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          ¿Estás seguro de que quieres eliminar el rol <strong className="font-medium">"{showDeleteConfirm?.name}"</strong>? 
          Esta acción no se puede deshacer y podría afectar a los usuarios asignados a este rol.
        </p>
      </Modal>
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
