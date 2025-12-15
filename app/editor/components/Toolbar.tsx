'use client';

import { useState } from 'react';
import {
  MousePointer2,
  Type,
  Image,
  Hand,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Undo2,
  Redo2,
  Download,
  FileType,
} from 'lucide-react';
import { usePDFStore } from '@/lib/store/usePDFStore';
import { exportPDF } from '@/lib/utils/export';
import ToolButton from './Toolbar/ToolButton';
import ToolGroup from './Toolbar/ToolGroup';
import FontManager from './FontManager/FontManager';

export default function Toolbar() {
  const [isFontManagerOpen, setIsFontManagerOpen] = useState(false);

  const {
    activeTool,
    setActiveTool,
    pageScale,
    setPageScale,
    undo,
    redo,
    canUndo,
    canRedo,
    pdfDocument,
    fileName,
    customFields,
    acroFormFields,
    customFonts,
    setError,
  } = usePDFStore();

  const handleExport = async () => {
    if (!pdfDocument) return;
    try {
      await exportPDF(pdfDocument, customFields, acroFormFields, customFonts, fileName || 'edited.pdf');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Export failed');
    }
  };

  return (
    <aside className="flex w-16 flex-col items-center gap-1 border-r border-zinc-200 bg-white px-2 py-4 dark:border-zinc-800 dark:bg-zinc-950">
      {/* Editing Tools */}
      <ToolGroup>
        <ToolButton
          icon={MousePointer2}
          onClick={() => setActiveTool('select')}
          active={activeTool === 'select'}
          tooltip="Select"
        />
        <ToolButton
          icon={Type}
          onClick={() => setActiveTool('text')}
          active={activeTool === 'text'}
          tooltip="Text"
        />
        <ToolButton
          icon={Image}
          onClick={() => setActiveTool('image')}
          active={activeTool === 'image'}
          tooltip="Image"
        />
        <ToolButton
          icon={Hand}
          onClick={() => setActiveTool('pan')}
          active={activeTool === 'pan'}
          tooltip="Pan"
        />
      </ToolGroup>

      {/* Fonts */}
      <ToolGroup>
        <ToolButton
          icon={FileType}
          onClick={() => setIsFontManagerOpen(true)}
          tooltip="Fonts"
        />
      </ToolGroup>

      {/* Zoom Controls */}
      <ToolGroup>
        <ToolButton
          icon={ZoomIn}
          onClick={() => setPageScale(Math.min(pageScale + 0.25, 3.0))}
          disabled={pageScale >= 3.0}
          tooltip="Zoom In"
        />
        <ToolButton
          icon={ZoomOut}
          onClick={() => setPageScale(Math.max(pageScale - 0.25, 0.5))}
          disabled={pageScale <= 0.5}
          tooltip="Zoom Out"
        />
        <ToolButton
          icon={Maximize2}
          onClick={() => setPageScale(1.0)}
          tooltip="Reset Zoom"
        />
      </ToolGroup>

      {/* History Controls */}
      <ToolGroup>
        <ToolButton
          icon={Undo2}
          onClick={undo}
          disabled={!canUndo()}
          tooltip="Undo"
        />
        <ToolButton
          icon={Redo2}
          onClick={redo}
          disabled={!canRedo()}
          tooltip="Redo"
        />
      </ToolGroup>

      {/* Export */}
      <ToolGroup>
        <ToolButton icon={Download} onClick={handleExport} tooltip="Download PDF" />
      </ToolGroup>

      {/* Font Manager Modal */}
      <FontManager isOpen={isFontManagerOpen} onClose={() => setIsFontManagerOpen(false)} />
    </aside>
  );
}
