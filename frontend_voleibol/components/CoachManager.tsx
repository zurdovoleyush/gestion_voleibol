

import React, { useState, useEffect, useCallback } from 'react';
import { Coach, CoachFormData, Institution } from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';
import { ImageUpload } from './ui/ImageUpload';
import { Select } from './ui/Select';

const COACHES_STORAGE_KEY = 'sgfv_coaches';
const INSTITUTIONS_STORAGE_KEY_FOR_COACH_MANAGER = 'sgfv_institutions'; // Consistent key

const MOCK_INSTITUTIONS_INITIAL_SEED_CM: Institution[] = [
    { id: 'i1', name: 'Club Voleibol Central', address: '', city: '', province: '', email: '', phone: null, logo_url: null, is_approved: true },
    { id: 'i2', name: 'Academia Vóley Norte', address: '', city: '', province: '', email: '', phone: null, logo_url: null, is_approved: true },
    { id: 'i3', name: 'Escuela Deportiva Sur', address: '', city: '', province: '', email: '', phone: null, logo_url: null, is_approved: false },
    { id: 'i_atletico_sur', name: 'Club Atlético Vóley Sur', address: 'Av. del Deporte 404', city: 'Ciudad Sur', province: 'Provincia Austral', email: 'contacto@atlsvoley.com', phone: '321-987-6543', logo_url: null, is_approved: true },
];

const MOCK_COACHES_INITIAL_SEED: Coach[] = [
    { id: 'c_tecnico1', first_name: 'Carlos', last_name: 'Entrenador', id_document: 'TTTTTTT1', photo_url: null, license_id: 'TEC001', certifications: 'Nivel I', current_institution_id: 'i2' },
    { id: 'c_clubadmin_1', first_name: 'Roberto', last_name: 'CoachClub', id_document: 'TTTTTTT2', photo_url: null, license_id: 'TEC002', certifications: 'Nivel II', current_institution_id: 'i1' },
    { id: 'c_clubadmin_2', first_name: 'Laura', last_name: 'AsistenteClub', id_document: 'TTTTTTT3', photo_url: null, license_id: 'TEC003', certifications: 'Nivel I', current_institution_id: 'i1' },
    { id: 'c_other_1', first_name: 'Miguel', last_name: 'Libre', id_document: 'TTTTTTT4', photo_url: null, license_id: 'TEC004', certifications: 'Nivel III', current_institution_id: null },
];


const initialCoachFormData: CoachFormData = {
  first_name: '',
  last_name: '',
  id_document: '',
  photo_url: null,
  license_id: '',
  certifications: '',
  current_institution_id: null,
};

interface CoachManagerProps {
  currentUserRoleName: string | null;
  currentUserPrimaryInstitutionId: string | null;
  currentUserProfileId?: string;
}

