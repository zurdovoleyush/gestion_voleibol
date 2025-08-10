

import React, { useState, useEffect, useCallback } from 'react';
import { Venue, VenueFormData } from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const VENUES_STORAGE_KEY = 'sgfv_venues';

const MOCK_VENUES_INITIAL_SEED: Venue[] = [
  { id: 'venue_1', name: 'Gimnasio Club Social y Deportivo', address: 'Calle Falsa 123, Ciudad Capital', capacity: 500, surface_type: 'Parquet', contact_info: 'info@clubsocial.com' },
  { id: 'venue_2', name: 'Estadio Polideportivo del Norte', address: 'Avenida Siempreviva 742, Villa Norte', capacity: 1200, surface_type: 'Taraflex', contact_info: 'polinorte@gob.ar' },
];

const initialVenueFormData: VenueFormData = {
  name: '',
  address: '',
  capacity: null,
  surface_type: '',
  contact_info: '',
};

export const VenueManager = (): JSX.Element => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [formData, setFormData] = useState<VenueFormData>(initialVenueFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Venue | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedVenues = localStorage.getItem(VENUES_STORAGE_KEY);
      if (storedVenues) {
        setVenues(JSON.parse(storedVenues));
      } else {
        setVenues(MOCK_VENUES_INITIAL_SEED);
        localStorage.setItem(VENUES_STORAGE_KEY, JSON.stringify(MOCK_VENUES_INITIAL_SEED));
      }
    } catch (error) {
      console.error("Error loading venues from localStorage:", error);
      setVenues(MOCK_VENUES_INITIAL_SEED);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(VENUES_STORAGE_KEY, JSON.stringify(venues));
      } catch (error) {
        console.error("Error saving venues to localStorage:", error);
      }
    }
  }, [venues, isLoading]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'capacity') {
      setFormData(prev => ({ ...prev, [name]: value === '' ? null : Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingVenue(null);
    setFormData(initialVenueFormData);
    setIsModalOpen(true);
  }, []);

  const openModalForEdit = useCallback((venue: Venue) => {
    setEditingVenue(venue);
    setFormData({
      name: venue.name,
      address: venue.address,
      capacity: venue.capacity,
      surface_type: venue.surface_type,
      contact_info: venue.contact_info,
    });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingVenue(null);
  }, []);

  const handleSaveVenue = useCallback(() => {
    if (!formData.name.trim() || !formData.address.trim()) {
      alert('El Nombre de la Sede y la Dirección son obligatorios.');
      return;
    }

    if (editingVenue) {
      setVenues(prev =>
        prev.map(v => (v.id === editingVenue.id ? { ...editingVenue, ...formData } : v))
      );
    } else {
      const newVenue: Venue = {
        id: `v_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...formData,
      };
      setVenues(prev => [newVenue, ...prev]);
    }
    closeModal();
  }, [formData, editingVenue, closeModal]);

  const handleDeleteVenueRequest = useCallback((venueToDelete: Venue) => {
    setShowDeleteConfirm(venueToDelete);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setVenues(prev => prev.filter(v => v.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const columns: ColumnDefinition<Venue>[] = [
    { key: 'name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900', render: (v) => <span title={v.name} className="truncate block max-w-xs">{v.name}</span> },
    { key: 'address', header: 'Dirección', render: (venue) => <span title={venue.address} className="truncate block max-w-sm">{venue.address}</span> },
    { key: 'capacity', header: 'Capacidad', render: (venue) => venue.capacity ?? 'N/A' },
    { key: 'surface_type', header: 'Superficie' },
    { key: 'contact_info', header: 'Contacto', render: (v) => <span title={v.contact_info} className="truncate block max-w-xs">{v.contact_info}</span> },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestionar Sedes</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Añadir Sede
        </Button>
      </div>

      <Table<Venue>
        columns={columns}
        data={venues}
        onEdit={openModalForEdit}
        onDelete={handleDeleteVenueRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No se encontraron sedes. Haz clic en 'Añadir Sede' para crear una."
        rowKey="id"
        actionColumnHeader="Acciones"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingVenue ? 'Editar Sede' : 'Añadir Nueva Sede'} size="xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveVenue(); }} className="space-y-5">
          <Input
            label="Nombre de Sede"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="Ej: Polideportivo Municipal"
            autoFocus
          />
          <Textarea
            label="Dirección"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            required
            rows={3}
            placeholder="Calle Principal 123, Ciudad, País, Código Postal"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
            <Input
              label="Capacidad (opcional)"
              id="capacity"
              name="capacity"
              type="number"
              min="0"
              value={formData.capacity === null ? '' : formData.capacity}
              onChange={handleInputChange}
              placeholder="Ej: 1500"
            />
            <Input
              label="Tipo de Superficie"
              id="surface_type"
              name="surface_type"
              value={formData.surface_type}
              onChange={handleInputChange}
              placeholder="Ej: Parquet, Taraflex, Sintético"
            />
          </div>
          <Input
            label="Información de Contacto (Email o Teléfono)"
            id="contact_info"
            name="contact_info"
            value={formData.contact_info}
            onChange={handleInputChange}
            placeholder="Ej: contacto@ejemplo.com o +34-123-456-789"
          />
          <div className="flex justify-end space-x-3 pt-3">
             <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
             <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                {editingVenue ? 'Guardar Cambios' : 'Crear Sede'}
             </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={cancelDelete}
        title="Confirmar Eliminación"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>Eliminar Sede</Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">¿Estás seguro de que quieres eliminar la sede <strong className="font-medium">"{showDeleteConfirm?.name}"</strong>?</p>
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