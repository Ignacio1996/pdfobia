import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { saveAs } from 'file-saver';
import { CustomField, AcroFormField } from '@/types/fields';

export async function exportPDF(
  pdfDocument: PDFDocument,
  customFields: CustomField[],
  acroFormFields: AcroFormField[],
  fileName: string
): Promise<void> {
  try {
    // Embed standard fonts first
    const helveticaFont = await pdfDocument.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDocument.embedFont(StandardFonts.HelveticaBold);
    const timesRomanFont = await pdfDocument.embedFont(StandardFonts.TimesRoman);
    const courierFont = await pdfDocument.embedFont(StandardFonts.Courier);

    // Get font map
    const fontMap: Record<string, any> = {
      'Arial': helveticaFont,
      'Helvetica': helveticaFont,
      'Times New Roman': timesRomanFont,
      'Courier': courierFont,
    };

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
    for (const field of acroFieldsWithCustomStyling) {
      try {
        form.removeField(form.getField(field.fieldName));
      } catch (e) {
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
        const font = fontMap[fontFamily] || helveticaFont;

        // Parse hex color to RGB
        const hexColor = color.replace('#', '');
        const r = parseInt(hexColor.substring(0, 2), 16) / 255;
        const g = parseInt(hexColor.substring(2, 4), 16) / 255;
        const b = parseInt(hexColor.substring(4, 6), 16) / 255;

        // Calculate text position (SVG uses top-left, PDF uses bottom-left)
        const pdfY = pageHeight - field.position.y - field.dimensions.height / 2 - fontSize / 3;

        let pdfX = field.position.x + 5; // Default left alignment with padding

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
      }
    }

    // Draw custom text fields on PDF
    for (const field of customFields) {
      if (field.type === 'text' && field.value) {
        const pages = pdfDocument.getPages();
        const page = pages[field.pageNumber - 1]; // pageNumber is 1-indexed

        if (!page) continue;

        const pageHeight = page.getHeight();
        const font = fontMap[field.fontFamily] || helveticaFont;

        // Parse hex color to RGB
        const hexColor = field.color.replace('#', '');
        const r = parseInt(hexColor.substring(0, 2), 16) / 255;
        const g = parseInt(hexColor.substring(2, 4), 16) / 255;
        const b = parseInt(hexColor.substring(4, 6), 16) / 255;

        // Calculate text position
        // SVG uses top-left origin, PDF uses bottom-left origin
        const pdfY = pageHeight - field.position.y - field.dimensions.height / 2 - field.fontSize / 3;

        let pdfX = field.position.x + 5; // Default left alignment with padding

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
