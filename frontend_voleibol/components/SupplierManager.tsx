import React, { useState, useEffect, useCallback } from 'react';
import { Supplier, SupplierFormData } from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const SUPPLIERS_STORAGE_KEY = 'sgfv_suppliers';

const initialSupplierFormData: SupplierFormData = {
  name: '',
  tax_id: '',
  contact_info: '',
};

export const SupplierManager = (): JSX.Element => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<SupplierFormData>(initialSupplierFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Supplier | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedSuppliers = localStorage.getItem(SUPPLIERS_STORAGE_KEY);
      if (storedSuppliers) {
        setSuppliers(JSON.parse(storedSuppliers));
      }
    } catch (error) {
      console.error("Error loading suppliers from localStorage:", error);
      setSuppliers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(suppliers));
    }
  }, [suppliers, isLoading]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingSupplier(null);
    setFormData(initialSupplierFormData);
    setIsModalOpen(true);
  }, []);

  const openModalForEdit = useCallback((supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      tax_id: supplier.tax_id || '',
      contact_info: supplier.contact_info || '',
    });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingSupplier(null);
  }, []);

  const handleSaveSupplier = useCallback(() => {
    if (!formData.name.trim()) {
      alert('El nombre del proveedor es obligatorio.');
      return;
    }

    const dataToSave: Omit<Supplier, 'id'> = {
        name: formData.name.trim(),
        tax_id: formData.tax_id?.trim() || null,
        contact_info: formData.contact_info?.trim() || null
    }

    if (editingSupplier) {
      setSuppliers(prev =>
        prev.map(s => (s.id === editingSupplier.id ? { ...editingSupplier, ...dataToSave } : s))
      );
    } else {
      const newSupplier: Supplier = {
        id: `sup_${Date.now()}`,
        ...dataToSave,
      };
      setSuppliers(prev => [newSupplier, ...prev]);
    }
    closeModal();
  }, [formData, editingSupplier, closeModal]);

  const handleDeleteRequest = useCallback((supplier: Supplier) => {
    setShowDeleteConfirm(supplier);
  }, []);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setSuppliers(prev => prev.filter(s => s.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const columns: ColumnDefinition<Supplier>[] = [
    { key: 'name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900', render: (s) => <span title={s.name}>{s.name}</span> },
    { key: 'tax_id', header: 'CUIT/CUIL', render: (s) => s.tax_id || <i className="text-gray-400">N/A</i> },
    { key: 'contact_info', header: 'Información de Contacto', render: (s) => <span className="text-gray-600 truncate block max-w-sm" title={s.contact_info || ''}>{s.contact_info || <i className="text-gray-400">N/A</i>}</span> },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Gestionar Proveedores</h1>
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
          Añadir Proveedor
        </Button>
      </div>

      <Table<Supplier>
        columns={columns}
        data={suppliers}
        onEdit={openModalForEdit}
        onDelete={handleDeleteRequest}
        isLoading={isLoading}
        emptyStateMessage="No se encontraron proveedores. Haz clic en 'Añadir Proveedor' para crear uno."
        rowKey="id"
      />

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingSupplier ? 'Editar Proveedor' : 'Añadir Nuevo Proveedor'} size="lg">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveSupplier(); }} className="space-y-5">
          <Input
            label="Nombre del Proveedor"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="Ej: Indumentaria Deportiva S.A."
            autoFocus
          />
          <Input
            label="CUIT / CUIL (opcional)"
            id="tax_id"
            name="tax_id"
            value={formData.tax_id || ''}
            onChange={handleInputChange}
            placeholder="Ej: 30-12345678-9"
          />
          <Textarea
            label="Información de Contacto (opcional)"
            id="contact_info"
            name="contact_info"
            value={formData.contact_info || ''}
            onChange={handleInputChange}
            rows={3}
            placeholder="Email, teléfono, dirección..."
          />
          <div className="flex justify-end space-x-3 pt-3">
             <Button type="button" variant="secondary" onClick={closeModal}>Cancelar</Button>
             <Button type="submit" variant="primary">
                {editingSupplier ? 'Guardar Cambios' : 'Crear Proveedor'}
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
            <Button variant="secondary" onClick={cancelDelete}>Cancelar</Button>
            <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>}>
              Eliminar Proveedor
            </Button>
          </>
        }
      >
        <p className="text-gray-700 text-sm">
          ¿Estás seguro de que quieres eliminar al proveedor <strong className="font-medium">"{showDeleteConfirm?.name}"</strong>? 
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