import React from "react";
import { Institution } from "../models/Institution";

interface Props {
  institutions: Institution[];
  onDelete: (id: number) => void;
  onEdit: (institution: Institution) => void;
}

const InstitutionsList: React.FC<Props> = ({ institutions, onDelete, onEdit }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-300">
        <thead className="bg-gray-200">
          <tr>
            <th className="border px-4 py-2">Nombre</th>
            <th className="border px-4 py-2">Dirección</th>
            <th className="border px-4 py-2">Ciudad</th>
            <th className="border px-4 py-2">Provincia</th>
            <th className="border px-4 py-2">Email</th>
            <th className="border px-4 py-2">Teléfono</th>
            <th className="border px-4 py-2">Aprobada</th>
            <th className="border px-4 py-2">Logo</th>
            <th className="border px-4 py-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {institutions.map((inst) => (
            <tr key={inst.id} className="hover:bg-gray-50 text-center">
              <td className="border px-4 py-2">{inst.name}</td>
              <td className="border px-4 py-2">{inst.address}</td>
              <td className="border px-4 py-2">{inst.city}</td>
              <td className="border px-4 py-2">{inst.province}</td>
              <td className="border px-4 py-2">{inst.email}</td>
              <td className="border px-4 py-2">{inst.phone}</td>
              <td className="border px-4 py-2">{inst.is_approved ? "✅" : "⛔"}</td>
              <td className="border px-4 py-2">
                {inst.logo_url ? (
                  <img src={inst.logo_url} alt="Logo" className="h-10 w-10 object-contain mx-auto" />
                ) : (
                  <span className="text-gray-400 italic">Sin logo</span>
                )}
              </td>
              <td className="border px-4 py-2 flex justify-center space-x-2">
                
                {/* Botón Editar */}
                <button
                  className="text-blue-500 hover:text-blue-700"
                  onClick={() => onEdit(inst)}
                  title="Editar"
                >
                  ✏️
                </button>

                {/* Botón Borrar */}
                <button
                  className="text-red-500 hover:text-red-700"
                  onClick={() => onDelete(inst.id)}
                  title="Borrar"
                >
                  🗑️
                </button>

              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InstitutionsList;
