'use client';

import { AcroFormField } from '@/types/fields';
import { usePDFStore } from '@/lib/store/usePDFStore';
import PropertySection from '../PropertySection';
import TextInput from '../inputs/TextInput';
import NumberInput from '../inputs/NumberInput';
import ColorInput from '../inputs/ColorInput';
import SelectInput from '../inputs/SelectInput';
import CheckboxInput from '../inputs/CheckboxInput';

interface AcroFormFieldEditorProps {
  field: AcroFormField;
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

export default function AcroFormFieldEditor({ field }: AcroFormFieldEditorProps) {
  const { updateAcroFormField, acroFormFields } = usePDFStore();

  const isCheckboxOrRadio = field.type === 'checkbox' || field.type === 'radio';
  const isTextField = field.type === 'text';
  const fieldValue = typeof field.value === 'boolean' ? field.value : String(field.value);

  // Default values for styling
  const fontSize = field.fontSize || 12;
  const fontFamily = field.fontFamily || 'Arial';
  const color = field.color || '#000000';
  const alignment = field.alignment || 'left';

  // Helper to get current field from store
  const getCurrentField = () => {
    return acroFormFields.find(f => f.id === field.id) || field;
  };

  return (
    <>
      <PropertySection title="Position & Size">
        <div className="grid grid-cols-2 gap-3">
          <NumberInput
            label="X Position"
            value={field.position.x}
            onChange={(x) => {
              const current = getCurrentField();
              updateAcroFormField(field.id, {
                position: { ...current.position, x },
              });
            }}
            unit="px"
          />
          <NumberInput
            label="Y Position"
            value={field.position.y}
            onChange={(y) => {
              const current = getCurrentField();
              updateAcroFormField(field.id, {
                position: { ...current.position, y },
              });
            }}
            unit="px"
          />
          <NumberInput
            label="Width"
            value={field.dimensions.width}
            onChange={(width) => {
              const current = getCurrentField();
              updateAcroFormField(field.id, {
                dimensions: { ...current.dimensions, width },
              });
            }}
            min={10}
            unit="px"
          />
          <NumberInput
            label="Height"
            value={field.dimensions.height}
            onChange={(height) => {
              const current = getCurrentField();
              updateAcroFormField(field.id, {
                dimensions: { ...current.dimensions, height },
              });
            }}
            min={10}
            unit="px"
          />
        </div>
      </PropertySection>

      <PropertySection title="Field Properties">
        <TextInput
          label="Field Name"
          value={field.fieldName}
          onChange={(fieldName) => updateAcroFormField(field.id, { fieldName })}
          placeholder="Field name..."
        />
        {isCheckboxOrRadio ? (
          <CheckboxInput
            label="Value"
            checked={Boolean(field.value)}
            onChange={(value) => updateAcroFormField(field.id, { value })}
          />
        ) : (
          <TextInput
            label="Value"
            value={fieldValue}
            onChange={(value) => updateAcroFormField(field.id, { value })}
            multiline={isTextField}
            placeholder="Enter value..."
          />
        )}
        <CheckboxInput label="Required" checked={field.isRequired} disabled />
        <CheckboxInput label="Read Only" checked={field.isReadOnly} disabled />
      </PropertySection>

      {isTextField && (
        <PropertySection title="Text Properties">
          <NumberInput
            label="Font Size"
            value={fontSize}
            onChange={(fontSize) => updateAcroFormField(field.id, { fontSize })}
            min={8}
            max={72}
            unit="px"
          />
          <SelectInput
            label="Font Family"
            value={fontFamily}
            onChange={(fontFamily) => updateAcroFormField(field.id, { fontFamily })}
            options={FONT_FAMILY_OPTIONS}
          />
          <ColorInput
            label="Color"
            value={color}
            onChange={(color) => updateAcroFormField(field.id, { color })}
          />
          <SelectInput
            label="Alignment"
            value={alignment}
            onChange={(alignment) =>
              updateAcroFormField(field.id, { alignment: alignment as 'left' | 'center' | 'right' })
            }
            options={ALIGNMENT_OPTIONS}
          />
        </PropertySection>
      )}
    </>
  );
}
