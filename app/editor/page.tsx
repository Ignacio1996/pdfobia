'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePDFStore } from '@/lib/store/usePDFStore';
import { usePDFDocument } from '@/lib/hooks/usePDFDocument';
import PDFUploader from './components/PDFUploader';
import Toolbar from './components/Toolbar';
import PropertiesPanel from './components/PropertiesPanel';

const PDFViewer = dynamic(() => import('./components/PDFViewer/PDFViewer'), {
  ssr: false,
});

export default function EditorPage() {
  const { pdfBytes, fileName, error, loadCustomFontsFromStorage } = usePDFStore();
  const { loadPDF, isLoading } = usePDFDocument();

  // Load custom fonts from localStorage on mount
  useEffect(() => {
    loadCustomFontsFromStorage();
  }, [loadCustomFontsFromStorage]);

  return (
    <div className="flex h-full w-full flex-col">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            PDFobia Editor
          </h1>
          {fileName && (
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {fileName}
            </span>
          )}
        </div>
        {error && (
          <div className="text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden">
        {!pdfBytes ? (
          <PDFUploader onPDFLoad={loadPDF} isLoading={isLoading} />
        ) : (
          <>
            <Toolbar />
            <PDFViewer pdfFile={pdfBytes} />
            <PropertiesPanel />
          </>
        )}
      </main>
    </div>
  );
}
