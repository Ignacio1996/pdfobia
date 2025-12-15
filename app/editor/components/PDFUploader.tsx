'use client';

import { useCallback, useState } from 'react';
import { Upload } from 'lucide-react';
import clsx from 'clsx';

interface PDFUploaderProps {
  onPDFLoad: (arrayBuffer: ArrayBuffer, fileName: string) => Promise<void>;
  isLoading: boolean;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function PDFUploader({ onPDFLoad, isLoading }: PDFUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    if (file.type !== 'application/pdf') {
      return 'Please upload a PDF file';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size must be less than 50MB';
    }
    return null;
  };

  const handleFile = useCallback(async (file: File) => {
    setError(null);

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      await onPDFLoad(arrayBuffer, file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF');
    }
  }, [onPDFLoad]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={clsx(
          'flex h-full max-h-96 w-full max-w-2xl flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors',
          isDragging
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
            : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900',
          isLoading && 'pointer-events-none opacity-50'
        )}
      >
        <Upload className="mb-4 h-12 w-12 text-zinc-400 dark:text-zinc-600" />

        <h3 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {isLoading ? 'Loading PDF...' : 'Upload PDF'}
        </h3>

        <p className="mb-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Drag and drop a PDF file here, or click to browse
        </p>

        <label className="cursor-pointer">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileInput}
            disabled={isLoading}
            className="hidden"
          />
          <div className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
            Choose File
          </div>
        </label>

        <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
          Maximum file size: 50MB
        </p>

        {error && (
          <div className="mt-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-600 dark:bg-red-950/20 dark:text-red-400">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
