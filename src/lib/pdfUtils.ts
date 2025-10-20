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
  const pdfData = originalPdfBase64.includes(',') ? originalPdfBase64.split(',')[1] : originalPdfBase64;
  const pdfBytes = Uint8Array.from(atob(pdfData), c => c.charCodeAt(0));
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();

  for (const placeholder of placeholders) {
    if (!placeholder.is_filled || !placeholder.value) continue;

    const page = pages[placeholder.page_number - 1];
    if (!page) continue;

    const { width: pdfPageWidth, height: pdfPageHeight } = page.getSize();

    const scaleX = pdfPageWidth / pageWidth;
    const scaleY = pdfPageHeight / pageHeight;

    const x = placeholder.x * scaleX;
    const y = pdfPageHeight - (placeholder.y * scaleY) - (placeholder.height * scaleY);
    const width = placeholder.width * scaleX;
    const height = placeholder.height * scaleY;

    if (placeholder.type === 'signature' || placeholder.type === 'initials') {
      try {
        const imageData = placeholder.value.includes(',')
          ? placeholder.value.split(',')[1]
          : placeholder.value;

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
        console.error('Error embedding image:', error);
      }
    } else if (placeholder.type === 'text' || placeholder.type === 'date') {
      const fontSize = Math.min(height * 0.6, 12);
      page.drawText(placeholder.value, {
        x,
        y: y + (height / 2) - (fontSize / 2),
        size: fontSize,
        color: rgb(0, 0, 0),
      });
    }
  }

  return await pdfDoc.save();
}

export function downloadPdf(pdfBytes: Uint8Array, filename: string) {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
