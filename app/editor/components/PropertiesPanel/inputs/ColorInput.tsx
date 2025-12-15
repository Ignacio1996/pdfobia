'use client';

import clsx from 'clsx';

interface ColorInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function ColorInput({
  label,
  value,
  onChange,
  disabled = false,
}: ColorInputProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={clsx(
            'h-10 w-14 cursor-pointer rounded-lg border border-zinc-200 dark:border-zinc-800',
            'bg-white dark:bg-zinc-950',
            'transition-colors',
            {
              'opacity-40 cursor-not-allowed': disabled,
            }
          )}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="#000000"
          className={clsx(
            'flex-1 rounded-lg border border-zinc-200 dark:border-zinc-800',
            'bg-white dark:bg-zinc-950',
            'px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400',
            'transition-colors font-mono',
            {
              'opacity-40 cursor-not-allowed': disabled,
            }
          )}
          maxLength={7}
        />
      </div>
    </label>
  );
}
