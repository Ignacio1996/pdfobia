'use client';

import { useMemo } from 'react';
import clsx from 'clsx';
import { usePDFStore } from '@/lib/store/usePDFStore';
import FieldInfoHeader from './PropertiesPanel/FieldInfoHeader';
import CustomTextFieldEditor from './PropertiesPanel/editors/CustomTextFieldEditor';
import AcroFormFieldEditor from './PropertiesPanel/editors/AcroFormFieldEditor';

export default function PropertiesPanel() {
  const { selectedFieldId, customFields, acroFormFields } = usePDFStore();

  const selectedField = useMemo(() => {
    if (!selectedFieldId) return null;

    // Check custom fields first
    const customField = customFields.find((f) => f.id === selectedFieldId);
    if (customField) return customField;

    // Check AcroForm fields
    const acroField = acroFormFields.find((f) => f.id === selectedFieldId);
    if (acroField) return acroField;

    return null;
  }, [selectedFieldId, customFields, acroFormFields]);

  return (
    <aside
      className={clsx(
        'fixed right-0 top-16 h-[calc(100vh-4rem)] w-80',
        'border-l border-zinc-200 dark:border-zinc-800',
        'bg-white dark:bg-zinc-950',
        'overflow-y-auto overflow-x-hidden',
        'transition-transform duration-300 ease-in-out',
        selectedField ? 'translate-x-0' : 'translate-x-full'
      )}
    >
      {selectedField && (
        <div className="flex flex-col gap-6 p-4">
          <FieldInfoHeader field={selectedField} />

          {selectedField.source === 'custom' && selectedField.type === 'text' && (
            <CustomTextFieldEditor field={selectedField} />
          )}

          {selectedField.source === 'acroform' && (
            <AcroFormFieldEditor field={selectedField} />
          )}
        </div>
      )}
    </aside>
  );
}
