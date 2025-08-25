import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Student {
  id: string;
  name: string;
  student_id: string;
  email?: string;
  created_at: string;
  updated_at: string;
}

export interface ReferenceImage {
  id: string;
  student_id: string;
  image_url: string;
  embedding?: any;
  created_at: string;
}

export interface AttendanceSession {
  id: string;
  session_name: string;
  classroom_image_url: string;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: 'Present' | 'Absent';
  confidence_score: number;
  detected_at: string;
}