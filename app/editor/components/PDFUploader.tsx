'use client';

import { useCallback, useState, useEffect } from 'react';
import { Upload, FileText, X, Clock } from 'lucide-react';
import clsx from 'clsx';
import { RecentFile } from '@/types/recentFiles';
import { getRecentFiles, addRecentFile, deleteRecentFile, formatFileSize, formatDate } from '@/lib/utils/recentFiles';

interface PDFUploaderProps {
  onPDFLoad: (arrayBuffer: ArrayBuffer, fileName: string) => Promise<void>;
  isLoading: boolean;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default function PDFUploader({ onPDFLoad, isLoading }: PDFUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([]);

  useEffect(() => {
    setRecentFiles(getRecentFiles());
  }, []);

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

      // Save to recent files
      await addRecentFile(file);
      setRecentFiles(getRecentFiles());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF');
    }
  }, [onPDFLoad]);

  const handleRecentFileClick = useCallback(async (recentFile: RecentFile) => {
    setError(null);

    try {
      // Convert base64 to ArrayBuffer
      const binaryString = atob(recentFile.data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      await onPDFLoad(bytes.buffer, recentFile.fileName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF');
    }
  }, [onPDFLoad]);

  const handleDeleteRecentFile = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteRecentFile(id);
    setRecentFiles(getRecentFiles());
  }, []);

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
      <div className="w-full max-w-2xl">
        {/* Upload Area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={clsx(
            'flex h-80 w-full flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors',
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

        {/* Recent Files */}
        {recentFiles.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
              <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Recent Files
              </h4>
            </div>

            <div className="space-y-2">
              {recentFiles.map((file) => (
                <button
                  key={file.id}
                  onClick={() => handleRecentFileClick(file)}
                  disabled={isLoading}
                  className={clsx(
                    'flex w-full items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 text-left transition-colors',
                    'hover:bg-zinc-50 dark:hover:bg-zinc-800',
                    isLoading && 'pointer-events-none opacity-50'
                  )}
                >
                  <FileText className="h-5 w-5 flex-shrink-0 text-zinc-500 dark:text-zinc-400" />

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 truncate">
                      {file.fileName}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatFileSize(file.fileSize)} • {formatDate(file.uploadedAt)}
                    </p>
                  </div>

                  <button
                    onClick={(e) => handleDeleteRecentFile(e, file.id)}
                    className="flex-shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 hover:text-red-500 transition-colors"
                    title="Remove from recent"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
