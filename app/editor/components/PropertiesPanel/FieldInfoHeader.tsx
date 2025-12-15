'use client';

import { Field } from '@/types/fields';

interface FieldInfoHeaderProps {
  field: Field;
}

export default function FieldInfoHeader({ field }: FieldInfoHeaderProps) {
  const getFieldTypeName = () => {
    switch (field.type) {
      case 'text':
        return 'Text Field';
      case 'image':
        return 'Image Field';
      case 'checkbox':
        return 'Checkbox';
      case 'radio':
        return 'Radio Button';
      case 'dropdown':
        return 'Dropdown';
      case 'signature':
        return 'Signature';
      default:
        return 'Unknown Field';
    }
  };

  const getSourceName = () => {
    return field.source === 'acroform' ? 'AcroForm' : 'Custom';
  };

  return (
    <div className="flex flex-col gap-2 pb-4 border-b border-zinc-200 dark:border-zinc-800">
      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
        {getFieldTypeName()}
      </h2>
      <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="font-medium">Source:</span>
          <span
            className={
              field.source === 'custom'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-zinc-600 dark:text-zinc-400'
            }
          >
            {getSourceName()}
          </span>
        </div>
        {field.source === 'acroform' && 'fieldName' in field && (
          <div className="flex items-center gap-2">
            <span className="font-medium">Field Name:</span>
            <span className="font-mono">{field.fieldName}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="font-medium">ID:</span>
          <span className="font-mono truncate" title={field.id}>
            {field.id.slice(0, 12)}...
          </span>
        </div>
      </div>
    </div>
  );
}
