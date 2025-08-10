import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/institutions/";

// Obtener todas las instituciones
export const getInstitutions = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Crear una nueva institución
export const createInstitution = async (formData: FormData) => {
  return axios.post(API_URL, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Actualizar una institución existente
export const updateInstitution = async (id: number, formData: FormData) => {
  return axios.put(`${API_URL}${id}/`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Borrar una institución
export const deleteInstitution = async (id: number) => {
  return axios.delete(`${API_URL}${id}/`);
};
