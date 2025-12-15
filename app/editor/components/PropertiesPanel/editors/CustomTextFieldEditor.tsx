'use client';

import { Trash2 } from 'lucide-react';
import { CustomTextField } from '@/types/fields';
import { usePDFStore } from '@/lib/store/usePDFStore';
import PropertySection from '../PropertySection';
import TextInput from '../inputs/TextInput';
import NumberInput from '../inputs/NumberInput';
import ColorInput from '../inputs/ColorInput';
import SelectInput from '../inputs/SelectInput';

interface CustomTextFieldEditorProps {
  field: CustomTextField;
}

const FONT_FAMILY_OPTIONS = [
  { value: 'Arial', label: 'Arial' },
  { value: 'Helvetica', label: 'Helvetica' },
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Courier', label: 'Courier' },
];

const ALIGNMENT_OPTIONS = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];

export default function CustomTextFieldEditor({ field }: CustomTextFieldEditorProps) {
  const { updateCustomField, deleteCustomField } = usePDFStore();

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this field?')) {
      deleteCustomField(field.id);
    }
  };

  return (
    <>
      <PropertySection title="Position & Size">
        <div className="grid grid-cols-2 gap-3">
          <NumberInput
            label="X Position"
            value={field.position.x}
            onChange={(x) =>
              updateCustomField(field.id, {
                position: { ...field.position, x },
              })
            }
            unit="px"
          />
          <NumberInput
            label="Y Position"
            value={field.position.y}
            onChange={(y) =>
              updateCustomField(field.id, {
                position: { ...field.position, y },
              })
            }
            unit="px"
          />
          <NumberInput
            label="Width"
            value={field.dimensions.width}
            onChange={(width) =>
              updateCustomField(field.id, {
                dimensions: { ...field.dimensions, width },
              })
            }
            min={10}
            unit="px"
          />
          <NumberInput
            label="Height"
            value={field.dimensions.height}
            onChange={(height) =>
              updateCustomField(field.id, {
                dimensions: { ...field.dimensions, height },
              })
            }
            min={10}
            unit="px"
          />
        </div>
      </PropertySection>

      <PropertySection title="Text Properties">
        <TextInput
          label="Value"
          value={field.value}
          onChange={(value) => updateCustomField(field.id, { value })}
          multiline
          placeholder="Enter text..."
        />
        <NumberInput
          label="Font Size"
          value={field.fontSize}
          onChange={(fontSize) => updateCustomField(field.id, { fontSize })}
          min={8}
          max={72}
          unit="px"
        />
        <SelectInput
          label="Font Family"
          value={field.fontFamily}
          onChange={(fontFamily) => updateCustomField(field.id, { fontFamily })}
          options={FONT_FAMILY_OPTIONS}
        />
        <ColorInput
          label="Color"
          value={field.color}
          onChange={(color) => updateCustomField(field.id, { color })}
        />
        <SelectInput
          label="Alignment"
          value={field.alignment}
          onChange={(alignment) =>
            updateCustomField(field.id, { alignment: alignment as 'left' | 'center' | 'right' })
          }
          options={ALIGNMENT_OPTIONS}
        />
      </PropertySection>

      <PropertySection title="Actions">
        <button
          onClick={handleDelete}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 bg-red-600 dark:bg-red-500 text-white font-medium text-sm hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Delete Field
        </button>
      </PropertySection>
    </>
  );
}
