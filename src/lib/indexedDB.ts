const DB_NAME = 'PDFFormFillerDB';
const DB_VERSION = 3;

export interface DBDocument {
  id: string;
  name: string;
  originalPdf: Uint8Array;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DBPlaceholder {
  id: string;
  documentId: string;
  type: 'text' | 'signature' | 'initials' | 'date' | 'checkbox';
  x: number;
  y: number;
  width: number;
  height: number;
  pageNumber: number;
  value?: string;
  isFilled: boolean;
  createdAt: string;
}

export interface DBFieldValue {
  id: string;
  documentId: string;
  placeholderId: string;
  value: string;
  createdAt: string;
  updatedAt: string;
}

export interface DBSignature {
  id: string;
  type: 'signature' | 'initials';
  imageData: string;
  createdAt: string;
}

class IndexedDBManager {
  private db: IDBDatabase | null = null;

  isInitialized(): boolean {
    return this.db !== null;
  }

  async initialize(): Promise<void> {
    console.log('[IndexedDB] Starting initialization...');
    return new Promise((resolve, reject) => {
      console.log('[IndexedDB] Opening database:', DB_NAME, 'version:', DB_VERSION);
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('[IndexedDB] Error opening database:', request.error);
        
        // Handle version error by deleting and recreating the database
        if (request.error?.name === 'VersionError') {
          console.log('[IndexedDB] Version conflict detected, clearing database...');
          indexedDB.deleteDatabase(DB_NAME);
          console.log('[IndexedDB] Database cleared, please reload the page');
          reject(new Error('Database version conflict. Please reload the page.'));
        } else {
          reject(request.error);
        }
      };
      
      request.onsuccess = () => {
        console.log('[IndexedDB] Database opened successfully');
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        console.log('[IndexedDB] Upgrade needed, creating object stores...');
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('documents')) {
          console.log('[IndexedDB] Creating documents store');
          const documentsStore = db.createObjectStore('documents', { keyPath: 'id' });
          documentsStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains('placeholders')) {
          console.log('[IndexedDB] Creating placeholders store');
          const placeholdersStore = db.createObjectStore('placeholders', { keyPath: 'id' });
          placeholdersStore.createIndex('documentId', 'documentId', { unique: false });
        }

        if (!db.objectStoreNames.contains('fieldValues')) {
          console.log('[IndexedDB] Creating fieldValues store');
          const fieldValuesStore = db.createObjectStore('fieldValues', { keyPath: 'id' });
          fieldValuesStore.createIndex('documentId', 'documentId', { unique: false });
          fieldValuesStore.createIndex('placeholderId', 'placeholderId', { unique: false });
        }

        if (!db.objectStoreNames.contains('signatures')) {
          console.log('[IndexedDB] Creating signatures store');
          const signaturesStore = db.createObjectStore('signatures', { keyPath: 'id' });
          signaturesStore.createIndex('type', 'type', { unique: false });
        }
        
        console.log('[IndexedDB] Object stores created');
      };
    });
  }

  private ensureDB(): IDBDatabase {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getById<T>(storeName: string, id: string): Promise<T | undefined> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getByIndex<T>(storeName: string, indexName: string, value: string): Promise<T[]> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async add<T>(storeName: string, data: T): Promise<void> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async put<T>(storeName: string, data: T): Promise<void> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName: string, id: string): Promise<void> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteByIndex(storeName: string, indexName: string, value: string): Promise<void> {
    const db = this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.openCursor(IDBKeyRange.only(value));

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };

      request.onerror = () => reject(request.error);
    });
  }
}

export const dbManager = new IndexedDBManager();
