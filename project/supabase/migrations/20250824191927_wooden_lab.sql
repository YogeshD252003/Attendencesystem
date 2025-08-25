/*
  # Face Recognition Attendance System Schema

  1. New Tables
    - `students`
      - `id` (uuid, primary key)
      - `name` (text, student full name)
      - `student_id` (text, unique student identifier)
      - `email` (text, optional email)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `reference_images`
      - `id` (uuid, primary key) 
      - `student_id` (uuid, foreign key to students)
      - `image_url` (text, URL to reference image)
      - `embedding` (jsonb, face embedding vector)
      - `created_at` (timestamp)
    
    - `attendance_sessions`
      - `id` (uuid, primary key)
      - `session_name` (text, e.g., "Math Class - Jan 15")
      - `classroom_image_url` (text, URL to classroom photo)
      - `created_at` (timestamp)
    
    - `attendance_records`
      - `id` (uuid, primary key)
      - `session_id` (uuid, foreign key to attendance_sessions)
      - `student_id` (uuid, foreign key to students)
      - `status` (text, 'Present' or 'Absent')
      - `confidence_score` (numeric, matching confidence 0-1)
      - `detected_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  student_id text UNIQUE NOT NULL,
  email text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create reference_images table
CREATE TABLE IF NOT EXISTS reference_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  embedding jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create attendance_sessions table
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_name text NOT NULL,
  classroom_image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create attendance_records table
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'Present',
  confidence_score numeric DEFAULT 0.0,
  detected_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE reference_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

-- Create policies for students table
CREATE POLICY "Anyone can read students"
  ON students FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert students"
  ON students FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update students"
  ON students FOR UPDATE
  TO anon, authenticated
  USING (true);

-- Create policies for reference_images table
CREATE POLICY "Anyone can read reference_images"
  ON reference_images FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert reference_images"
  ON reference_images FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create policies for attendance_sessions table
CREATE POLICY "Anyone can read attendance_sessions"
  ON attendance_sessions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert attendance_sessions"
  ON attendance_sessions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create policies for attendance_records table
CREATE POLICY "Anyone can read attendance_records"
  ON attendance_records FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert attendance_records"
  ON attendance_records FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_student_id ON students(student_id);
CREATE INDEX IF NOT EXISTS idx_reference_images_student_id ON reference_images(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_session_id ON attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_student_id ON attendance_records(student_id);

-- Create updated_at trigger for students
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();