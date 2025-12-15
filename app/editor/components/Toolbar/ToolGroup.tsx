'use client';

import { ReactNode } from 'react';

interface ToolGroupProps {
  children: ReactNode;
}

export default function ToolGroup({ children }: ToolGroupProps) {
  return (
    <div className="flex w-full flex-col gap-1 border-b border-zinc-200 pb-3 last:border-b-0 dark:border-zinc-800">
      {children}
    </div>
  );
}
