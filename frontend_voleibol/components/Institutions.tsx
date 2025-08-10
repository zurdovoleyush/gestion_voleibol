import React, { useEffect, useState } from "react";
import { getInstitutions, deleteInstitution } from "../services/institutionsService";
import { Institution } from "../models/Institution";
import InstitutionsList from "./InstitutionsList";
import CreateInstitutionForm from "./CreateInstitutionForm";

const Institutions = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionToEdit, setInstitutionToEdit] = useState<Institution | null>(null);

  const fetchInstitutions = async () => {
    try {
      const data = await getInstitutions();
      setInstitutions(data);
    } catch (error) {
      console.error("Error al obtener las instituciones:", error);
      alert("No se pudieron cargar las instituciones.");
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm("¿Seguro que deseas eliminar esta institución?")) {
      try {
        await deleteInstitution(id);
        alert("Institución eliminada correctamente.");
        fetchInstitutions();
      } catch (error) {
        console.error("Error eliminando institución:", error);
        alert("Hubo un problema al eliminar la institución.");
      }
    }
  };

  const handleEdit = (institution: Institution) => {
    setInstitutionToEdit(institution);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Gestión de Instituciones</h2>

      <CreateInstitutionForm
        onInstitutionCreated={fetchInstitutions}
        institutionToEdit={institutionToEdit}
        clearEdit={() => setInstitutionToEdit(null)}
      />

      <div className="mt-6">
        <InstitutionsList
          institutions={institutions}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
};

export default Institutions;
