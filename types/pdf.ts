import { PDFDocument } from 'pdf-lib';

export interface PDFDocumentState {
  pdfDocument: PDFDocument | null;
  pdfBytes: Uint8Array | null;
  numPages: number;
  fileName: string;
}

export interface PageDimensions {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Dimensions {
  width: number;
  height: number;
}
