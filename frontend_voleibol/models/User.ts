export interface User {
  id?: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string; // debe coincidir con choices del backend: 'admin', 'club', 'arbitro'
  institution?: number | null; // puede ser null o ID de institución
  password?: string;
}
