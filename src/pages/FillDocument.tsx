import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DocumentEditor from '../components/DocumentEditor';
import { getDocument } from '../lib/database';
import { Document } from '../types';

export default function FillDocument() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDocument = useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    if (doc) {
      setDocument(doc);
    } else {
      alert('Document not found');
      navigate('/');
    }
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    if (id) {
      loadDocument(id);
    }
  }, [id, loadDocument]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!document) {
    return null;
  }

  return (
    <DocumentEditor
      document={document}
      mode="fill"
      onBack={() => navigate('/')}
    />
  );
}
