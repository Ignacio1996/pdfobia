'use client';

import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface ToolButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  tooltip?: string;
}

export default function ToolButton({
  icon: Icon,
  onClick,
  active = false,
  disabled = false,
  tooltip,
}: ToolButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={tooltip}
      className={clsx(
        'flex h-12 w-12 items-center justify-center rounded-lg transition-colors',
        {
          'bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400':
            active,
          'hover:bg-zinc-100 dark:hover:bg-zinc-800': !active && !disabled,
          'opacity-40 cursor-not-allowed': disabled,
          'text-zinc-700 dark:text-zinc-300': !active && !disabled,
        }
      )}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
