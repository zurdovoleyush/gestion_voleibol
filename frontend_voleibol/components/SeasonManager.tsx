

import React, { useState, useEffect, useCallback } from 'react';
import { Season, SeasonFormData } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const SEASONS_STORAGE_KEY = 'sgfv_seasons';

const MOCK_SEASONS_INITIAL_SEED: Season[] = [
  { id: 's2025', name: 'Temporada 2025', start_date: '2025-01-01', end_date: '2025-12-31', is_active: true },
  { id: 's2', name: 'Temporada 2024', start_date: '2024-01-01', end_date: '2024-12-31', is_active: false },
  { id: 's1', name: 'Temporada 2023', start_date: '2023-01-01', end_date: '2023-12-31', is_active: false },
];

const initialSeasonFormData: SeasonFormData = {
  name: '',
  start_date: '',
  end_date: '',
  is_active: false,
};

export const SeasonManager = (): JSX.Element => {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [formData, setFormData] = useState<SeasonFormData>(initialSeasonFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Season | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load seasons from localStorage on mount
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedSeasons = localStorage.getItem(SEASONS_STORAGE_KEY);
      if (storedSeasons) {
        setSeasons(JSON.parse(storedSeasons));
      } else {
        setSeasons(MOCK_SEASONS_INITIAL_SEED); // Use mock data if localStorage is empty
      }
    } catch (error) {
      console.error("Error loading seasons from localStorage:", error);
      setSeasons(MOCK_SEASONS_INITIAL_SEED); // Fallback to mock
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save seasons to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) { // Only save after initial load to avoid overwriting with empty array
      try {
        localStorage.setItem(SEASONS_STORAGE_KEY, JSON.stringify(seasons));
      } catch (error) {
        console.error("Error saving seasons to localStorage:", error);
      }
    }
  }, [seasons, isLoading]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingSeason(null);
    setFormData(initialSeasonFormData);
    setIsModalOpen(true);
  }, []);

  const openModalForEdit = useCallback((season: Season) => {
    setEditingSeason(season);
    setFormData({
      name: season.name,
      start_date: season.start_date,
      end_date: season.end_date,
      is_active: season.is_active,
    });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingSeason(null); 
  }, []);

  const handleSaveSeason = useCallback(() => {
    if (!formData.name.trim() || !formData.start_date || !formData.end_date) {
      alert('Por favor, completa todos los campos obligatorios (Nombre, Fecha de Inicio, Fecha de Fin).');
      return;
    }

    // No setIsLoading(true) here for localStorage, it's synchronous
    if (editingSeason) {
      setSeasons(prevSeasons =>
        prevSeasons.map(s =>
          s.id === editingSeason.id ? { ...editingSeason, ...formData } : s
        )
      );
    } else {
      const newSeason: Season = {
        id: `s_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`, 
        ...formData,
      };
      setSeasons(prevSeasons => [newSeason, ...prevSeasons]);
    }
    closeModal();
  }, [formData, editingSeason, closeModal]);

  const handleDeleteSeasonRequest = useCallback((seasonToDelete: Season) => {
    setShowDeleteConfirm(seasonToDelete);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setSeasons(prevSeasons => prevSeasons.filter(s => s.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const columns: ColumnDefinition<Season>[] = [
    { key: 'name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900', render: (s) => <span title={s.name} className="truncate block max-w-xs md:max-w-sm lg:max-w-md">{s.name}</span> },
    { key: 'start_date', header: 'Fecha Inicio' },
    { key: 'end_date', header: 'Fecha Fin' },
    {
      key: 'is_active',
      header: 'Estado',
      render: (season) => (
        <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
          season.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {season.is_active ? 'Activa' : 'Inactiva'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestionar Temporadas</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Añadir Temporada
        </Button>
      </div>

      <Table<Season>
        columns={columns}
        data={seasons}
        onEdit={openModalForEdit}
        onDelete={handleDeleteSeasonRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No se encontraron temporadas. Haz clic en 'Añadir Temporada' para crear una."
        rowKey="id"
        actionColumnHeader="Acciones"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingSeason ? 'Editar Temporada' : 'Añadir Nueva Temporada'} size="lg">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveSeason(); }} className="space-y-5">
          <Input
            label="Nombre de Temporada"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="Ej: Campeonato 2024-2025"
            autoFocus
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
            <Input
              label="Fecha de Inicio"
              id="start_date"
              name="start_date"
              type="date"
              value={formData.start_date}
              onChange={handleInputChange}
              required
            />
            <Input
              label="Fecha de Fin"
              id="end_date"
              name="end_date"
              type="date"
              value={formData.end_date}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="flex items-center pt-2">
            <input
              id="is_active"
              name="is_active"
              type="checkbox"
              checked={formData.is_active}
              onChange={handleInputChange}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-800 cursor-pointer">
              Marcar como Temporada Activa
            </label>
          </div>
          <div className="flex justify-end space-x-3 pt-3">
             <Button type="button" variant="secondary" onClick={closeModal} disabled={false /* No async loading for localStorage */}>Cancelar</Button>
             <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                {editingSeason ? 'Guardar Cambios' : 'Crear Temporada'}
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
            <Button variant="secondary" onClick={cancelDelete} disabled={false}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
              Eliminar Temporada
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          ¿Estás seguro de que quieres eliminar la temporada <strong className="font-medium">"{showDeleteConfirm?.name}"</strong>? 
          Esta acción no se puede deshacer.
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