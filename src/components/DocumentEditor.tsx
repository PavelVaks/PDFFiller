import { useState, useEffect, useCallback } from 'react';
import {
  FileSignature,
  Pen,
  Type,
  Calendar,
  Download,
  Share2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import PDFViewer from './PDFViewer';
import PlaceholderItem from './PlaceholderItem';
import SignatureModal from './SignatureModal';
import FieldEditorModal from './FieldEditorModal';
import { Document, Placeholder, PlaceholderType, SavedSignature } from '../types';
import {
  createPlaceholder,
  getPlaceholders,
  updatePlaceholder,
  deletePlaceholder,
  getSavedSignatures,
  saveSavedSignature,
  deleteSavedSignature,
} from '../lib/database';
import { flattenPdfWithPlaceholders, downloadPdf } from '../lib/pdfUtils';

interface DocumentEditorProps {
  document: Document;
  mode: 'edit' | 'fill';
  onBack?: () => void;
}

export default function DocumentEditor({ document, mode: initialMode, onBack }: DocumentEditorProps) {
  const [mode, setMode] = useState<'edit' | 'fill'>(initialMode);
  const [placeholders, setPlaceholders] = useState<Placeholder[]>([]);
  const [selectedPlaceholder, setSelectedPlaceholder] = useState<Placeholder | null>(null);
  const [isAddingPlaceholder, setIsAddingPlaceholder] = useState(false);
  const [placeholderType, setPlaceholderType] = useState<PlaceholderType>('signature');
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showFieldEditor, setShowFieldEditor] = useState(false);
  const [signatureType, setSignatureType] = useState<'signature' | 'initials'>('signature');
  const [savedSignatures, setSavedSignatures] = useState<SavedSignature[]>([]);
  const [currentPageWidth, setCurrentPageWidth] = useState(0);
  const [currentPageHeight, setCurrentPageHeight] = useState(0);
  const [basePageWidth, setBasePageWidth] = useState(0);
  const [basePageHeight, setBasePageHeight] = useState(0);
  const [currentScale, setCurrentScale] = useState(1);
  const [currentPageNumber, setCurrentPageNumber] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const loadPlaceholders = useCallback(async () => {
    const data = await getPlaceholders(document.id);
    setPlaceholders(data);
  }, [document.id]);

  const loadSavedSignatures = useCallback(async () => {
    const data = await getSavedSignatures();
    setSavedSignatures(data);
  }, []);

  useEffect(() => {
    loadPlaceholders();
    loadSavedSignatures();
  }, [loadPlaceholders, loadSavedSignatures]);

  // Add ESC key handler for canceling placeholder addition
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAddingPlaceholder) {
        setIsAddingPlaceholder(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAddingPlaceholder]);

  const handleCanvasClick = useCallback(async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAddingPlaceholder) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const width = placeholderType === 'signature' ? 200 : placeholderType === 'initials' ? 100 : 150;
    const height = placeholderType === 'signature' ? 80 : placeholderType === 'initials' ? 50 : 30;

    // Page number should be passed from the PDFViewer render callback, not calculated here
    // For now, we'll use a simpler approach based on the current page being displayed
    const pageNumber = currentPageNumber; // Use the tracked current page number

    // Convert screen coordinates to unscaled coordinates for storage
    // Use the current scale from the state
    const unscaledX = currentScale > 0 ? x / currentScale : x;
    const unscaledY = currentScale > 0 ? y / currentScale : y;
    const unscaledWidth = currentScale > 0 ? width / currentScale : width;
    const unscaledHeight = currentScale > 0 ? height / currentScale : height;

    const newPlaceholder = await createPlaceholder({
      document_id: document.id,
      type: placeholderType,
      page_number: pageNumber,
      x: unscaledX,
      y: unscaledY,
      width: unscaledWidth,
      height: unscaledHeight,
      is_filled: false,
    });

    if (newPlaceholder) {
      setPlaceholders([...placeholders, newPlaceholder]);
      setIsAddingPlaceholder(false);
    }
  }, [isAddingPlaceholder, placeholderType, currentPageNumber, currentScale, document.id, placeholders]);

  const handleDeletePlaceholder = async (id: string) => {
    const success = await deletePlaceholder(id);
    if (success) {
      setPlaceholders(placeholders.filter((p) => p.id !== id));
    }
  };

  const handleMovePlaceholder = async (id: string, x: number, y: number) => {
    const success = await updatePlaceholder(id, { x, y });
    if (success) {
      setPlaceholders(
        placeholders.map((p) => (p.id === id ? { ...p, x, y } : p))
      );
    }
  };

  const handlePlaceholderClick = (placeholder: Placeholder) => {
    if (mode === 'fill') {
      setSelectedPlaceholder(placeholder);
      if (placeholder.type === 'signature' || placeholder.type === 'initials') {
        setSignatureType(placeholder.type);
        setShowSignatureModal(true);
      } else {
        setShowFieldEditor(true);
      }
    }
  };

  const handleSaveSignature = async (imageData: string, saveForReuse: boolean = false) => {
    if (!selectedPlaceholder) return;

    if (saveForReuse) {
      await saveSavedSignature(signatureType, imageData);
      await loadSavedSignatures();
    }

    const success = await updatePlaceholder(selectedPlaceholder.id, {
      value: imageData,
      is_filled: true,
    });

    if (success) {
      setPlaceholders(
        placeholders.map((p) =>
          p.id === selectedPlaceholder.id
            ? { ...p, value: imageData, is_filled: true }
            : p
        )
      );
      setShowSignatureModal(false);
      setSelectedPlaceholder(null);
    }
  };

  const handleSaveField = async (value: string) => {
    if (!selectedPlaceholder) return;

    const success = await updatePlaceholder(selectedPlaceholder.id, {
      value,
      is_filled: true,
    });

    if (success) {
      setPlaceholders(
        placeholders.map((p) =>
          p.id === selectedPlaceholder.id
            ? { ...p, value, is_filled: true }
            : p
        )
      );
      setShowFieldEditor(false);
      setSelectedPlaceholder(null);
    }
  };

  const handleDownload = async () => {
    if (!document.file_data) return;

    // Validate that we have proper base dimensions for PDF generation
    if (basePageWidth <= 0 || basePageHeight <= 0) {
      alert('Unable to generate PDF. Please wait for the document to fully load and try again.');
      return;
    }

    setIsSaving(true);
    try {
      const pdfBytes = await flattenPdfWithPlaceholders(
        document.file_data,
        placeholders,
        basePageWidth,
        basePageHeight
      );

      downloadPdf(pdfBytes, `${document.name.replace('.pdf', '')}_completed.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const getShareableLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/fill/${document.id}`;
  };

  const copyShareLink = () => {
    const link = getShareableLink();
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
  };

  const unfilledCount = placeholders.filter((p) => !p.is_filled).length;
  const filledCount = placeholders.filter((p) => p.is_filled).length;

  return (
    <div className="flex flex-col h-screen">
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <h1 className="text-lg font-semibold truncate max-w-xs">{document.name}</h1>
        </div>

        <div className="flex items-center gap-2">
          {mode === 'edit' ? (
            <>
              <div className="flex items-center gap-1 bg-gray-100 rounded p-1">
                <button
                  onClick={() => {
                    setIsAddingPlaceholder(true);
                    setPlaceholderType('signature');
                  }}
                  className={`px-3 py-2 rounded flex items-center gap-2 text-sm ${
                    isAddingPlaceholder && placeholderType === 'signature'
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-gray-200'
                  }`}
                  title="Add signature field"
                >
                  <FileSignature className="w-4 h-4" />
                  Signature
                </button>
                <button
                  onClick={() => {
                    setIsAddingPlaceholder(true);
                    setPlaceholderType('initials');
                  }}
                  className={`px-3 py-2 rounded flex items-center gap-2 text-sm ${
                    isAddingPlaceholder && placeholderType === 'initials'
                      ? 'bg-green-500 text-white'
                      : 'hover:bg-gray-200'
                  }`}
                  title="Add initials field"
                >
                  <Pen className="w-4 h-4" />
                  Initials
                </button>
                <button
                  onClick={() => {
                    setIsAddingPlaceholder(true);
                    setPlaceholderType('text');
                  }}
                  className={`px-3 py-2 rounded flex items-center gap-2 text-sm ${
                    isAddingPlaceholder && placeholderType === 'text'
                      ? 'bg-orange-500 text-white'
                      : 'hover:bg-gray-200'
                  }`}
                  title="Add text field"
                >
                  <Type className="w-4 h-4" />
                  Text
                </button>
                <button
                  onClick={() => {
                    setIsAddingPlaceholder(true);
                    setPlaceholderType('date');
                  }}
                  className={`px-3 py-2 rounded flex items-center gap-2 text-sm ${
                    isAddingPlaceholder && placeholderType === 'date'
                      ? 'bg-purple-500 text-white'
                      : 'hover:bg-gray-200'
                  }`}
                  title="Add date field"
                >
                  <Calendar className="w-4 h-4" />
                  Date
                </button>
              </div>

              <button
                onClick={() => setMode('fill')}
                disabled={placeholders.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                Fill Fields
              </button>
            </>
          ) : (
            <>
              <div className="text-sm text-gray-600">
                {filledCount} of {placeholders.length} fields completed
              </div>
              <button
                onClick={() => setMode('edit')}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Edit Fields
              </button>
              <button
                onClick={() => setShowShareModal(true)}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <button
                onClick={handleDownload}
                disabled={unfilledCount > 0 || isSaving}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {isSaving ? 'Generating...' : 'Download PDF'}
              </button>
            </>
          )}
        </div>
      </div>

      {isAddingPlaceholder && (
        <div className="bg-blue-50 border-b px-4 py-2 text-sm text-blue-800">
          Click on the PDF to place a {placeholderType} field. Press ESC to cancel.
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {document.file_data && (
          <PDFViewer
            fileData={document.file_data}
            numPages={document.page_count}
            onScaleChange={(scale) => setCurrentScale(scale)}
          >
            {(pageNumber, pageWidth, pageHeight, scale) => {
              if (currentPageWidth !== pageWidth || currentPageHeight !== pageHeight) {
                setCurrentPageWidth(pageWidth);
                setCurrentPageHeight(pageHeight);
                
                // Set base dimensions when first loaded (scale = 1.0 viewport)
                if (basePageWidth === 0 || basePageHeight === 0) {
                  const calculatedBaseWidth = scale > 0 ? pageWidth / scale : pageWidth;
                  const calculatedBaseHeight = scale > 0 ? pageHeight / scale : pageHeight;
                  
                  // Ensure we have valid base dimensions
                  if (calculatedBaseWidth > 0 && calculatedBaseHeight > 0) {
                    setBasePageWidth(calculatedBaseWidth);
                    setBasePageHeight(calculatedBaseHeight);
                  }
                }
              }

              // Update current page number when it changes
              if (currentPageNumber !== pageNumber) {
                setCurrentPageNumber(pageNumber);
              }

              return (
                <div
                  className="absolute inset-0"
                  onClick={mode === 'edit' ? handleCanvasClick : undefined}
                  style={{ cursor: isAddingPlaceholder ? 'crosshair' : 'default' }}
                >
                  {placeholders
                    .filter((p) => p.page_number === pageNumber)
                    .map((placeholder) => (
                      <PlaceholderItem
                        key={placeholder.id}
                        placeholder={placeholder}
                        scale={scale}
                        basePageWidth={basePageWidth || pageWidth / scale}
                        basePageHeight={basePageHeight || pageHeight / scale}
                        onDelete={
                          mode === 'edit'
                            ? () => handleDeletePlaceholder(placeholder.id)
                            : undefined
                        }
                        onMove={
                          mode === 'edit'
                            ? (x, y) => handleMovePlaceholder(placeholder.id, x, y)
                            : undefined
                        }
                        onClick={
                          mode === 'fill'
                            ? () => handlePlaceholderClick(placeholder)
                            : undefined
                        }
                      />
                    ))}
                </div>
              );
            }}
          </PDFViewer>
        )}
      </div>

      <SignatureModal
        type={signatureType}
        isOpen={showSignatureModal}
        onClose={() => {
          setShowSignatureModal(false);
          setSelectedPlaceholder(null);
        }}
        onSave={(imageData) => handleSaveSignature(imageData, true)}
        savedSignatures={savedSignatures.filter((s) => s.type === signatureType)}
        onDeleteSaved={async (id) => {
          await deleteSavedSignature(id);
          await loadSavedSignatures();
        }}
      />

      <FieldEditorModal
        placeholder={selectedPlaceholder}
        isOpen={showFieldEditor}
        onClose={() => {
          setShowFieldEditor(false);
          setSelectedPlaceholder(null);
        }}
        onSave={handleSaveField}
        onOpenSignatureModal={() => setShowSignatureModal(true)}
      />

      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Share Document</h2>
              <p className="text-sm text-gray-600 mb-4">
                Copy this link to share the document with others for filling:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={getShareableLink()}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded bg-gray-50"
                />
                <button
                  onClick={copyShareLink}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Copy
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Note: This is a demo link for testing. Anyone with this link can fill the document.
              </p>
            </div>
            <div className="flex justify-end p-4 border-t">
              <button
                onClick={() => setShowShareModal(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
