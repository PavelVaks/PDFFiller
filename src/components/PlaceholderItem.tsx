import { X, Pen, Type, Calendar, FileSignature, Move, CheckSquare } from 'lucide-react';
import { Placeholder, PlaceholderType } from '../types';
import { useState, useRef, useEffect } from 'react';

interface PlaceholderItemProps {
  placeholder: Placeholder;
  onDelete?: () => void;
  onClick?: () => void;
  onMove?: (x: number, y: number) => void;
  onResize?: (width: number, height: number) => void;
  isEditing?: boolean;
}

const PLACEHOLDER_COLORS: Record<PlaceholderType, string> = {
  signature: 'border-blue-500 bg-blue-50',
  initials: 'border-green-500 bg-green-50',
  text: 'border-orange-500 bg-orange-50',
  date: 'border-purple-500 bg-purple-50',
  checkbox: 'border-teal-500 bg-teal-50',
};

const PLACEHOLDER_ICONS: Record<PlaceholderType, React.ReactNode> = {
  signature: <FileSignature className="w-4 h-4" />,
  initials: <Pen className="w-4 h-4" />,
  text: <Type className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />,
  checkbox: <CheckSquare className="w-4 h-4" />,
};

const PLACEHOLDER_LABELS: Record<PlaceholderType, string> = {
  signature: 'Signature',
  initials: 'Initials',
  text: 'Text',
  date: 'Date',
  checkbox: 'Checkbox',
};

export default function PlaceholderItem({
  placeholder,
  onDelete,
  onClick,
  onMove,
  onResize,
  isEditing = false,
}: PlaceholderItemProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [position, setPosition] = useState({ x: placeholder.x, y: placeholder.y });
  const [dimensions, setDimensions] = useState({ width: placeholder.width, height: placeholder.height });
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPosition({ x: placeholder.x, y: placeholder.y });
  }, [placeholder.x, placeholder.y]);

  useEffect(() => {
    setDimensions({ width: placeholder.width, height: placeholder.height });
  }, [placeholder.width, placeholder.height]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!onMove || isResizing) return;

    e.stopPropagation();
    setIsDragging(true);

    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleResizeMouseDown = (e: React.MouseEvent, handle: string) => {
    if (!onResize) return;

    e.stopPropagation();
    setIsResizing(true);
    setResizeHandle(handle);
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

      const maxX = parentRect.width - dimensions.width;
      const maxY = parentRect.height - dimensions.height;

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
  }, [isDragging, dragOffset, position, placeholder, onMove, dimensions]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!elementRef.current) return;

      const parent = elementRef.current.parentElement;
      if (!parent) return;

      const parentRect = parent.getBoundingClientRect();
      const mouseX = e.clientX - parentRect.left;
      const mouseY = e.clientY - parentRect.top;

      let newWidth = dimensions.width;
      let newHeight = dimensions.height;
      let newX = position.x;
      let newY = position.y;

      const minWidth = 50;
      const minHeight = 30;

      if (resizeHandle.includes('e')) {
        newWidth = Math.max(minWidth, mouseX - position.x);
      }
      if (resizeHandle.includes('w')) {
        const diff = position.x - (mouseX);
        newWidth = Math.max(minWidth, dimensions.width + diff);
        if (newWidth > minWidth) {
          newX = mouseX;
        }
      }
      if (resizeHandle.includes('s')) {
        newHeight = Math.max(minHeight, mouseY - position.y);
      }
      if (resizeHandle.includes('n')) {
        const diff = position.y - (mouseY);
        newHeight = Math.max(minHeight, dimensions.height + diff);
        if (newHeight > minHeight) {
          newY = mouseY;
        }
      }

      // Clamp to parent bounds
      const maxX = parentRect.width - newWidth;
      const maxY = parentRect.height - newHeight;
      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));

      setPosition({ x: newX, y: newY });
      setDimensions({ width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeHandle('');
      if (onResize && (dimensions.width !== placeholder.width || dimensions.height !== placeholder.height)) {
        onResize(dimensions.width, dimensions.height);
      }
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
  }, [isResizing, resizeHandle, position, dimensions, placeholder, onResize, onMove]);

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
      } ${isDragging ? 'cursor-grabbing shadow-lg z-50' : isResizing ? 'cursor-nwse-resize shadow-lg z-50' : onMove ? 'cursor-grab' : 'cursor-pointer'}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${dimensions.width}px`,
        height: `${dimensions.height}px`,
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

      {onMove && (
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

      {onResize && (
        <>
          {/* Corner handles */}
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'nw')}
            className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-nw-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'ne')}
            className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-ne-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
            className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-sw-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
            className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-se-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          {/* Edge handles */}
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'n')}
            className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-n-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 's')}
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-s-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'w')}
            className="absolute top-1/2 -translate-y-1/2 -left-1 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-w-resize hover:scale-125 transition-transform"
            title="Resize"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'e')}
            className="absolute top-1/2 -translate-y-1/2 -right-1 w-3 h-3 bg-blue-500 border border-white rounded-full cursor-e-resize hover:scale-125 transition-transform"
            title="Resize"
          />
        </>
      )}
    </div>
  );
}
