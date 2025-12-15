'use client';

import { useMemo } from 'react';
import { Document } from 'react-pdf';
import { pdfjs } from 'react-pdf';
import { usePDFStore } from '@/lib/store/usePDFStore';
import PDFPage from './PDFPage';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  pdfFile: Uint8Array | null;
}

export default function PDFViewer({ pdfFile }: PDFViewerProps) {
  const { numPages, setNumPages, pageScale, setError } = usePDFStore();

  const file = useMemo(() => (pdfFile ? { data: pdfFile } : null), [pdfFile]);

  if (!pdfFile) {
    return null;
  }

  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-zinc-200 p-8 dark:bg-zinc-800">
      <Document
        file={file}
        onLoadSuccess={(pdf) => setNumPages(pdf.numPages)}
        onLoadError={(error) => setError(error.message)}
        loading={
          <div className="flex items-center justify-center p-8">
            <div className="text-zinc-600 dark:text-zinc-400">
              Loading PDF...
            </div>
          </div>
        }
        error={
          <div className="flex items-center justify-center p-8">
            <div className="text-red-600 dark:text-red-400">
              Failed to load PDF
            </div>
          </div>
        }
      >
        <div className="flex flex-col items-center">
          {Array.from({ length: numPages }, (_, index) => (
            <PDFPage
              key={index + 1}
              pageNumber={index + 1}
              scale={pageScale}
            />
          ))}
        </div>
      </Document>
    </div>
  );
}
