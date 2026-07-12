import { createClient, SupabaseClient, Session, User } from '@supabase/supabase-js';
import { createContext } from 'react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || supabaseUrl === "") {
  throw new Error('VITE_SUPABASE_URL is not defined or is empty in your .env file. Please ensure it is set correctly.');
}
if (!supabaseAnonKey || supabaseAnonKey === "") {
  throw new Error('VITE_SUPABASE_ANON_KEY is not defined or is empty in your .env file. Please ensure it is set correctly.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: 'user' | 'admin';
  account_status: 'active' | 'banned'; // Changed from 'status' to 'account_status'
  created_at: string;
  updated_at: string;
  avatar_url?: string;
  display_user_id?: string;
}

export interface SupabaseContextType {
  supabase: SupabaseClient;
  session: Session | null;
  loadingSession: boolean;
  userProfile: UserProfile | null;
  userRole: 'anonymous' | 'user' | 'admin';
  userAccountStatus: 'unknown' | 'active' | 'banned'; // Changed from 'userStatus' to 'userAccountStatus'
  refreshUserProfile: () => Promise<void>;
}

// SupabaseContext is now defined and exported directly from SessionContextProvider.tsx
// export { SupabaseContext }; // Removed this line