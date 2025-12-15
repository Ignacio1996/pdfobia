'use client';

import clsx from 'clsx';

interface CheckboxInputProps {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}

export default function CheckboxInput({
  label,
  checked,
  onChange,
  disabled = false,
}: CheckboxInputProps) {
  return (
    <label
      className={clsx(
        'flex items-center gap-2 cursor-pointer',
        disabled && 'opacity-40 cursor-not-allowed'
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        className={clsx(
          'h-4 w-4 rounded border-zinc-300 dark:border-zinc-700',
          'text-blue-600 dark:text-blue-500',
          'focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400',
          'transition-colors',
          {
            'cursor-not-allowed': disabled,
          }
        )}
      />
      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </span>
    </label>
  );
}
