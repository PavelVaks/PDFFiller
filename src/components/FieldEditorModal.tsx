import { useState } from 'react';
import { X } from 'lucide-react';
import { Placeholder } from '../types';

interface FieldEditorModalProps {
  placeholder: Placeholder | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (value: string) => void;
  onOpenSignatureModal?: () => void;
}

export default function FieldEditorModal({
  placeholder,
  isOpen,
  onClose,
  onSave,
  onOpenSignatureModal,
}: FieldEditorModalProps) {
  const [value, setValue] = useState('');

  if (!isOpen || !placeholder) return null;

  const handleSave = () => {
    if (placeholder.type === 'text' || placeholder.type === 'date') {
      if (!value.trim()) {
        alert('Please enter a value');
        return;
      }
      onSave(value);
      setValue('');
    }
  };

  const handleOpenSignature = () => {
    if (onOpenSignatureModal) {
      onOpenSignatureModal();
      onClose();
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">
            Fill {placeholder.type.charAt(0).toUpperCase() + placeholder.type.slice(1)} Field
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {(placeholder.type === 'signature' || placeholder.type === 'initials') ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Click the button below to add your {placeholder.type}:
              </p>
              <button
                onClick={handleOpenSignature}
                className="w-full px-4 py-8 border-2 border-dashed border-gray-300 rounded hover:border-blue-500 hover:bg-blue-50 transition-colors text-gray-600 hover:text-blue-600"
              >
                Add {placeholder.type === 'signature' ? 'Signature' : 'Initials'}
              </button>
            </div>
          ) : placeholder.type === 'text' ? (
            <div className="space-y-4">
              <label className="block text-sm text-gray-600">
                Enter text:
              </label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Type here..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                autoFocus
              />
            </div>
          ) : placeholder.type === 'date' ? (
            <div className="space-y-4">
              <label className="block text-sm text-gray-600">
                Enter date:
              </label>
              <input
                type="date"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none"
                autoFocus
              />
              <button
                onClick={() => setValue(getTodayDate())}
                className="text-sm text-blue-600 hover:underline"
              >
                Use today's date
              </button>
            </div>
          ) : null}
        </div>

        {(placeholder.type === 'text' || placeholder.type === 'date') && (
          <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
