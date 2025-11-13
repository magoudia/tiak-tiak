import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'client' | 'driver' | 'admin';
export type RideStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
export type RideType = 'transport' | 'delivery';
export type PaymentMethod = 'cash' | 'wave' | 'orange_money' | 'free';
export type PaymentStatus = 'pending' | 'completed' | 'failed';

export interface User {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  photo_url?: string;
  status: 'active' | 'suspended' | 'pending';
  created_at: string;
  updated_at: string;
}

export interface DriverProfile {
  id: string;
  user_id: string;
  license_number?: string;
  vehicle_number?: string;
  is_available: boolean;
  current_lat?: number;
  current_lng?: number;
  rating: number;
  total_rides: number;
  verified: boolean;
}

export interface Ride {
  id: string;
  client_id: string;
  driver_id?: string;
  pickup_lat: number;
  pickup_lng: number;
  pickup_address: string;
  dropoff_lat: number;
  dropoff_lng: number;
  dropoff_address: string;
  price: number;
  status: RideStatus;
  ride_type: RideType;
  notes?: string;
  created_at: string;
  accepted_at?: string;
  completed_at?: string;
}

export interface Payment {
  id: string;
  ride_id: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transaction_id?: string;
  created_at: string;
}
