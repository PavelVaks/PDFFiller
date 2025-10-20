import { supabase, getSessionId } from './supabase';
import { Document, Placeholder, SavedSignature } from '../types';

export async function createDocument(
  name: string,
  fileData: string,
  pageCount: number
): Promise<Document | null> {
  const sessionId = getSessionId();
  console.log('[Database] Creating document:', { name, pageCount, sessionId, fileDataLength: fileData.length });

  const { data, error } = await supabase
    .from('documents')
    .insert({
      name,
      file_data: fileData,
      page_count: pageCount,
      session_id: sessionId,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('[Database] Error creating document:', error);
    return null;
  }

  console.log('[Database] Document created successfully:', data);
  return data;
}

export async function getDocument(id: string): Promise<Document | null> {
  console.log('[Database] Fetching document:', id);
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[Database] Error fetching document:', error);
    return null;
  }

  console.log('[Database] Document fetched:', data ? { id: data.id, name: data.name } : null);
  return data;
}

export async function updateDocument(
  id: string,
  updates: Partial<Document>
): Promise<boolean> {
  const { error } = await supabase
    .from('documents')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating document:', error);
    return false;
  }

  return true;
}

export async function createPlaceholder(
  placeholder: Omit<Placeholder, 'id' | 'created_at'>
): Promise<Placeholder | null> {
  const { data, error } = await supabase
    .from('placeholders')
    .insert(placeholder)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating placeholder:', error);
    return null;
  }

  return data;
}

export async function getPlaceholders(documentId: string): Promise<Placeholder[]> {
  const { data, error } = await supabase
    .from('placeholders')
    .select('*')
    .eq('document_id', documentId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching placeholders:', error);
    return [];
  }

  return data || [];
}

export async function updatePlaceholder(
  id: string,
  updates: Partial<Placeholder>
): Promise<boolean> {
  const { error } = await supabase
    .from('placeholders')
    .update(updates)
    .eq('id', id);

  if (error) {
    console.error('Error updating placeholder:', error);
    return false;
  }

  return true;
}

export async function deletePlaceholder(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('placeholders')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting placeholder:', error);
    return false;
  }

  return true;
}

export async function saveSavedSignature(
  type: 'signature' | 'initials',
  imageData: string
): Promise<SavedSignature | null> {
  const sessionId = getSessionId();

  const { data: existing } = await supabase
    .from('saved_signatures')
    .select('*')
    .eq('session_id', sessionId)
    .eq('type', type)
    .eq('image_data', imageData)
    .maybeSingle();

  if (existing) {
    console.log('[Database] Signature already exists, skipping duplicate save');
    return existing;
  }

  const { data, error } = await supabase
    .from('saved_signatures')
    .insert({
      session_id: sessionId,
      type,
      image_data: imageData,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error saving signature:', error);
    return null;
  }

  return data;
}

export async function getSavedSignatures(
  type?: 'signature' | 'initials'
): Promise<SavedSignature[]> {
  const sessionId = getSessionId();

  let query = supabase
    .from('saved_signatures')
    .select('*')
    .eq('session_id', sessionId);

  if (type) {
    query = query.eq('type', type);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching saved signatures:', error);
    return [];
  }

  return data || [];
}

export async function deleteSavedSignature(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('saved_signatures')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting signature:', error);
    return false;
  }

  return true;
}
