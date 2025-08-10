import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "./ui/Button";

import { Season } from "../models/season";

const Seasons = () => {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    start_date: "",
    end_date: ""
  });

  const fetchSeasons = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/api/seasons/");
      setSeasons(response.data);
    } catch (error) {
      console.error("Error al cargar temporadas", error);
    }
  };

  useEffect(() => {
    fetchSeasons();
  }, []);

  const handleDelete = async (id: number) => {
    const confirmDelete = window.confirm("¿Estás seguro que deseas eliminar esta temporada?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/season/${id}/`);
      fetchSeasons();
    } catch (error) {
      console.error("Error al eliminar temporada", error);
    }
  };

  const handleEdit = (season: Season) => {
    setEditingSeason(season);
    setFormData({
      name: season.name,
      start_date: season.start_date,
      end_date: season.end_date
    });
    setFormVisible(true);
  };

  const handleActivate = async (id: number) => {
    try {
      await axios.post(`http://127.0.0.1:8000/season/${id}/activar/`);
      fetchSeasons();
    } catch (error) {
      console.error("Error al activar temporada", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingSeason) {
        await axios.put(`http://127.0.0.1:8000/api/season/${editingSeason.id}/`, formData);
      } else {
        await axios.post("http://127.0.0.1:8000/api/season/", formData);
      }
      fetchSeasons();
      setFormVisible(false);
      setEditingSeason(null);
      setFormData({ name: "", start_date: "", end_date: "" });
    } catch (error) {
      console.error("Error al guardar temporada", error);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Temporadas</h2>
        <Button onClick={() => setFormVisible(!formVisible)}>
          {formVisible ? "Cancelar" : "Nueva Temporada"}
        </Button>
      </div>

      {formVisible && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 mb-6">
          <input
            type="text"
            placeholder="Nombre"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <input
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <input
            type="date"
            value={formData.end_date}
            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <Button type="submit">Guardar</Button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4">
        {seasons.map((season) => (
          <div
            key={season.id}
            className={`p-4 rounded shadow flex items-center justify-between border ${season.is_active ? "bg-green-100 border-green-500" : "bg-white border-gray-300"}`}
          >
            <div>
              <h3 className="text-lg font-semibold">{season.name}</h3>
              <p className="text-sm">
                {season.start_date} - {season.end_date}
              </p>
              <p className="text-xs">
                Estado: <strong>{season.is_active ? "Activa" : "Inactiva"}</strong>
              </p>
            </div>
            <div className="flex space-x-2">
              <Button onClick={() => handleEdit(season)} variant="ghost">
                <Pencil size={18} />
              </Button>
              <Button onClick={() => handleDelete(season.id!)} variant="ghost">
                <Trash2 size={18} />
              </Button>
              {!season.is_active && (
                <Button onClick={() => handleActivate(season.id!)}>
                  Activar
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Seasons;
