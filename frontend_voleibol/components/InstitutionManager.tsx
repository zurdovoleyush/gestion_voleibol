import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Institution {
  id: number;
  name: string;
  address: string;
  city: string;
  province: string;
  email: string;
  phone: string;
  logo_url: string;
  is_approved: boolean;
}

export const InstitutionManager = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [newInstitution, setNewInstitution] = useState({
    name: '',
    address: '',
    city: '',
    province: '',
    email: '',
    phone: '',
    logo_url: '',
    is_approved: true
  });

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/institutions/');
      setInstitutions(response.data);
    } catch (error) {
      console.error('Error fetching institutions:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewInstitution(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:8000/api/institutions/', newInstitution);
      fetchInstitutions(); // Actualiza la lista luego de crear
      setNewInstitution({
        name: '',
        address: '',
        city: '',
        province: '',
        email: '',
        phone: '',
        logo_url: '',
        is_approved: true
      });
    } catch (error) {
      console.error('Error creating institution:', error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">Gestión de Instituciones</h2>

      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <input
          type="text"
          name="name"
          placeholder="Nombre"
          value={newInstitution.name}
          onChange={handleChange}
          className="border p-2 w-full"
          required
        />
        <input
          type="text"
          name="address"
          placeholder="Dirección"
          value={newInstitution.address}
          onChange={handleChange}
          className="border p-2 w-full"
        />
        <input
          type="text"
          name="city"
          placeholder="Ciudad"
          value={newInstitution.city}
          onChange={handleChange}
          className="border p-2 w-full"
        />
        <input
          type="text"
          name="province"
          placeholder="Provincia"
          value={newInstitution.province}
          onChange={handleChange}
          className="border p-2 w-full"
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={newInstitution.email}
          onChange={handleChange}
          className="border p-2 w-full"
        />
        <input
          type="text"
          name="phone"
          placeholder="Teléfono"
          value={newInstitution.phone}
          onChange={handleChange}
          className="border p-2 w-full"
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Crear Institución
        </button>
      </form>

      <h3 className="text-xl mb-2">Listado de Instituciones</h3>
      <ul className="space-y-2">
        {institutions.map(inst => (
          <li key={inst.id} className="border p-4 rounded bg-white shadow">
            <strong>{inst.name}</strong> - {inst.city}, {inst.province} - {inst.email}
          </li>
        ))}
      </ul>
    </div>
  );
};
