import { X, Pen, Type, Calendar, FileSignature, Move } from 'lucide-react';
import { Placeholder, PlaceholderType } from '../types';
import { useState, useRef, useEffect } from 'react';

interface PlaceholderItemProps {
  placeholder: Placeholder;
  onDelete?: () => void;
  onClick?: () => void;
  onMove?: (x: number, y: number) => void;
  isEditing?: boolean;
}

const PLACEHOLDER_COLORS: Record<PlaceholderType, string> = {
  signature: 'border-blue-500 bg-blue-50',
  initials: 'border-green-500 bg-green-50',
  text: 'border-orange-500 bg-orange-50',
  date: 'border-purple-500 bg-purple-50',
};

const PLACEHOLDER_ICONS: Record<PlaceholderType, React.ReactNode> = {
  signature: <FileSignature className="w-4 h-4" />,
  initials: <Pen className="w-4 h-4" />,
  text: <Type className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />,
};

const PLACEHOLDER_LABELS: Record<PlaceholderType, string> = {
  signature: 'Signature',
  initials: 'Initials',
  text: 'Text',
  date: 'Date',
};

export default function PlaceholderItem({
  placeholder,
  onDelete,
  onClick,
  onMove,
  isEditing = false,
}: PlaceholderItemProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [position, setPosition] = useState({ x: placeholder.x, y: placeholder.y });
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPosition({ x: placeholder.x, y: placeholder.y });
  }, [placeholder.x, placeholder.y]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!onMove || placeholder.is_filled) return;

    e.stopPropagation();
    setIsDragging(true);

    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!elementRef.current) return;

      const parent = elementRef.current.parentElement;
      if (!parent) return;

      const parentRect = parent.getBoundingClientRect();
      const newX = e.clientX - parentRect.left - dragOffset.x;
      const newY = e.clientY - parentRect.top - dragOffset.y;

      const maxX = parentRect.width - placeholder.width;
      const maxY = parentRect.height - placeholder.height;

      const clampedX = Math.max(0, Math.min(newX, maxX));
      const clampedY = Math.max(0, Math.min(newY, maxY));

      setPosition({ x: clampedX, y: clampedY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      if (onMove && (position.x !== placeholder.x || position.y !== placeholder.y)) {
        onMove(position.x, position.y);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, position, placeholder, onMove]);

  const handleClick = (e: React.MouseEvent) => {
    if (isDragging) return;
    if (onClick) onClick();
  };

  return (
    <div
      ref={elementRef}
      className={`absolute border-2 rounded transition-all ${
        PLACEHOLDER_COLORS[placeholder.type]
      } ${isEditing ? 'ring-2 ring-offset-2 ring-blue-400' : 'hover:opacity-80'} ${
        placeholder.is_filled ? 'opacity-100' : 'opacity-60'
      } ${isDragging ? 'cursor-grabbing shadow-lg z-50' : onMove && !placeholder.is_filled ? 'cursor-grab' : 'cursor-pointer'}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${placeholder.width}px`,
        height: `${placeholder.height}px`,
      }}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
    >
      {placeholder.is_filled && placeholder.value ? (
        <div className="w-full h-full flex items-center justify-center p-1 overflow-hidden">
          {(placeholder.type === 'signature' || placeholder.type === 'initials') ? (
            <img
              src={placeholder.value}
              alt={placeholder.type}
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <span className="text-xs text-gray-800 truncate">
              {placeholder.value}
            </span>
          )}
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center gap-1 p-1">
          {PLACEHOLDER_ICONS[placeholder.type]}
          <span className="text-xs font-medium">
            {PLACEHOLDER_LABELS[placeholder.type]}
          </span>
        </div>
      )}

      {onMove && !placeholder.is_filled && (
        <div
          className="absolute -top-2 -left-2 bg-blue-500 text-white rounded-full p-1 shadow-md pointer-events-none"
          title="Drag to move"
        >
          <Move className="w-3 h-3" />
        </div>
      )}

      {onDelete && !placeholder.is_filled && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md"
          title="Delete placeholder"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
