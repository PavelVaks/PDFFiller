import { PDFDocument, rgb } from 'pdf-lib';
import { Placeholder } from '../types';

export async function loadPdfFromFile(file: File): Promise<string> {
  console.log('[PDFUtils] Loading PDF from file:', file.name);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      console.log('[PDFUtils] PDF loaded successfully, data length:', (reader.result as string).length);
      resolve(reader.result as string);
    };
    reader.onerror = (error) => {
      console.error('[PDFUtils] Error reading file:', error);
      reject(error);
    };
    reader.readAsDataURL(file);
  });
}

export async function getPdfPageCount(base64Data: string): Promise<number> {
  try {
    console.log('[PDFUtils] Getting page count from PDF data...');
    const pdfData = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const pdfBytes = Uint8Array.from(atob(pdfData), c => c.charCodeAt(0));
    console.log('[PDFUtils] PDF bytes length:', pdfBytes.length);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pageCount = pdfDoc.getPageCount();
    console.log('[PDFUtils] Page count:', pageCount);
    return pageCount;
  } catch (error) {
    console.error('[PDFUtils] Error getting page count:', error);
    return 0;
  }
}

export async function flattenPdfWithPlaceholders(
  originalPdfBase64: string,
  placeholders: Placeholder[],
  pageWidth: number,
  pageHeight: number
): Promise<Uint8Array> {
  // Validate inputs
  if (!originalPdfBase64 || pageWidth <= 0 || pageHeight <= 0) {
    throw new Error('Invalid parameters for PDF generation');
  }

  const pdfData = originalPdfBase64.includes(',') ? originalPdfBase64.split(',')[1] : originalPdfBase64;
  const pdfBytes = Uint8Array.from(atob(pdfData), c => c.charCodeAt(0));
  const pdfDoc = await PDFDocument.load(pdfBytes.buffer as ArrayBuffer);
  const pages = pdfDoc.getPages();

  for (const placeholder of placeholders) {
    if (!placeholder.is_filled || !placeholder.value) continue;

    const page = pages[placeholder.page_number - 1];
    if (!page) {
      console.warn(`Page ${placeholder.page_number} not found for placeholder ${placeholder.id}`);
      continue;
    }

    const { width: pdfPageWidth, height: pdfPageHeight } = page.getSize();

    // Validate page dimensions
    if (pdfPageWidth <= 0 || pdfPageHeight <= 0) {
      console.warn(`Invalid page dimensions for page ${placeholder.page_number}`);
      continue;
    }

    const scaleX = pdfPageWidth / pageWidth;
    const scaleY = pdfPageHeight / pageHeight;

    const x = Math.max(0, placeholder.x * scaleX);
    const y = Math.max(0, pdfPageHeight - (placeholder.y * scaleY) - (placeholder.height * scaleY));
    const width = Math.max(1, placeholder.width * scaleX);
    const height = Math.max(1, placeholder.height * scaleY);

    if (placeholder.type === 'signature' || placeholder.type === 'initials') {
      try {
        const imageData = placeholder.value.includes(',')
          ? placeholder.value.split(',')[1]
          : placeholder.value;

        if (!imageData) {
          console.warn(`No image data for placeholder ${placeholder.id}`);
          continue;
        }

        let image;
        if (placeholder.value.includes('png')) {
          image = await pdfDoc.embedPng(imageData);
        } else {
          image = await pdfDoc.embedJpg(imageData);
        }

        page.drawImage(image, {
          x,
          y,
          width,
          height,
        });
      } catch (error) {
        console.error(`Error embedding image for placeholder ${placeholder.id}:`, error);
      }
    } else if (placeholder.type === 'text' || placeholder.type === 'date') {
      if (!placeholder.value.trim()) {
        console.warn(`Empty text value for placeholder ${placeholder.id}`);
        continue;
      }

      const fontSize = Math.min(Math.max(height * 0.6, 8), 24); // Min 8px, max 24px
      page.drawText(placeholder.value, {
        x,
        y: y + (height / 2) - (fontSize / 2),
        size: fontSize,
        color: rgb(0, 0, 0),
      });
    }
  }

  return new Uint8Array(await pdfDoc.save());
}

export function downloadPdf(pdfBytes: Uint8Array, filename: string) {
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
