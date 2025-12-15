import { PDFDocument, PDFForm } from 'pdf-lib';
import { AcroFormField } from '@/types/fields';
import { generateFieldId } from './id';

export async function extractFormFields(
  pdfDocument: PDFDocument
): Promise<AcroFormField[]> {
  const fields: AcroFormField[] = [];

  try {
    const form = pdfDocument.getForm();
    const formFields = form.getFields();

    for (const field of formFields) {
      const fieldName = field.getName();
      const fieldType = getFieldType(field);

      // Get field position and dimensions
      const widgets = (field as any).acroField.getWidgets();
      if (widgets.length === 0) continue;

      const widget = widgets[0];
      const rect = widget.getRectangle();
      if (!rect) continue;

      // Get the page number
      const pageRef = widget.P();
      const pages = pdfDocument.getPages();
      let pageNumber = 1;

      for (let i = 0; i < pages.length; i++) {
        if (pages[i].ref === pageRef) {
          pageNumber = i + 1;
          break;
        }
      }

      // PDF coordinates are bottom-left origin, we need top-left
      const page = pages[pageNumber - 1];
      const pageHeight = page.getHeight();

      const x = rect.x;
      const y = pageHeight - rect.y - rect.height; // Convert to top-left origin
      const width = rect.width;
      const height = rect.height;

      // Get field value
      let value: string | boolean = '';
      try {
        if (fieldType === 'checkbox' || fieldType === 'radio') {
          value = (field as any).isChecked?.() || false;
        } else {
          value = (field as any).getText?.() || '';
        }
      } catch (e) {
        value = '';
      }

      // Get field properties
      const isRequired = (field as any).isRequired?.() || false;
      const isReadOnly = (field as any).isReadOnly?.() || false;

      const acroFormField: AcroFormField = {
        id: generateFieldId(),
        type: fieldType,
        source: 'acroform',
        pageNumber,
        position: { x, y },
        dimensions: { width, height },
        fieldName,
        value,
        isRequired,
        isReadOnly,
      };

      fields.push(acroFormField);
    }
  } catch (error) {
    console.error('Error extracting form fields:', error);
    // Return empty array if form extraction fails
    return [];
  }

  return fields;
}

function getFieldType(field: any): AcroFormField['type'] {
  const fieldType = field.constructor.name;

  if (fieldType.includes('Text')) return 'text';
  if (fieldType.includes('CheckBox')) return 'checkbox';
  if (fieldType.includes('RadioGroup')) return 'radio';
  if (fieldType.includes('Dropdown')) return 'dropdown';
  if (fieldType.includes('OptionList')) return 'dropdown';

  return 'text'; // Default to text
}
