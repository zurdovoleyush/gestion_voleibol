import { useEffect, useState } from 'react';
import axios from 'axios';
import { User } from '../models/User';

const UserManager = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [formData, setFormData] = useState<User>({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'club',
    password: '',
    institution: null,
  });

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://127.0.0.1:8000/api/usuarios/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(res.data);
    } catch (error) {
      console.error('Error al obtener usuarios', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://127.0.0.1:8000/api/usuarios/', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchUsers();
      setFormData({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        role: 'club',
        password: '',
        institution: null,
      });
    } catch (error) {
      console.error('Error al crear usuario', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://127.0.0.1:8000/api/usuarios/${id}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchUsers();
    } catch (error) {
      console.error('Error al eliminar usuario', error);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Gestión de Usuarios</h2>

      <form onSubmit={handleSubmit} className="space-y-2">
        <input type="text" name="username" placeholder="Usuario" value={formData.username} onChange={handleChange} className="border p-2 w-full" />
        <input type="text" name="first_name" placeholder="Nombre" value={formData.first_name} onChange={handleChange} className="border p-2 w-full" />
        <input type="text" name="last_name" placeholder="Apellido" value={formData.last_name} onChange={handleChange} className="border p-2 w-full" />
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} className="border p-2 w-full" />
        <input type="password" name="password" placeholder="Contraseña" value={formData.password} onChange={handleChange} className="border p-2 w-full" />

        <select name="role" value={formData.role} onChange={handleChange} className="border p-2 w-full">
          <option value="admin">Administrador</option>
          <option value="club">Club</option>
          <option value="arbitro">Árbitro</option>
          <option value="jugador">Jugador</option>
          <option value="entrenador">Entrenador</option>
        </select>

        <button type="submit" className="bg-blue-600 text-white p-2 rounded">Crear Usuario</button>
      </form>

      <hr className="my-4" />

      <ul>
        {users.map((user) => (
          <li key={user.id} className="flex justify-between items-center border-b py-2">
            <span>{user.username} ({user.role})</span>
            <button onClick={() => handleDelete(user.id!)} className="bg-red-500 text-white px-2 py-1 rounded">Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserManager;
