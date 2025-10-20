import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PDFUpload from '../components/PDFUpload';
import { createDocument } from '../lib/database';
import { loadPdfFromFile, getPdfPageCount } from '../lib/pdfUtils';

export default function Home() {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (file: File) => {
    console.log('[Home] Starting file upload process for:', file.name);
    setIsUploading(true);
    try {
      console.log('[Home] Loading PDF from file...');
      const fileData = await loadPdfFromFile(file);
      console.log('[Home] PDF loaded, file data length:', fileData.length);

      console.log('[Home] Getting page count...');
      const pageCount = await getPdfPageCount(fileData);
      console.log('[Home] Page count:', pageCount);

      console.log('[Home] Creating document in database...');
      const document = await createDocument(file.name, fileData, pageCount);
      console.log('[Home] Document created:', document);

      if (document) {
        console.log('[Home] Navigating to edit page:', document.id);
        navigate(`/edit/${document.id}`);
      } else {
        console.error('[Home] Document creation returned null/undefined');
        alert('Failed to upload document. Please try again.');
      }
    } catch (error) {
      console.error('[Home] Error uploading file:', error);
      alert('Failed to upload document. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  if (isUploading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Uploading your document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PDFUpload onFileSelect={handleFileSelect} />
    </div>
  );
}
