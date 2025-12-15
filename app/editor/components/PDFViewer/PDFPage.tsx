'use client';

import { useState } from 'react';
import PageCanvas from './PageCanvas';
import PageOverlay from './PageOverlay';

interface PDFPageProps {
  pageNumber: number;
  scale: number;
}

export default function PDFPage({ pageNumber, scale }: PDFPageProps) {
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number } | null>(
    null
  );

  const handlePageLoad = (page: any) => {
    const viewport = page.getViewport({ scale });
    setPageDimensions({
      width: viewport.width,
      height: viewport.height,
    });
  };

  return (
    <div className="relative mb-6 inline-block">
      <PageCanvas
        pageNumber={pageNumber}
        scale={scale}
        onLoadSuccess={handlePageLoad}
      />
      {pageDimensions && (
        <PageOverlay
          pageNumber={pageNumber}
          width={pageDimensions.width}
          height={pageDimensions.height}
        />
      )}
    </div>
  );
}
