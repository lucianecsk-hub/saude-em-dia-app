-- Hashimoto Map - Supabase Schema
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  diagnosis_year INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Symptom logs table
CREATE TABLE IF NOT EXISTS symptom_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  symptoms TEXT[] DEFAULT '{}',
  severity_scores JSONB DEFAULT '{}',
  energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 10) DEFAULT 5,
  mood INTEGER CHECK (mood >= 1 AND mood <= 10) DEFAULT 5,
  weight NUMERIC(5,1),
  notes TEXT,
  meal_photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

ALTER TABLE symptom_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own logs" ON symptom_logs
  FOR ALL USING (auth.uid() = user_id);

-- Exams table
CREATE TABLE IF NOT EXISTS exams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  exam_type TEXT NOT NULL,
  value NUMERIC(10,4) NOT NULL,
  unit TEXT NOT NULL,
  lab_reference_min NUMERIC(10,4),
  lab_reference_max NUMERIC(10,4),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own exams" ON exams
  FOR ALL USING (auth.uid() = user_id);

-- Storage bucket for meal photos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('meal-photos', 'meal-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can upload meal photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'meal-photos' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Meal photos are publicly viewable" ON storage.objects
  FOR SELECT USING (bucket_id = 'meal-photos');

CREATE POLICY "Users can update own meal photos" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'meal-photos' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id, 
    NEW.email,
    NEW.raw_user_meta_data->>'name'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Indexes for performance
CREATE INDEX IF NOT EXISTS symptom_logs_user_date ON symptom_logs(user_id, date DESC);
CREATE INDEX IF NOT EXISTS exams_user_type ON exams(user_id, exam_type, date DESC);
