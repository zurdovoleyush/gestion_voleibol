export interface Institution {
  id: number;
  name: string;
  address: string;
  city: string;
  province: string;
  email: string;
  phone: string;
  logo_url?: string; // opcional si puede no tener logo
  is_approved: boolean;
}

