import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string | null
          diagnosis_year: number | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      symptom_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          symptoms: string[]
          severity_scores: Record<string, number>
          energy_level: number
          mood: number
          weight: number | null
          notes: string | null
          meal_photo_url: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['symptom_logs']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['symptom_logs']['Insert']>
      }
      exams: {
        Row: {
          id: string
          user_id: string
          date: string
          exam_type: string
          value: number
          unit: string
          lab_reference_min: number | null
          lab_reference_max: number | null
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['exams']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['exams']['Insert']>
      }
    }
  }
}
