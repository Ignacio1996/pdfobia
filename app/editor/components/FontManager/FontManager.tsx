'use client';

import { useState, useRef } from 'react';
import { X, Upload } from 'lucide-react';
import { usePDFStore } from '@/lib/store/usePDFStore';
import { readFontFile } from '@/lib/utils/fonts';
import { generateFieldId } from '@/lib/utils/id';
import FontListItem from './FontListItem';

interface FontManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FontManager({ isOpen, onClose }: FontManagerProps) {
  const { customFonts, addCustomFont, deleteCustomFont } = usePDFStore();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.ttf')) {
      setError('Only TTF font files are supported');
      return;
    }

    // Check if font name already exists
    const fileName = file.name.replace(/\.ttf$/i, '');
    if (customFonts.some((f) => f.name === fileName)) {
      setError(`Font "${fileName}" already exists`);
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const { name, data } = await readFontFile(file);

      const newFont = {
        id: generateFieldId(),
        name,
        fileName: file.name,
        data,
        format: 'ttf' as const,
        uploadedAt: Date.now(),
      };

      addCustomFont(newFont);

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload font');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[80vh] bg-white dark:bg-zinc-950 rounded-lg shadow-xl border border-zinc-200 dark:border-zinc-800 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Font Manager
          </h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-4">
            Custom Fonts
          </h3>

          {/* Font List */}
          {customFonts.length > 0 ? (
            <div className="flex flex-col gap-3 mb-6">
              {customFonts.map((font) => (
                <FontListItem key={font.id} font={font} onDelete={deleteCustomFont} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              No custom fonts uploaded yet
            </p>
          )}

          {/* Upload Section */}
          <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg p-6">
            <div className="flex flex-col items-center gap-3">
              <Upload className="text-zinc-400 dark:text-zinc-500" size={32} />
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Drop TTF file here or click to browse
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".ttf"
                onChange={handleFileInputChange}
                className="hidden"
                disabled={isUploading}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-900 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {isUploading ? 'Uploading...' : 'Choose File'}
              </button>
              {error && (
                <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-zinc-200 dark:border-zinc-800">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-50 rounded-lg text-sm font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
