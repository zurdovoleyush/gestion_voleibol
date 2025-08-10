import { useState } from 'react';
import axios from 'axios';
import { User } from '../models/User';

const CreateUserForm = () => {
  const [user, setUser] = useState<User>({
    username: '',
    email: '',
    password: '',
    rol: 'club',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:8000/api/usuarios/', user);
      alert('Usuario creado correctamente');
    } catch (error) {
      console.error('Error al crear usuario:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
      <input name="username" placeholder="Usuario" onChange={handleChange} required className="w-full p-2 border rounded" />
      <input name="email" type="email" placeholder="Email" onChange={handleChange} required className="w-full p-2 border rounded" />
      <input name="password" type="password" placeholder="Contraseña" onChange={handleChange} required className="w-full p-2 border rounded" />
      <select name="rol" value={user.rol} onChange={handleChange} className="w-full p-2 border rounded">
        <option value="admin">Administrador</option>
        <option value="club">Club</option>
        <option value="arbitro">Árbitro</option>
      </select>
      <button type="submit" className="bg-blue-600 text-white py-2 px-4 rounded">Crear Usuario</button>
    </form>
  );
};

export default CreateUserForm;
