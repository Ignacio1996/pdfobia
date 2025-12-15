'use client';

import { Page } from 'react-pdf';

interface PageCanvasProps {
  pageNumber: number;
  scale: number;
  onLoadSuccess?: (page: any) => void;
}

export default function PageCanvas({ pageNumber, scale, onLoadSuccess }: PageCanvasProps) {
  return (
    <Page
      pageNumber={pageNumber}
      scale={scale}
      onLoadSuccess={onLoadSuccess}
      className="shadow-lg"
      renderTextLayer={false}
      renderAnnotationLayer={false}
    />
  );
}
