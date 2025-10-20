import { useState, useRef, useEffect } from 'react';
import { X, Pen, Type, Upload, Check, Trash2 } from 'lucide-react';
import { SavedSignature } from '../types';

interface SignatureModalProps {
  type: 'signature' | 'initials';
  isOpen: boolean;
  onClose: () => void;
  onSave: (imageData: string) => void;
  savedSignatures?: SavedSignature[];
  onDeleteSaved?: (id: string) => void;
}

type TabType = 'draw' | 'type' | 'upload' | 'saved';

export default function SignatureModal({
  type,
  isOpen,
  onClose,
  onSave,
  savedSignatures = [],
  onDeleteSaved,
}: SignatureModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('draw');
  const [isDrawing, setIsDrawing] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isOpen && savedSignatures.length > 0) {
      setActiveTab('saved');
    } else if (isOpen) {
      setActiveTab('draw');
    }
  }, [isOpen, savedSignatures.length]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const generateTypedSignature = (): string => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 150;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = '48px "Brush Script MT", cursive';
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedText, canvas.width / 2, canvas.height / 2);

    return canvas.toDataURL('image/png');
  };

  const handleSave = () => {
    let imageData = '';

    if (activeTab === 'draw') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      imageData = canvas.toDataURL('image/png');
    } else if (activeTab === 'type') {
      if (!typedText.trim()) {
        alert('Please enter text for your signature');
        return;
      }
      imageData = generateTypedSignature();
    } else if (activeTab === 'upload') {
      if (!uploadedImage) {
        alert('Please upload an image');
        return;
      }
      imageData = uploadedImage;
    }

    if (imageData) {
      onSave(imageData);
      handleClose();
    }
  };

  const handleClose = () => {
    clearCanvas();
    setTypedText('');
    setUploadedImage(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">
            Add {type === 'signature' ? 'Signature' : 'Initials'}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex border-b">
          {savedSignatures.length > 0 && (
            <button
              className={`flex-1 px-4 py-3 flex items-center justify-center gap-2 ${
                activeTab === 'saved'
                  ? 'bg-blue-50 border-b-2 border-blue-500 text-blue-600'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => setActiveTab('saved')}
            >
              <Check className="w-5 h-5" />
              Saved
            </button>
          )}
          <button
            className={`flex-1 px-4 py-3 flex items-center justify-center gap-2 ${
              activeTab === 'draw'
                ? 'bg-blue-50 border-b-2 border-blue-500 text-blue-600'
                : 'hover:bg-gray-50'
            }`}
            onClick={() => setActiveTab('draw')}
          >
            <Pen className="w-5 h-5" />
            Draw
          </button>
          <button
            className={`flex-1 px-4 py-3 flex items-center justify-center gap-2 ${
              activeTab === 'type'
                ? 'bg-blue-50 border-b-2 border-blue-500 text-blue-600'
                : 'hover:bg-gray-50'
            }`}
            onClick={() => setActiveTab('type')}
          >
            <Type className="w-5 h-5" />
            Type
          </button>
          <button
            className={`flex-1 px-4 py-3 flex items-center justify-center gap-2 ${
              activeTab === 'upload'
                ? 'bg-blue-50 border-b-2 border-blue-500 text-blue-600'
                : 'hover:bg-gray-50'
            }`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload className="w-5 h-5" />
            Upload
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'saved' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Select a previously saved {type}:
              </p>
              <div className="grid grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                {savedSignatures.map((saved) => (
                  <div
                    key={saved.id}
                    className="relative border-2 rounded-lg p-4 cursor-pointer hover:border-blue-500 transition-colors group"
                    onClick={() => {
                      onSave(saved.image_data);
                      handleClose();
                    }}
                  >
                    <img
                      src={saved.image_data}
                      alt={`Saved ${type}`}
                      className="w-full h-24 object-contain"
                    />
                    {onDeleteSaved && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this saved signature?')) {
                            onDeleteSaved(saved.id);
                          }
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'draw' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Draw your {type} in the box below:
              </p>
              <canvas
                ref={canvasRef}
                width={600}
                height={200}
                className="w-full border-2 border-gray-300 rounded cursor-crosshair bg-white"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
              <button
                onClick={clearCanvas}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                Clear
              </button>
            </div>
          )}

          {activeTab === 'type' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Type your {type}:
              </p>
              <input
                type="text"
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                placeholder={`Enter your ${type}`}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                maxLength={type === 'initials' ? 4 : 50}
              />
              {typedText && (
                <div className="border-2 border-gray-300 rounded p-8 bg-white">
                  <p
                    className="text-5xl text-center"
                    style={{ fontFamily: '"Brush Script MT", cursive' }}
                  >
                    {typedText}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Upload an image of your {type}:
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded"
              />
              {uploadedImage && (
                <div className="border-2 border-gray-300 rounded p-4 bg-white">
                  <img
                    src={uploadedImage}
                    alt="Uploaded signature"
                    className="max-w-full h-32 mx-auto object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded"
          >
            Cancel
          </button>
          {activeTab !== 'saved' && (
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save {type === 'signature' ? 'Signature' : 'Initials'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
