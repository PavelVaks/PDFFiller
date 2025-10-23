export type PlaceholderType = 'signature' | 'initials' | 'text' | 'date' | 'checkbox';

export interface Document {
  id: string;
  name: string;
  file_url?: string;
  file_data?: string;
  page_count: number;
  session_id: string;
  created_at: string;
  updated_at: string;
}

export interface Placeholder {
  id: string;
  document_id: string;
  type: PlaceholderType;
  page_number: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value?: string;
  is_filled: boolean;
  created_at: string;
}

export interface SavedSignature {
  id: string;
  session_id: string;
  type: 'signature' | 'initials';
  image_data: string;
  created_at: string;
}

export interface SignatureData {
  type: 'draw' | 'type' | 'upload';
  data: string;
}

export type WorkflowStep = 'upload' | 'add-fields' | 'fill' | 'download';
