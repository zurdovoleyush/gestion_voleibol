

import React, { useState, useEffect, useCallback } from 'react';
import { Category, CategoryFormData, Gender } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const CATEGORIES_STORAGE_KEY = 'sgfv_categories';

const MOCK_CATEGORIES_INITIAL_SEED: Category[] = [
    { id: 'cat_mayor_masc', name: 'Mayor Masc', min_age: 22, max_age: 60, gender: Gender.MALE },
    { id: 'cat_mayor_fem', name: 'Mayor Fem', min_age: 22, max_age: 60, gender: Gender.FEMALE },
    { id: 'cat_sub21_masc', name: 'Sub 21 Masc', min_age: 19, max_age: 21, gender: Gender.MALE },
    { id: 'cat_sub21_fem', name: 'Sub 21 Fem', min_age: 19, max_age: 21, gender: Gender.FEMALE },
];

const initialCategoryFormData: CategoryFormData = {
  name: '',
  min_age: null,
  max_age: null,
  gender: Gender.MALE, 
};

const genderOptions = Object.values(Gender).map(g => ({ value: g, label: g }));

export const CategoryManager = (): JSX.Element => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(initialCategoryFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Category | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedCategories = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      } else {
        setCategories(MOCK_CATEGORIES_INITIAL_SEED);
      }
    } catch (error) {
      console.error("Error loading categories from localStorage:", error);
      setCategories(MOCK_CATEGORIES_INITIAL_SEED);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
      } catch (error) {
        console.error("Error saving categories to localStorage:", error);
      }
    }
  }, [categories, isLoading]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'min_age' || name === 'max_age') {
      setFormData(prev => ({ ...prev, [name]: value === '' ? null : Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value as Gender })); 
    }
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingCategory(null);
    setFormData(initialCategoryFormData);
    setIsModalOpen(true);
  }, []);

  const openModalForEdit = useCallback((category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      min_age: category.min_age,
      max_age: category.max_age,
      gender: category.gender,
    });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingCategory(null);
  }, []);

  const handleSaveCategory = useCallback(() => {
    if (!formData.name.trim()) {
      alert('Por favor, introduce un nombre para la categoría.');
      return;
    }
    if (formData.min_age !== null && formData.max_age !== null && formData.min_age > formData.max_age) {
      alert('La edad mínima no puede ser mayor que la edad máxima.');
      return;
    }

    if (editingCategory) {
      setCategories(prev =>
        prev.map(c => (c.id === editingCategory.id ? { ...editingCategory, ...formData } : c))
      );
    } else {
      const newCategory: Category = {
        id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...formData,
      };
      setCategories(prev => [newCategory, ...prev]);
    }
    closeModal();
  }, [formData, editingCategory, closeModal]);

  const handleDeleteCategoryRequest = useCallback((categoryToDelete: Category) => {
    setShowDeleteConfirm(categoryToDelete);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setCategories(prev => prev.filter(c => c.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const columns: ColumnDefinition<Category>[] = [
    { key: 'name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900', render: (c) => <span title={c.name} className="truncate block max-w-xs">{c.name}</span> },
    { key: 'min_age', header: 'Edad Mín.', render: (cat) => cat.min_age ?? 'N/A' },
    { key: 'max_age', header: 'Edad Máx.', render: (cat) => cat.max_age ?? 'N/A' },
    { key: 'gender', header: 'Género' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestionar Categorías</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Añadir Categoría
        </Button>
      </div>

      <Table<Category>
        columns={columns}
        data={categories}
        onEdit={openModalForEdit}
        onDelete={handleDeleteCategoryRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No se encontraron categorías. Haz clic en 'Añadir Categoría' para crear una."
        rowKey="id"
        actionColumnHeader="Acciones"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingCategory ? 'Editar Categoría' : 'Añadir Nueva Categoría'} size="lg">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveCategory(); }} className="space-y-5">
          <Input
            label="Nombre de Categoría"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="Ej: U16 Femenina"
            autoFocus
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
            <Input
              label="Edad Mínima (opcional)"
              id="min_age"
              name="min_age"
              type="number"
              min="0"
              value={formData.min_age === null ? '' : formData.min_age}
              onChange={handleInputChange}
              placeholder="Ej: 14"
            />
            <Input
              label="Edad Máxima (opcional)"
              id="max_age"
              name="max_age"
              type="number"
              min="0"
              value={formData.max_age === null ? '' : formData.max_age}
              onChange={handleInputChange}
              placeholder="Ej: 16"
            />
          </div>
          <Select
            label="Género"
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
            options={genderOptions}
            required
            placeholder="Seleccione un género"
          />
          <div className="flex justify-end space-x-3 pt-3">
             <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
             <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                {editingCategory ? 'Guardar Cambios' : 'Crear Categoría'}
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
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>Eliminar Categoría</Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">¿Estás seguro de que quieres eliminar la categoría <strong className="font-medium">"{showDeleteConfirm?.name}"</strong>?</p>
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