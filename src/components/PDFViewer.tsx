import { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

console.log('[PDFViewer] Worker source configured:', pdfjs.GlobalWorkerOptions.workerSrc);

interface PDFViewerProps {
  fileData: string;
  numPages?: number;
  onLoadSuccess?: (numPages: number) => void;
  onScaleChange?: (scale: number) => void;
  children?: (pageNumber: number, pageWidth: number, pageHeight: number, scale: number) => React.ReactNode;
}

export default function PDFViewer({
  fileData,
  numPages: propNumPages,
  onLoadSuccess,
  onScaleChange,
  children,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(propNumPages || 0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [pageWidth, setPageWidth] = useState(0);
  const [pageHeight, setPageHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    console.log('[PDFViewer] Document loaded successfully. Pages:', numPages);
    setNumPages(numPages);
    if (onLoadSuccess) {
      onLoadSuccess(numPages);
    }
  }

  function onDocumentLoadError(error: Error) {
    console.error('[PDFViewer] Failed to load document:', error);
  }

  const goToPrevPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));
  };

  const zoomIn = () => {
    setScale((prev) => {
      const newScale = Math.min(prev + 0.2, 2.0);
      if (onScaleChange) {
        onScaleChange(newScale);
      }
      return newScale;
    });
  };

  const zoomOut = () => {
    setScale((prev) => {
      const newScale = Math.max(prev - 0.2, 0.5);
      if (onScaleChange) {
        onScaleChange(newScale);
      }
      return newScale;
    });
  };

  const onPageLoadSuccess = (page: { getViewport: (options: { scale: number }) => { width: number; height: number } }) => {
    const viewport = page.getViewport({ scale: 1.0 });
    setPageWidth(viewport.width);
    setPageHeight(viewport.height);
  };

  // Use useEffect to notify parent of scale changes to avoid race conditions
  useEffect(() => {
    if (onScaleChange && pageWidth > 0) {
      onScaleChange(scale);
    }
  }, [scale, pageWidth, onScaleChange]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between bg-gray-800 text-white px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <button
            onClick={goToPrevPage}
            disabled={pageNumber <= 1}
            className="p-2 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm">
            Page {pageNumber} of {numPages}
          </span>
          <button
            onClick={goToNextPage}
            disabled={pageNumber >= numPages}
            className="p-2 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={zoomOut}
            disabled={scale <= 0.5}
            className="p-2 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom out"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <span className="text-sm w-16 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            disabled={scale >= 2.0}
            className="p-2 rounded hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom in"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-auto bg-gray-100 flex items-start justify-center p-8"
      >
        <div className="relative bg-white shadow-lg">
          <Document
            file={fileData}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
              </div>
            }
            error={
              <div className="p-12 text-red-600">
                Failed to load PDF. Please try again.
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              onLoadSuccess={onPageLoadSuccess}
              loading={
                <div className="flex items-center justify-center p-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              }
            />
          </Document>

          {children && pageWidth > 0 && pageHeight > 0 && (
            <div
              className="absolute top-0 left-0 pointer-events-none"
              style={{
                width: pageWidth * scale,
                height: pageHeight * scale,
              }}
            >
              <div className="relative w-full h-full pointer-events-auto">
                {children(pageNumber, pageWidth * scale, pageHeight * scale, scale)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
