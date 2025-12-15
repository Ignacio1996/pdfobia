import { Point, Dimensions } from './pdf';

export type FieldType = 'text' | 'image' | 'checkbox' | 'radio' | 'dropdown' | 'signature';
export type FieldSource = 'acroform' | 'custom';

export interface BaseField {
  id: string;
  type: FieldType;
  source: FieldSource;
  pageNumber: number;
  position: Point;
  dimensions: Dimensions;
}

export interface AcroFormField extends BaseField {
  source: 'acroform';
  fieldName: string;
  value: string | boolean;
  isRequired: boolean;
  isReadOnly: boolean;
  // Optional styling properties for text fields
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  alignment?: 'left' | 'center' | 'right';
}

export interface CustomTextField extends BaseField {
  source: 'custom';
  type: 'text';
  value: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  alignment: 'left' | 'center' | 'right';
}

export interface CustomImageField extends BaseField {
  source: 'custom';
  type: 'image';
  imageData: string | null; // base64 or blob URL
  rotation: number;
  placeholder: boolean;
}

export type CustomField = CustomTextField | CustomImageField;
export type Field = AcroFormField | CustomField;
