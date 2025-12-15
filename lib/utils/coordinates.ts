import { Point } from '@/types/pdf';

/**
 * Converts PDF coordinates to screen coordinates
 * PDF coordinate system: origin at bottom-left (0,0)
 * Screen coordinate system: origin at top-left (0,0)
 *
 * @param pdfX - X coordinate in PDF space
 * @param pdfY - Y coordinate in PDF space (from bottom)
 * @param pageHeight - Height of the PDF page
 * @param scale - Current zoom scale
 * @returns Point in screen coordinates
 */
export function pdfToScreen(
  pdfX: number,
  pdfY: number,
  pageHeight: number,
  scale: number
): Point {
  return {
    x: pdfX * scale,
    y: (pageHeight - pdfY) * scale
  };
}

/**
 * Converts screen coordinates to PDF coordinates
 * Screen coordinate system: origin at top-left (0,0)
 * PDF coordinate system: origin at bottom-left (0,0)
 *
 * @param screenX - X coordinate in screen space
 * @param screenY - Y coordinate in screen space (from top)
 * @param pageHeight - Height of the PDF page
 * @param scale - Current zoom scale
 * @returns Point in PDF coordinates
 */
export function screenToPDF(
  screenX: number,
  screenY: number,
  pageHeight: number,
  scale: number
): Point {
  return {
    x: screenX / scale,
    y: pageHeight - (screenY / scale)
  };
}

/**
 * Converts PDF dimensions to screen dimensions
 * @param pdfWidth - Width in PDF space
 * @param pdfHeight - Height in PDF space
 * @param scale - Current zoom scale
 */
export function pdfDimensionsToScreen(
  pdfWidth: number,
  pdfHeight: number,
  scale: number
) {
  return {
    width: pdfWidth * scale,
    height: pdfHeight * scale
  };
}

/**
 * Converts screen dimensions to PDF dimensions
 * @param screenWidth - Width in screen space
 * @param screenHeight - Height in screen space
 * @param scale - Current zoom scale
 */
export function screenDimensionsToPDF(
  screenWidth: number,
  screenHeight: number,
  scale: number
) {
  return {
    width: screenWidth / scale,
    height: screenHeight / scale
  };
}
