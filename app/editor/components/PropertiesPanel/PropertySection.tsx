'use client';

import { ReactNode } from 'react';

interface PropertySectionProps {
  title: string;
  children: ReactNode;
}

export default function PropertySection({ title, children }: PropertySectionProps) {
  return (
    <div className="flex flex-col gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800 last:border-b-0">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h3>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}
