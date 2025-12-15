export interface CustomFont {
  id: string;
  name: string;
  fileName: string;
  data: string; // Base64-encoded font data
  format: 'ttf';
  uploadedAt: number;
}
