import React, { useEffect, useState } from "react";
import { Institution } from "../models/Institution";
import { createInstitution, updateInstitution } from "../services/institutionsService";

interface Props {
  onInstitutionCreated: () => void;
  institutionToEdit?: Institution | null;
  clearEdit?: () => void;
}

const CreateInstitutionForm: React.FC<Props> = ({ onInstitutionCreated, institutionToEdit, clearEdit }) => {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [approved, setApproved] = useState(false);
  const [logo, setLogo] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (institutionToEdit) {
      setName(institutionToEdit.name);
      setAddress(institutionToEdit.address);
      setCity(institutionToEdit.city);
      setProvince(institutionToEdit.province);
      setEmail(institutionToEdit.email);
      setPhone(institutionToEdit.phone);
      setApproved(institutionToEdit.is_approved);
      setShowForm(true);
    }
  }, [institutionToEdit]);

  const resetForm = () => {
    setName("");
    setAddress("");
    setCity("");
    setProvince("");
    setEmail("");
    setPhone("");
    setApproved(false);
    setLogo(null);
    setShowForm(false);
    clearEdit?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("address", address);
    formData.append("city", city);
    formData.append("province", province);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("is_approved", String(approved));
    if (logo) {
      formData.append("logo", logo);
    }

    try {
      if (institutionToEdit) {
        await updateInstitution(institutionToEdit.id, formData);
        alert("Institución actualizada correctamente.");
      } else {
        await createInstitution(formData);
        alert("Institución creada correctamente.");
      }
      onInstitutionCreated();
      resetForm();
    } catch (error) {
      console.error("Error al guardar la institución:", error);
      alert("Hubo un problema al guardar la institución.");
    }
  };

  return (
    <div className="mb-6">
      {!showForm ? (
        <button
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          onClick={() => setShowForm(true)}
        >
          Crear Nueva Institución
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 mt-4 border p-4 rounded shadow-md">
          <h3 className="text-lg font-semibold mb-2">
            {institutionToEdit ? "Editar Institución" : "Nueva Institución"}
          </h3>

          <input
            type="text"
            placeholder="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />

          <input
            type="text"
            placeholder="Dirección"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />

          <input
            type="text"
            placeholder="Ciudad"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />

          <input
            type="text"
            placeholder="Provincia"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />

          <input
            type="text"
            placeholder="Teléfono"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="border p-2 w-full rounded"
            required
          />

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => setApproved(e.target.checked)}
            />
            <label>Habilitada por la Federación</label>
          </div>

          <div>
            <label className="block mb-1">Logo (opcional):</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogo(e.target.files?.[0] || null)}
              className="border p-2 w-full rounded"
            />
          </div>

          <div className="flex space-x-2">
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              {institutionToEdit ? "Actualizar" : "Crear"}
            </button>

            <button
              type="button"
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              onClick={resetForm}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CreateInstitutionForm;
