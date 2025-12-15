'use client';

import { useState, useRef } from 'react';
import { usePDFStore } from '@/lib/store/usePDFStore';
import { generateFieldId } from '@/lib/utils/id';
import { CustomTextField } from '@/types/fields';

interface PageOverlayProps {
  pageNumber: number;
  width: number;
  height: number;
}

export default function PageOverlay({ pageNumber, width, height }: PageOverlayProps) {
  const {
    activeTool,
    customFields,
    acroFormFields,
    selectedFieldId,
    addCustomField,
    setSelectedField,
    updateCustomField,
    updateAcroFormField,
  } = usePDFStore();

  const [isDragging, setIsDragging] = useState(false);
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    // Only create field if text or image tool is active
    if (activeTool !== 'text' && activeTool !== 'image') return;

    // Get click coordinates relative to SVG
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === 'text') {
      // Create new text field
      const newField: CustomTextField = {
        id: generateFieldId(),
        type: 'text',
        source: 'custom',
        pageNumber,
        position: { x, y },
        dimensions: { width: 200, height: 40 },
        value: '',
        fontSize: 16,
        fontFamily: 'Arial',
        color: '#000000',
        alignment: 'left',
      };
      addCustomField(newField);
      // Auto-select the new field
      setSelectedField(newField.id);
    }
  };

  const handleFieldClick = (e: React.MouseEvent<SVGRectElement>, fieldId: string) => {
    e.stopPropagation(); // Prevent creating new field

    // Only select if not dragging
    if (!isDragging) {
      setSelectedField(fieldId);
    }
  };

  const handleFieldMouseDown = (
    e: React.MouseEvent<SVGGElement>,
    fieldId: string
  ) => {
    // Only allow dragging with select tool
    if (activeTool !== 'select') return;

    e.stopPropagation();

    // Find field in either custom or acroform fields
    const field = customFields.find((f) => f.id === fieldId) ||
                  acroFormFields.find((f) => f.id === fieldId);
    if (!field) return;

    // Get mouse position relative to SVG
    const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Store offset from mouse to field origin
    dragOffset.current = {
      x: mouseX - field.position.x,
      y: mouseY - field.position.y,
    };

    setIsDragging(true);
    setDraggedFieldId(fieldId);
    setSelectedField(fieldId);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDragging || !draggedFieldId) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calculate new position
    const newX = mouseX - dragOffset.current.x;
    const newY = mouseY - dragOffset.current.y;

    // Update field position - check if it's custom or acroform
    const isCustomField = customFields.some((f) => f.id === draggedFieldId);
    const isAcroField = acroFormFields.some((f) => f.id === draggedFieldId);

    if (isCustomField) {
      updateCustomField(draggedFieldId, {
        position: { x: newX, y: newY },
      });
    } else if (isAcroField) {
      updateAcroFormField(draggedFieldId, {
        position: { x: newX, y: newY },
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDraggedFieldId(null);
  };

  // Get fields for this page - combine custom and AcroForm fields
  const pageCustomFields = customFields.filter((f) => f.pageNumber === pageNumber);
  const pageAcroFields = acroFormFields.filter((f) => f.pageNumber === pageNumber);
  const allPageFields = [...pageAcroFields, ...pageCustomFields];

  // Determine cursor and pointer events
  const isInteractive = ['text', 'image', 'select'].includes(activeTool);
  const cursorClass = {
    text: 'cursor-text',
    image: 'cursor-crosshair',
    select: 'cursor-default',
    pan: 'cursor-move',
  }[activeTool] || 'cursor-default';

  return (
    <svg
      className={`absolute left-0 top-0 ${
        isInteractive ? cursorClass : 'pointer-events-none'
      }`}
      width={width}
      height={height}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Render all fields (AcroForm and custom) */}
      {allPageFields.map((field) => {
        const isAcroForm = field.source === 'acroform';
        const isCustom = field.source === 'custom';

        // Get text properties explicitly based on field source
        let fontSize = 12;
        let fontFamily = 'Arial';
        let color = '#000000';
        let textAlignment: 'left' | 'center' | 'right' = 'left';

        if (isCustom && field.type === 'text') {
          fontSize = field.fontSize;
          fontFamily = field.fontFamily;
          color = field.color;
          textAlignment = field.alignment;
        } else if (isAcroForm && field.type === 'text') {
          // For AcroForm fields, use custom properties if set, otherwise defaults
          fontSize = field.fontSize ?? 12;
          fontFamily = field.fontFamily ?? 'Arial';
          color = field.color ?? '#000000';
          textAlignment = field.alignment ?? 'left';
        }

        // Calculate text anchor based on alignment
        const textAnchor =
          textAlignment === 'center' ? 'middle' : textAlignment === 'right' ? 'end' : 'start';

        // Calculate x position for text based on alignment
        const textX =
          textAlignment === 'center'
            ? field.position.x + field.dimensions.width / 2
            : textAlignment === 'right'
            ? field.position.x + field.dimensions.width - 5
            : field.position.x + 5;

        // Field colors: green for AcroForm, blue for custom
        const fillColor = isAcroForm ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)';
        const strokeColor = selectedFieldId === field.id
          ? isAcroForm
            ? '#22c55e' // green-500
            : '#3b82f6' // blue-500
          : '#9ca3af'; // gray-400

        // Get field value as string
        const displayValue = typeof field.value === 'boolean'
          ? (field.value ? '☑' : '☐')
          : String(field.value || '');

        return (
          <g
            key={field.id}
            onClick={(e) => handleFieldClick(e, field.id)}
            onMouseDown={(e) => handleFieldMouseDown(e, field.id)}
            className={activeTool === 'select' ? 'cursor-move' : 'cursor-pointer'}
          >
            {/* Field border/background */}
            <rect
              x={field.position.x}
              y={field.position.y}
              width={field.dimensions.width}
              height={field.dimensions.height}
              fill={fillColor}
              stroke={strokeColor}
              strokeWidth={2}
              strokeDasharray={selectedFieldId === field.id ? 'none' : '4 4'}
            />

            {/* Render text for text fields */}
            {field.type === 'text' && displayValue && (
              <text
                key={`${field.id}-text-${fontSize}-${fontFamily}-${color}-${textAlignment}`}
                x={textX}
                y={field.position.y + field.dimensions.height / 2}
                fontSize={fontSize}
                fontFamily={fontFamily}
                fill={color}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="pointer-events-none select-none"
              >
                {displayValue}
              </text>
            )}

            {/* Render checkbox state */}
            {field.type === 'checkbox' && (
              <text
                x={field.position.x + field.dimensions.width / 2}
                y={field.position.y + field.dimensions.height / 2}
                fontSize={Math.min(field.dimensions.width, field.dimensions.height) * 0.8}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none select-none"
              >
                {displayValue}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
