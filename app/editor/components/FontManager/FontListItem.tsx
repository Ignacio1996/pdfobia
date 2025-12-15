'use client';

import { Trash2 } from 'lucide-react';
import { CustomFont } from '@/types/fonts';

interface FontListItemProps {
  font: CustomFont;
  onDelete: (id: string) => void;
}

export default function FontListItem({ font, onDelete }: FontListItemProps) {
  const handleDelete = () => {
    if (confirm(`Delete font "${font.name}"?`)) {
      onDelete(font.id);
    }
  };

  const uploadDate = new Date(font.uploadedAt).toLocaleDateString();

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-50">{font.name}</h3>
        <button
          onClick={handleDelete}
          className="rounded p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-red-500 transition-colors"
          title="Delete font"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{font.fileName}</p>
      <p
        className="text-sm text-zinc-700 dark:text-zinc-300"
        style={{ fontFamily: font.name }}
      >
        The quick brown fox jumps over the lazy dog
      </p>
      <p className="text-xs text-zinc-400 dark:text-zinc-500">Uploaded: {uploadDate}</p>
    </div>
  );
}
