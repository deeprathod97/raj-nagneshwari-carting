import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Party {
  id: string;
  name: string;
  mobile: string;
  address: string;
  created_at: string;
}

export interface CartEntry {
  id: string;
  party_id: string;
  load_material: string;
  vehicle_number?: string;
  loader_company?: string;
  bharel_wagon_kg: number;
  kali_wagon_kg: number;
  net_ton: number;
  total_kilometer: number;
  rate_per_km: number;
  rate_per_ton: number;
  total_amount: number;
  entry_date: string;
  created_at: string;
}

export interface Payment {
  id: string;
  party_id: string;
  cart_entry_id?: string;
  amount: number;
  payment_date: string;
  payment_mode: string;
  remarks?: string;
  created_at: string;
}