export const CoachManager = ({ currentUserRoleName, currentUserPrimaryInstitutionId, currentUserProfileId }: CoachManagerProps): JSX.Element => {
  const [allCoaches, setAllCoaches] = useState<Coach[]>([]);
  const [viewableCoaches, setViewableCoaches] = useState<Coach[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoach, setEditingCoach] = useState<Coach | null>(null);
  const [formData, setFormData] = useState<CoachFormData>(initialCoachFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Coach | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [institutionsList, setInstitutionsList] = useState<Institution[]>([]);

  const isSelfServiceRole = currentUserRoleName === 'Técnico';
  const isInstitutionAdmin = currentUserRoleName === 'Admin de Institución';
  const isSuperAdmin = currentUserRoleName === 'Super Administrador';

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedCoaches = localStorage.getItem(COACHES_STORAGE_KEY);
      setAllCoaches(storedCoaches ? JSON.parse(storedCoaches) : MOCK_COACHES_INITIAL_SEED);
      
      const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY_FOR_COACH_MANAGER);
      setInstitutionsList(storedInstitutions ? JSON.parse(storedInstitutions) : MOCK_INSTITUTIONS_INITIAL_SEED_CM);

      if (!storedCoaches) localStorage.setItem(COACHES_STORAGE_KEY, JSON.stringify(MOCK_COACHES_INITIAL_SEED));
      if (!storedInstitutions) localStorage.setItem(INSTITUTIONS_STORAGE_KEY_FOR_COACH_MANAGER, JSON.stringify(MOCK_INSTITUTIONS_INITIAL_SEED_CM));

    } catch (error) {
      console.error("Error loading data from localStorage:", error);
      setAllCoaches(MOCK_COACHES_INITIAL_SEED);
      setInstitutionsList(MOCK_INSTITUTIONS_INITIAL_SEED_CM);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(COACHES_STORAGE_KEY, JSON.stringify(allCoaches));
    }
  }, [allCoaches, isLoading]);

  useEffect(() => {
    let filtered = allCoaches;
    if (isSelfServiceRole && currentUserProfileId) {
      filtered = allCoaches.filter(c => c.id === currentUserProfileId);
    } else if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
      filtered = allCoaches.filter(c => c.current_institution_id === currentUserPrimaryInstitutionId);
    }
    setViewableCoaches(filtered);
  }, [allCoaches, isSelfServiceRole, currentUserProfileId, isInstitutionAdmin, currentUserPrimaryInstitutionId]);


  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
        ...prev, 
        [name]: (name === 'current_institution_id' && value === '') ? null : value 
    }));
  }, []);

  const handlePhotoSelect = useCallback((base64DataUrl: string | null) => {
    setFormData(prev => ({ ...prev, photo_url: base64DataUrl }));
  }, []);

  const openModalForCreate = useCallback(() => {
    if (isSelfServiceRole) return; 

    setEditingCoach(null);
    let prefilledFormData = { ...initialCoachFormData };
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
      prefilledFormData.current_institution_id = currentUserPrimaryInstitutionId;
    }
    setFormData(prefilledFormData);
    setIsModalOpen(true);
  }, [isSelfServiceRole, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const openModalForEdit = useCallback((coach: Coach) => {
    if (isSelfServiceRole && coach.id !== currentUserProfileId) return;
    if (isInstitutionAdmin && coach.current_institution_id !== currentUserPrimaryInstitutionId) return;

    setEditingCoach(coach);
    setFormData({
      first_name: coach.first_name,
      last_name: coach.last_name,
      id_document: coach.id_document,
      photo_url: coach.photo_url,
      license_id: coach.license_id,
      certifications: coach.certifications,
      current_institution_id: coach.current_institution_id,
    });
    setIsModalOpen(true);
  }, [isSelfServiceRole, currentUserProfileId, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingCoach(null);
  }, []);

  const handleSaveCoach = useCallback(() => {
    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.id_document.trim() || !formData.license_id.trim()) {
      alert('Nombre, Apellido, Documento y Licencia son obligatorios.');
      return;
    }
    
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId && formData.current_institution_id !== currentUserPrimaryInstitutionId) {
        if (!editingCoach) { 
            formData.current_institution_id = currentUserPrimaryInstitutionId;
        } else { 
            alert("Error: No se puede cambiar la institución de este técnico desde este rol.");
            return;
        }
    }
    if (isSelfServiceRole && editingCoach && editingCoach.id === currentUserProfileId) {
        if (formData.current_institution_id !== editingCoach.current_institution_id) {
            alert("No puedes cambiar tu institución asignada desde aquí.");
            formData.current_institution_id = editingCoach.current_institution_id; 
        }
    }

    const coachData: Omit<Coach, 'id'> = { ...formData };
    if (editingCoach) {
      setAllCoaches(prev => prev.map(c => c.id === editingCoach.id ? { ...editingCoach, ...coachData } : c));
    } else {
      const newCoach: Coach = {
        id: `ch_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...coachData,
      };
      setAllCoaches(prev => [newCoach, ...prev]);
    }
    closeModal();
  }, [formData, editingCoach, closeModal, isInstitutionAdmin, currentUserPrimaryInstitutionId, isSelfServiceRole, currentUserProfileId]);

  const handleDeleteCoachRequest = useCallback((coachToDelete: Coach) => {
    if (isSelfServiceRole) return; 
    if (isInstitutionAdmin && coachToDelete.current_institution_id !== currentUserPrimaryInstitutionId) return;
    setShowDeleteConfirm(coachToDelete);
  }, [isSelfServiceRole, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setAllCoaches(prev => prev.filter(c => c.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const institutionOptions = institutionsList.map(inst => ({ value: inst.id, label: inst.name }));
  const currentInstitutionNameForAdmin = 
        isInstitutionAdmin && currentUserPrimaryInstitutionId 
        ? institutionsList.find(inst => inst.id === currentUserPrimaryInstitutionId)?.name || 'Institución Desconocida' 
        : '';


  const columns: ColumnDefinition<Coach>[] = [
    {
      key: 'photo_url',
      header: 'Foto',
      render: (coach) => (
        coach.photo_url ?
        <img src={coach.photo_url} alt={`${coach.first_name} ${coach.last_name}`} className="h-10 w-10 rounded-full object-cover shadow-sm bg-gray-100"/> :
        <span className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-medium">
          {coach.first_name.substring(0,1)}{coach.last_name.substring(0,1)}
        </span>
      ),
      cellClassName: 'p-2'
    },
    { key: 'first_name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900' },
    { key: 'last_name', header: 'Apellido' },
    { key: 'id_document', header: 'Documento' },
    { key: 'license_id', header: 'Licencia' },
    { 
      key: 'current_institution_id', 
      header: 'Institución', 
      render: (c) => institutionsList.find(inst => inst.id === c.current_institution_id)?.name || <span className="text-gray-400 italic">Sin Asignar</span> 
    },
    { key: 'certifications', header: 'Certificaciones', render: (c) => <span title={c.certifications} className="truncate block max-w-xs">{c.certifications || 'N/A'}</span> },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
           {isSelfServiceRole ? `Mi Perfil de Técnico: ${viewableCoaches[0]?.first_name || ''} ${viewableCoaches[0]?.last_name || ''}` : 'Gestionar Técnicos'}
        </h1>
        {!isSelfServiceRole && (
          <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
            Añadir Técnico
          </Button>
        )}
      </div>

      <Table<Coach>
        columns={columns}
        data={viewableCoaches}
        onEdit={openModalForEdit}
        onDelete={isSelfServiceRole ? undefined : handleDeleteCoachRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage={isSelfServiceRole && viewableCoaches.length === 0 && !isLoading ? "No se encontró tu perfil de técnico." : "No se encontraron técnicos."}
        rowKey="id"
      />

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModal} title={editingCoach ? 'Editar Técnico' : 'Añadir Nuevo Técnico'} size="xl">
          <form onSubmit={(e) => { e.preventDefault(); handleSaveCoach(); }} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
              <Input
                label="Nombre"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                required
                autoFocus
              />
              <Input
                label="Apellido"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
              <Input
                label="Documento de Identidad"
                id="id_document"
                name="id_document"
                value={formData.id_document}
                onChange={handleInputChange}
                required
                disabled={isSelfServiceRole && !!editingCoach}
              />
              <Input
                label="Número de Licencia"
                id="license_id"
                name="license_id"
                value={formData.license_id}
                onChange={handleInputChange}
                required
                disabled={isSelfServiceRole && !!editingCoach}
              />
            </div>
            
            {isSuperAdmin && (
              <Select
                  label="Institución Actual (opcional)"
                  id="current_institution_id"
                  name="current_institution_id"
                  value={formData.current_institution_id || ''}
                  onChange={handleInputChange}
                  options={institutionOptions}
                  placeholder="Seleccione una institución"
              />
            )}
            {isInstitutionAdmin && (
              <Input
                label="Institución Actual"
                id="current_institution_id_display_inst_admin"
                name="current_institution_id_display_inst_admin"
                value={currentInstitutionNameForAdmin}
                disabled
              />
            )}
            {isSelfServiceRole && editingCoach && (
                 <Input
                    label="Institución Actual"
                    id="current_institution_id_display_player"
                    name="current_institution_id_display_player"
                    value={institutionsList.find(inst => inst.id === editingCoach.current_institution_id)?.name || 'No asignada'}
                    disabled
                 />
            )}

            <ImageUpload
              id="photo_url"
              label="Foto del Técnico (opcional)"
              currentImageUrl={formData.photo_url}
              onFileSelect={handlePhotoSelect}
              aspectRatio="square"
              altText={`Foto de ${formData.first_name} ${formData.last_name}`}
              placeholderIcon={<i className="fas fa-user-tie text-4xl text-gray-400"></i>}
            />
            <Textarea
              label="Certificaciones"
              id="certifications"
              name="certifications"
              value={formData.certifications}
              onChange={handleInputChange}
              rows={3}
              placeholder="Ej: Nivel I FEVA, Curso RCP..."
            />
            <div className="flex justify-end space-x-3 pt-3">
              <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
              <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                  {editingCoach ? 'Guardar Cambios' : 'Crear Técnico'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {showDeleteConfirm && !isSelfServiceRole && (
        <Modal
          isOpen={!!showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirmar Eliminación"
          size="md"
          footer={
            <>
              <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
                Eliminar Técnico
              </Button>
            </>
          }
        >
          <p className="text-gray-700 text-sm">
            ¿Estás seguro de que quieres eliminar al técnico <strong className="font-medium">"{showDeleteConfirm?.first_name} {showDeleteConfirm?.last_name}"</strong>?
          </p>
        </Modal>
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