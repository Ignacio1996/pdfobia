import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { saveAs } from 'file-saver';
import fontkit from '@pdf-lib/fontkit';
import { CustomField, AcroFormField } from '@/types/fields';
import { CustomFont } from '@/types/fonts';

export async function exportPDF(
  originalPdfDocument: PDFDocument,
  customFields: CustomField[],
  acroFormFields: AcroFormField[],
  customFonts: CustomFont[],
  fileName: string
): Promise<void> {
  try {
    // Create a fresh copy of the PDF document for export
    // This ensures each export starts with a clean state
    const originalBytes = await originalPdfDocument.save();
    const pdfDocument = await PDFDocument.load(originalBytes);

    // Register fontkit for custom font embedding
    pdfDocument.registerFontkit(fontkit);

    // Embed standard fonts first
    const helveticaFont = await pdfDocument.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDocument.embedFont(StandardFonts.HelveticaBold);
    const timesRomanFont = await pdfDocument.embedFont(StandardFonts.TimesRoman);
    const courierFont = await pdfDocument.embedFont(StandardFonts.Courier);

    // Get font map (standard fonts)
    const fontMap: Record<string, any> = {
      'Arial': helveticaFont,
      'Helvetica': helveticaFont,
      'Times New Roman': timesRomanFont,
      'Courier': courierFont,
    };

    // Embed custom fonts only if they're actually being used in fields
    const usedFonts = new Set<string>();

    // Collect all fonts being used
    for (const field of customFields) {
      if (field.type === 'text') {
        usedFonts.add(field.fontFamily);
      }
    }
    for (const field of acroFormFields) {
      if (field.type === 'text' && field.fontFamily) {
        usedFonts.add(field.fontFamily);
      }
    }

    // Only embed custom fonts that are actually being used
    for (const font of customFonts) {
      if (!usedFonts.has(font.name)) {
        continue; // Skip fonts that aren't being used
      }

      try {
        // Validate base64 data
        if (!font.data || font.data.length === 0) {
          throw new Error('Font data is empty');
        }

        // Convert base64 to Uint8Array
        const binaryString = atob(font.data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        // Validate bytes
        if (bytes.length === 0) {
          throw new Error('Decoded font data is empty');
        }

        // Embed in PDF
        const embeddedFont = await pdfDocument.embedFont(bytes);
        fontMap[font.name] = embeddedFont;
        console.log(`Successfully embedded custom font: ${font.name}`);
      } catch (error) {
        console.error(`Failed to embed custom font: ${font.name}`, error);
        // If custom font fails, fall back to Arial
        fontMap[font.name] = helveticaFont;
      }
    }

    // Separate AcroForm fields: those with custom styling vs those without
    const acroFieldsWithCustomStyling: AcroFormField[] = [];
    const acroFieldsWithoutCustomStyling: AcroFormField[] = [];

    for (const field of acroFormFields) {
      const hasCustomStyling =
        field.fontSize !== undefined ||
        field.fontFamily !== undefined ||
        field.color !== undefined ||
        field.alignment !== undefined;

      if (hasCustomStyling) {
        acroFieldsWithCustomStyling.push(field);
      } else {
        acroFieldsWithoutCustomStyling.push(field);
      }
    }

    // Update AcroForm field values ONLY for fields without custom styling
    const form = pdfDocument.getForm();
    for (const field of acroFieldsWithoutCustomStyling) {
      try {
        const formField = form.getField(field.fieldName);

        if (field.type === 'text' && typeof field.value === 'string') {
          (formField as any).setText?.(field.value);
        } else if (field.type === 'checkbox' && typeof field.value === 'boolean') {
          if (field.value) {
            (formField as any).check?.();
          } else {
            (formField as any).uncheck?.();
          }
        }
      } catch (e) {
        console.warn(`Could not update field: ${field.fieldName}`, e);
      }
    }

    // Remove form fields that have custom styling - we'll draw them manually
    const formFieldNames = form.getFields().map(f => f.getName());
    for (const field of acroFieldsWithCustomStyling) {
      try {
        if (formFieldNames.includes(field.fieldName)) {
          const formField = form.getField(field.fieldName);
          form.removeField(formField);
        }
      } catch (e) {
        // Field might not exist or already removed - this is fine, we'll draw it anyway
        console.warn(`Could not remove field: ${field.fieldName}`, e);
      }
    }

    // Draw AcroForm fields with custom styling as text
    for (const field of acroFieldsWithCustomStyling) {
      if (field.type === 'text' && typeof field.value === 'string' && field.value) {
        const pages = pdfDocument.getPages();
        const page = pages[field.pageNumber - 1];
        if (!page) continue;

        const pageHeight = page.getHeight();
        const fontSize = field.fontSize ?? 12;
        const fontFamily = field.fontFamily ?? 'Arial';
        const color = field.color ?? '#000000';
        const alignment = field.alignment ?? 'left';
        let font = fontMap[fontFamily] || helveticaFont;

        // Parse hex color to RGB
        const hexColor = color.replace('#', '');
        const r = parseInt(hexColor.substring(0, 2), 16) / 255;
        const g = parseInt(hexColor.substring(2, 4), 16) / 255;
        const b = parseInt(hexColor.substring(4, 6), 16) / 255;

        // Calculate text position (SVG uses top-left, PDF uses bottom-left)
        const pdfY = pageHeight - field.position.y - field.dimensions.height / 2 - fontSize / 3;

        let pdfX = field.position.x + 5; // Default left alignment with padding

        try {
          // Calculate x position based on alignment
          if (alignment === 'center') {
            const textWidth = font.widthOfTextAtSize(field.value, fontSize);
            pdfX = field.position.x + (field.dimensions.width - textWidth) / 2;
          } else if (alignment === 'right') {
            const textWidth = font.widthOfTextAtSize(field.value, fontSize);
            pdfX = field.position.x + field.dimensions.width - textWidth - 5;
          }

          page.drawText(field.value, {
            x: pdfX,
            y: pdfY,
            size: fontSize,
            font: font,
            color: rgb(r, g, b),
          });
        } catch (error) {
          console.error(`Failed to draw text with font ${fontFamily}, falling back to Helvetica`, error);
          // Fall back to Helvetica if custom font fails
          font = helveticaFont;

          // Recalculate position with fallback font
          if (alignment === 'center') {
            const textWidth = font.widthOfTextAtSize(field.value, fontSize);
            pdfX = field.position.x + (field.dimensions.width - textWidth) / 2;
          } else if (alignment === 'right') {
            const textWidth = font.widthOfTextAtSize(field.value, fontSize);
            pdfX = field.position.x + field.dimensions.width - textWidth - 5;
          }

          page.drawText(field.value, {
            x: pdfX,
            y: pdfY,
            size: fontSize,
            font: font,
            color: rgb(r, g, b),
          });
        }
      }
    }

    // Draw custom text fields on PDF
    for (const field of customFields) {
      if (field.type === 'text' && field.value) {
        const pages = pdfDocument.getPages();
        const page = pages[field.pageNumber - 1]; // pageNumber is 1-indexed

        if (!page) continue;

        const pageHeight = page.getHeight();
        let font = fontMap[field.fontFamily] || helveticaFont;

        // Parse hex color to RGB
        const hexColor = field.color.replace('#', '');
        const r = parseInt(hexColor.substring(0, 2), 16) / 255;
        const g = parseInt(hexColor.substring(2, 4), 16) / 255;
        const b = parseInt(hexColor.substring(4, 6), 16) / 255;

        // Calculate text position
        // SVG uses top-left origin, PDF uses bottom-left origin
        const pdfY = pageHeight - field.position.y - field.dimensions.height / 2 - field.fontSize / 3;

        let pdfX = field.position.x + 5; // Default left alignment with padding

        try {
          // Calculate x position based on alignment
          if (field.alignment === 'center') {
            const textWidth = font.widthOfTextAtSize(field.value, field.fontSize);
            pdfX = field.position.x + (field.dimensions.width - textWidth) / 2;
          } else if (field.alignment === 'right') {
            const textWidth = font.widthOfTextAtSize(field.value, field.fontSize);
            pdfX = field.position.x + field.dimensions.width - textWidth - 5;
          }

          page.drawText(field.value, {
            x: pdfX,
            y: pdfY,
            size: field.fontSize,
            font: font,
            color: rgb(r, g, b),
          });
        } catch (error) {
          console.error(`Failed to draw text with font ${field.fontFamily}, falling back to Helvetica`, error);
          // Fall back to Helvetica if custom font fails
          font = helveticaFont;

          // Recalculate position with fallback font
          if (field.alignment === 'center') {
            const textWidth = font.widthOfTextAtSize(field.value, field.fontSize);
            pdfX = field.position.x + (field.dimensions.width - textWidth) / 2;
          } else if (field.alignment === 'right') {
            const textWidth = font.widthOfTextAtSize(field.value, field.fontSize);
            pdfX = field.position.x + field.dimensions.width - textWidth - 5;
          }

          page.drawText(field.value, {
            x: pdfX,
            y: pdfY,
            size: field.fontSize,
            font: font,
            color: rgb(r, g, b),
          });
        }
      }
    }

    const pdfBytes = await pdfDocument.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    saveAs(blob, fileName);
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Failed to export PDF'
    );
  }
}
