

import React, { useState, useEffect, useCallback } from 'react';
import { Referee, RefereeFormData } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input'; 
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';
import { ImageUpload } from './ui/ImageUpload';

const REFEREES_STORAGE_KEY = 'sgfv_referees';

const MOCK_REFEREES_INITIAL_SEED: Referee[] = [
    { id: 'r_arbitro1', first_name: 'Sofia', last_name: 'Referi', id_document: 'RRRRRRR1', photo_url: null, license_id: 'REF001', referee_category: 'Nacional A' },
    { id: 'r_other_1', first_name: 'Juan', last_name: 'ArbitroNuevo', id_document: 'RRRRRRR2', photo_url: null, license_id: 'REF002', referee_category: 'Provincial B' },
];

const initialRefereeFormData: RefereeFormData = {
  first_name: '',
  last_name: '',
  id_document: '',
  photo_url: null,
  license_id: '',
  referee_category: '',
};

interface RefereeManagerProps {
  currentUserRoleName: string | null;
  currentUserProfileId?: string;
}

export const RefereeManager = ({ currentUserRoleName, currentUserProfileId }: RefereeManagerProps): JSX.Element => {
  const [allReferees, setAllReferees] = useState<Referee[]>([]);
  const [viewableReferees, setViewableReferees] = useState<Referee[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReferee, setEditingReferee] = useState<Referee | null>(null);
  const [formData, setFormData] = useState<RefereeFormData>(initialRefereeFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Referee | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isSelfServiceRole = currentUserRoleName === 'Árbitro';

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedReferees = localStorage.getItem(REFEREES_STORAGE_KEY);
      setAllReferees(storedReferees ? JSON.parse(storedReferees) : MOCK_REFEREES_INITIAL_SEED);
      if (!storedReferees) localStorage.setItem(REFEREES_STORAGE_KEY, JSON.stringify(MOCK_REFEREES_INITIAL_SEED));
    } catch (error) {
      console.error("Error loading referees from localStorage:", error);
      setAllReferees(MOCK_REFEREES_INITIAL_SEED);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(REFEREES_STORAGE_KEY, JSON.stringify(allReferees));
    }
  }, [allReferees, isLoading]);

  useEffect(() => {
    if (isSelfServiceRole && currentUserProfileId) {
      setViewableReferees(allReferees.filter(r => r.id === currentUserProfileId));
    } else {
      setViewableReferees(allReferees);
    }
  }, [allReferees, isSelfServiceRole, currentUserProfileId]);


  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handlePhotoSelect = useCallback((base64DataUrl: string | null) => {
    setFormData(prev => ({ ...prev, photo_url: base64DataUrl }));
  }, []);

  const openModalForCreate = useCallback(() => {
    if (isSelfServiceRole) return; 

    setEditingReferee(null);
    setFormData(initialRefereeFormData);
    setIsModalOpen(true);
  }, [isSelfServiceRole]);

  const openModalForEdit = useCallback((referee: Referee) => {
    if (isSelfServiceRole && referee.id !== currentUserProfileId) return; 

    setEditingReferee(referee);
    setFormData(referee);
    setIsModalOpen(true);
  }, [isSelfServiceRole, currentUserProfileId]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingReferee(null);
  }, []);

  const handleSaveReferee = useCallback(() => {
    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.id_document.trim() || !formData.license_id.trim() || !formData.referee_category.trim()) {
      alert('Todos los campos son obligatorios.');
      return;
    }
    const refereeData: Omit<Referee, 'id'> = { ...formData };
    if (editingReferee) {
      setAllReferees(prev => prev.map(r => r.id === editingReferee.id ? { ...editingReferee, ...refereeData } : r));
    } else {
      const newReferee: Referee = {
        id: `r_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...refereeData,
      };
      setAllReferees(prev => [newReferee, ...prev]);
    }
    closeModal();
  }, [formData, editingReferee, closeModal]);

  const handleDeleteRefereeRequest = useCallback((refereeToDelete: Referee) => {
    if (isSelfServiceRole) return; 
    setShowDeleteConfirm(refereeToDelete);
  }, [isSelfServiceRole]);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setAllReferees(prev => prev.filter(r => r.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const columns: ColumnDefinition<Referee>[] = [
    {
      key: 'photo_url',
      header: 'Foto',
      render: (referee) => (
        referee.photo_url ?
        <img src={referee.photo_url} alt={`${referee.first_name} ${referee.last_name}`} className="h-10 w-10 rounded-full object-cover shadow-sm bg-gray-100"/> :
        <span className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-medium">
          {referee.first_name.substring(0,1)}{referee.last_name.substring(0,1)}
        </span>
      ),
      cellClassName: 'p-2'
    },
    { key: 'first_name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900' },
    { key: 'last_name', header: 'Apellido' },
    { key: 'id_document', header: 'Documento' },
    { key: 'license_id', header: 'Licencia' },
    { key: 'referee_category', header: 'Categoría' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          {isSelfServiceRole ? `Mi Perfil de Árbitro: ${viewableReferees[0]?.first_name || ''} ${viewableReferees[0]?.last_name || ''}` : 'Gestionar Árbitros'}
        </h1>
        {!isSelfServiceRole && (
          <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
            Añadir Árbitro
          </Button>
        )}
      </div>

      <Table<Referee>
        columns={columns}
        data={viewableReferees}
        onEdit={openModalForEdit}
        onDelete={isSelfServiceRole ? undefined : handleDeleteRefereeRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage={isSelfServiceRole && viewableReferees.length === 0 && !isLoading ? "No se encontró tu perfil de árbitro." : "No se encontraron árbitros."}
        rowKey="id"
      />

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModal} title={editingReferee ? 'Editar Árbitro' : 'Añadir Nuevo Árbitro'} size="xl">
          <form onSubmit={(e) => { e.preventDefault(); handleSaveReferee(); }} className="space-y-5">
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
                disabled={isSelfServiceRole && !!editingReferee}
              />
              <Input
                label="Número de Licencia"
                id="license_id"
                name="license_id"
                value={formData.license_id}
                onChange={handleInputChange}
                required
                disabled={isSelfServiceRole && !!editingReferee}
              />
            </div>
            <Input
              label="Categoría de Árbitro"
              id="referee_category"
              name="referee_category"
              value={formData.referee_category}
              onChange={handleInputChange}
              required
              placeholder="Ej: Nacional A, Provincial B"
            />
            <ImageUpload
              id="photo_url"
              label="Foto del Árbitro (opcional)"
              currentImageUrl={formData.photo_url}
              onFileSelect={handlePhotoSelect}
              aspectRatio="square"
              altText={`Foto de ${formData.first_name} ${formData.last_name}`}
              placeholderIcon={<i className="fas fa-user-shield text-4xl text-gray-400"></i>}
            />
            <div className="flex justify-end space-x-3 pt-3">
              <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
              <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                  {editingReferee ? 'Guardar Cambios' : 'Crear Árbitro'}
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
                Eliminar Árbitro
              </Button>
            </>
          }
        >
          <p className="text-gray-700 text-sm">
            ¿Estás seguro de que quieres eliminar al árbitro <strong className="font-medium">"{showDeleteConfirm?.first_name} {showDeleteConfirm?.last_name}"</strong>?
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
