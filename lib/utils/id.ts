import { nanoid } from 'nanoid';

export function generateFieldId(): string {
  return nanoid(12);
}
