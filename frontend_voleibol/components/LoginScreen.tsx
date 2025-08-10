import React, { useState } from 'react';
import axios from 'axios';

interface LoginScreenProps {
  onLoginSuccess: (user: any) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      // 1. Obtener el token JWT
      const tokenResponse = await axios.post('http://127.0.0.1:8000/api/token/', {
        username,
        password
      });

      const token = tokenResponse.data.access;
      localStorage.setItem('token', token);

      // 2. Usar el token para obtener los datos del usuario
      const userResponse = await axios.get('http://127.0.0.1:8000/api/usuarios/me/', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const user = userResponse.data;
      onLoginSuccess(user);
    } catch (err: any) {
      console.error('Error en el login:', err);
      setError('Usuario o contraseña incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-md p-6 space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Iniciar Sesión</h2>
        {error && <div className="text-red-500">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-gray-600">Usuario</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600">Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>
      </div>
    </div>
  );
};
