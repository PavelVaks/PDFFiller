import { dbManager, DBDocument, DBPlaceholder, DBSignature } from './indexedDB';
import { Document, Placeholder, SavedSignature } from '../types';

function generateId(): string {
  return crypto.randomUUID();
}

export async function createDocument(
  name: string,
  fileData: string,
  pageCount: number
): Promise<Document | null> {
  console.log('[Database] Creating document:', { name, pageCount, fileDataLength: fileData.length });

  try {
    const base64Data = fileData.split(',')[1] || fileData;
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const now = new Date().toISOString();
    const doc: DBDocument = {
      id: generateId(),
      name,
      originalPdf: bytes,
      createdAt: now,
      updatedAt: now,
    };

    await dbManager.put('documents', doc);

    const result: Document = {
      id: doc.id,
      name: doc.name,
      file_data: fileData,
      page_count: pageCount,
      created_at: doc.createdAt,
      updated_at: doc.updatedAt,
    };

    console.log('[Database] Document created successfully:', { id: result.id, name: result.name });
    return result;
  } catch (error) {
    console.error('[Database] Error creating document:', error);
    return null;
  }
}

export async function getDocument(id: string): Promise<Document | null> {
  console.log('[Database] Fetching document:', id);

  try {
    const doc = await dbManager.getById<DBDocument>('documents', id);

    if (!doc) {
      console.log('[Database] Document not found');
      return null;
    }

    let base64Data = '';
    const bytes = Array.from(doc.originalPdf);
    const binaryString = String.fromCharCode(...bytes);
    base64Data = 'data:application/pdf;base64,' + btoa(binaryString);

    const result: Document = {
      id: doc.id,
      name: doc.name,
      file_data: base64Data,
      page_count: 1,
      created_at: doc.createdAt,
      updated_at: doc.updatedAt,
    };

    console.log('[Database] Document fetched:', { id: result.id, name: result.name });
    return result;
  } catch (error) {
    console.error('[Database] Error fetching document:', error);
    return null;
  }
}

export async function updateDocument(
  id: string,
  updates: Partial<Document>
): Promise<boolean> {
  try {
    const existing = await dbManager.getById<DBDocument>('documents', id);
    if (!existing) {
      console.error('Document not found:', id);
      return false;
    }

    const updated: DBDocument = {
      ...existing,
      name: updates.name || existing.name,
      updatedAt: new Date().toISOString(),
    };

    await dbManager.put('documents', updated);
    return true;
  } catch (error) {
    console.error('Error updating document:', error);
    return false;
  }
}

export async function createPlaceholder(
  placeholder: Omit<Placeholder, 'id' | 'created_at'>
): Promise<Placeholder | null> {
  try {
    const now = new Date().toISOString();
    const dbPlaceholder: DBPlaceholder = {
      id: generateId(),
      documentId: placeholder.document_id,
      type: placeholder.type,
      label: placeholder.label,
      x: placeholder.x,
      y: placeholder.y,
      width: placeholder.width,
      height: placeholder.height,
      page: placeholder.page,
      required: placeholder.required,
      fontSize: placeholder.font_size,
      createdAt: now,
    };

    await dbManager.add('placeholders', dbPlaceholder);

    const result: Placeholder = {
      id: dbPlaceholder.id,
      document_id: dbPlaceholder.documentId,
      type: dbPlaceholder.type,
      label: dbPlaceholder.label,
      x: dbPlaceholder.x,
      y: dbPlaceholder.y,
      width: dbPlaceholder.width,
      height: dbPlaceholder.height,
      page: dbPlaceholder.page,
      required: dbPlaceholder.required,
      font_size: dbPlaceholder.fontSize,
      created_at: dbPlaceholder.createdAt,
    };

    return result;
  } catch (error) {
    console.error('Error creating placeholder:', error);
    return null;
  }
}

export async function getPlaceholders(documentId: string): Promise<Placeholder[]> {
  try {
    const placeholders = await dbManager.getByIndex<DBPlaceholder>('placeholders', 'documentId', documentId);

    return placeholders
      .map((p): Placeholder => ({
        id: p.id,
        document_id: p.documentId,
        type: p.type,
        label: p.label,
        x: p.x,
        y: p.y,
        width: p.width,
        height: p.height,
        page: p.page,
        required: p.required,
        font_size: p.fontSize,
        created_at: p.createdAt,
      }))
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  } catch (error) {
    console.error('Error fetching placeholders:', error);
    return [];
  }
}

export async function updatePlaceholder(
  id: string,
  updates: Partial<Placeholder>
): Promise<boolean> {
  try {
    const existing = await dbManager.getById<DBPlaceholder>('placeholders', id);
    if (!existing) {
      console.error('Placeholder not found:', id);
      return false;
    }

    const updated: DBPlaceholder = {
      ...existing,
      type: updates.type || existing.type,
      label: updates.label || existing.label,
      x: updates.x !== undefined ? updates.x : existing.x,
      y: updates.y !== undefined ? updates.y : existing.y,
      width: updates.width !== undefined ? updates.width : existing.width,
      height: updates.height !== undefined ? updates.height : existing.height,
      page: updates.page !== undefined ? updates.page : existing.page,
      required: updates.required !== undefined ? updates.required : existing.required,
      fontSize: updates.font_size !== undefined ? updates.font_size : existing.fontSize,
    };

    await dbManager.put('placeholders', updated);
    return true;
  } catch (error) {
    console.error('Error updating placeholder:', error);
    return false;
  }
}

export async function deletePlaceholder(id: string): Promise<boolean> {
  try {
    await dbManager.delete('placeholders', id);
    return true;
  } catch (error) {
    console.error('Error deleting placeholder:', error);
    return false;
  }
}

export async function saveSavedSignature(
  type: 'signature' | 'initials',
  imageData: string
): Promise<SavedSignature | null> {
  try {
    const allSignatures = await dbManager.getAll<DBSignature>('signatures');
    const existing = allSignatures.find(s => s.type === type && s.imageData === imageData);

    if (existing) {
      console.log('[Database] Signature already exists, skipping duplicate save');
      return {
        id: existing.id,
        type: existing.type,
        image_data: existing.imageData,
        created_at: existing.createdAt,
      };
    }

    const now = new Date().toISOString();
    const signature: DBSignature = {
      id: generateId(),
      type,
      imageData,
      createdAt: now,
    };

    await dbManager.add('signatures', signature);

    return {
      id: signature.id,
      type: signature.type,
      image_data: signature.imageData,
      created_at: signature.createdAt,
    };
  } catch (error) {
    console.error('Error saving signature:', error);
    return null;
  }
}

export async function getSavedSignatures(
  type?: 'signature' | 'initials'
): Promise<SavedSignature[]> {
  try {
    let signatures: DBSignature[];

    if (type) {
      signatures = await dbManager.getByIndex<DBSignature>('signatures', 'type', type);
    } else {
      signatures = await dbManager.getAll<DBSignature>('signatures');
    }

    return signatures
      .map((s): SavedSignature => ({
        id: s.id,
        type: s.type,
        image_data: s.imageData,
        created_at: s.createdAt,
      }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch (error) {
    console.error('Error fetching saved signatures:', error);
    return [];
  }
}

export async function deleteSavedSignature(id: string): Promise<boolean> {
  try {
    await dbManager.delete('signatures', id);
    return true;
  } catch (error) {
    console.error('Error deleting signature:', error);
    return false;
  }
}
