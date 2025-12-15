import { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import { usePDFStore } from '@/lib/store/usePDFStore';
import { extractFormFields } from '@/lib/utils/extractFormFields';

export function usePDFDocument() {
  const { setPDFDocument, setAcroFormFields, setLoading, setError } = usePDFStore();
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState<Error | null>(null);

  const loadPDF = useCallback(
    async (arrayBuffer: ArrayBuffer, fileName: string) => {
      setLocalLoading(true);
      setLoading(true);
      setLocalError(null);
      setError(null);

      try {
        // Load the PDF with pdf-lib
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pdfBytes = new Uint8Array(arrayBuffer);

        // Extract existing form fields
        const formFields = await extractFormFields(pdfDoc);

        // Store in Zustand
        setPDFDocument(pdfDoc, pdfBytes, fileName);
        setAcroFormFields(formFields);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to load PDF');
        setLocalError(error);
        setError(error.message);
        throw error;
      } finally {
        setLocalLoading(false);
        setLoading(false);
      }
    },
    [setPDFDocument, setAcroFormFields, setLoading, setError]
  );

  return {
    loadPDF,
    isLoading: localLoading,
    error: localError,
  };
}
