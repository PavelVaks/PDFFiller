import { useState } from 'react';
import { Upload, FileText } from 'lucide-react';

interface PDFUploadProps {
  onFileSelect: (file: File) => void;
}

export default function PDFUpload({ onFileSelect }: PDFUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      console.log('[PDFUpload] File dropped:', file.name, 'Type:', file.type, 'Size:', file.size);
      if (file.type === 'application/pdf') {
        setSelectedFileName(file.name);
        onFileSelect(file);
      } else {
        console.error('[PDFUpload] Invalid file type:', file.type);
        alert('Please upload a PDF file');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      console.log('[PDFUpload] File selected:', file.name, 'Type:', file.type, 'Size:', file.size);
      if (file.type === 'application/pdf') {
        setSelectedFileName(file.name);
        onFileSelect(file);
      } else {
        console.error('[PDFUpload] Invalid file type:', file.type);
        alert('Please upload a PDF file');
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-2 text-center">
          PDF Document Filler
        </h1>
        <p className="text-gray-600 mb-8 text-center">
          Upload a PDF document to add fillable fields and signatures
        </p>

        <div
          className={`relative border-3 border-dashed rounded-lg p-12 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 bg-white hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="application/pdf"
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <div className="flex flex-col items-center">
            {selectedFileName ? (
              <>
                <FileText className="w-16 h-16 text-green-500 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {selectedFileName}
                </p>
                <p className="text-sm text-gray-500">
                  Click or drag to change file
                </p>
              </>
            ) : (
              <>
                <Upload className="w-16 h-16 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Drop your PDF here, or click to browse
                </p>
                <p className="text-sm text-gray-500">
                  Supports PDF files up to 10MB
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p className="mb-2">✓ Add signature and text fields</p>
          <p className="mb-2">✓ Fill and complete documents</p>
          <p>✓ Download flattened PDF</p>
        </div>
      </div>
    </div>
  );
}
