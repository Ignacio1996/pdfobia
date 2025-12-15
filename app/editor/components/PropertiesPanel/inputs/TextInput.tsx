'use client';

import clsx from 'clsx';

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  multiline?: boolean;
}

export default function TextInput({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
  multiline = false,
}: TextInputProps) {
  const baseClasses = clsx(
    'w-full rounded-lg border border-zinc-200 dark:border-zinc-800',
    'bg-white dark:bg-zinc-950',
    'px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400',
    'transition-colors',
    {
      'opacity-40 cursor-not-allowed': disabled,
    }
  );

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={clsx(baseClasses, 'min-h-20 resize-y')}
          rows={3}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={baseClasses}
        />
      )}
    </label>
  );
}
