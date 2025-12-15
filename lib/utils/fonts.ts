import { CustomFont } from '@/types/fonts';

export async function readFontFile(file: File): Promise<{ name: string; data: string }> {
  // Read file as ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();

  // Convert to base64 for storage (process in chunks to avoid call stack overflow)
  const bytes = new Uint8Array(arrayBuffer);
  let binaryString = '';
  const chunkSize = 8192; // Process 8KB at a time

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binaryString += String.fromCharCode(...chunk);
  }

  const data = btoa(binaryString);

  // Extract font name from file name (remove .ttf extension)
  const name = file.name.replace(/\.ttf$/i, '');

  return { name, data };
}

export function loadFontInBrowser(font: CustomFont): void {
  try {
    const fontFace = new FontFace(font.name, `url(data:font/ttf;base64,${font.data})`);
    fontFace
      .load()
      .then((loadedFace) => {
        document.fonts.add(loadedFace);
      })
      .catch((error) => {
        console.error(`Failed to load font: ${font.name}`, error);
      });
  } catch (error) {
    console.error(`Error creating FontFace for: ${font.name}`, error);
  }
}

export function getFontFamilyOptions(customFonts: CustomFont[]): { value: string; label: string }[] {
  const standardFonts = [
    { value: 'Arial', label: 'Arial' },
    { value: 'Helvetica', label: 'Helvetica' },
    { value: 'Times New Roman', label: 'Times New Roman' },
    { value: 'Courier', label: 'Courier' },
  ];

  const customFontOptions = customFonts.map((font) => ({
    value: font.name,
    label: `${font.name} (Custom)`,
  }));

  return [...standardFonts, ...customFontOptions];
}
