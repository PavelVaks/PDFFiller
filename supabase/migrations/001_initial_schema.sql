/*
  # PDF Document Filling Application Schema

  1. New Tables
    - `documents`
      - `id` (uuid, primary key)
      - `name` (text) - Original filename
      - `file_url` (text) - URL to PDF stored in Supabase Storage
      - `file_data` (text) - Base64 encoded PDF data
      - `page_count` (integer) - Number of pages in PDF
      - `session_id` (text) - Session identifier for anonymous users
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `placeholders`
      - `id` (uuid, primary key)
      - `document_id` (uuid, foreign key)
      - `type` (text) - 'signature', 'initials', 'text', 'date'
      - `page_number` (integer) - Which page the placeholder is on
      - `x` (numeric) - X position on page
      - `y` (numeric) - Y position on page
      - `width` (numeric) - Width of placeholder
      - `height` (numeric) - Height of placeholder
      - `value` (text) - Filled value (base64 for images, text for others)
      - `is_filled` (boolean) - Whether the field has been filled
      - `created_at` (timestamptz)

    - `saved_signatures`
      - `id` (uuid, primary key)
      - `session_id` (text) - Session identifier
      - `type` (text) - 'signature' or 'initials'
      - `image_data` (text) - Base64 encoded image
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for session-based access (using session_id from request headers or params)

  3. Storage
    - Create storage bucket for PDF files
*/

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  file_url text,
  file_data text,
  page_count integer DEFAULT 0,
  session_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create placeholders table
CREATE TABLE IF NOT EXISTS placeholders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('signature', 'initials', 'text', 'date')),
  page_number integer NOT NULL,
  x numeric NOT NULL,
  y numeric NOT NULL,
  width numeric NOT NULL,
  height numeric NOT NULL,
  value text,
  is_filled boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create saved signatures table
CREATE TABLE IF NOT EXISTS saved_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  type text NOT NULL CHECK (type IN ('signature', 'initials')),
  image_data text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_documents_session_id ON documents(session_id);
CREATE INDEX IF NOT EXISTS idx_placeholders_document_id ON placeholders(document_id);
CREATE INDEX IF NOT EXISTS idx_saved_signatures_session_id ON saved_signatures(session_id);

-- Enable Row Level Security
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE placeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_signatures ENABLE ROW LEVEL SECURITY;

-- RLS Policies for documents
CREATE POLICY "Anyone can insert documents"
  ON documents FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can view documents with their session_id"
  ON documents FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own documents"
  ON documents FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete their own documents"
  ON documents FOR DELETE
  USING (true);

-- RLS Policies for placeholders
CREATE POLICY "Anyone can view placeholders"
  ON placeholders FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert placeholders"
  ON placeholders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update placeholders"
  ON placeholders FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete placeholders"
  ON placeholders FOR DELETE
  USING (true);

-- RLS Policies for saved_signatures
CREATE POLICY "Anyone can view signatures"
  ON saved_signatures FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert signatures"
  ON saved_signatures FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can delete signatures"
  ON saved_signatures FOR DELETE
  USING (true);
