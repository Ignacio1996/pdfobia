import { RecentFile } from '@/types/recentFiles';
import { generateFieldId } from './id';

const RECENT_FILES_KEY = 'pdfobia_recent_files';
const MAX_RECENT_FILES = 5;

export function getRecentFiles(): RecentFile[] {
  try {
    const stored = localStorage.getItem(RECENT_FILES_KEY);
    if (stored) {
      const files: RecentFile[] = JSON.parse(stored);
      return files.sort((a, b) => b.uploadedAt - a.uploadedAt);
    }
  } catch (error) {
    console.error('Failed to load recent files from storage', error);
  }
  return [];
}

export async function addRecentFile(file: File): Promise<void> {
  try {
    // Read file as base64
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binaryString = '';
    const chunkSize = 8192;

    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
      binaryString += String.fromCharCode(...chunk);
    }

    const data = btoa(binaryString);

    const recentFile: RecentFile = {
      id: generateFieldId(),
      fileName: file.name,
      fileSize: file.size,
      uploadedAt: Date.now(),
      data,
    };

    // Get existing recent files
    const recentFiles = getRecentFiles();

    // Check if file with same name already exists and remove it
    const filteredFiles = recentFiles.filter((f) => f.fileName !== file.name);

    // Add new file to the beginning
    const updatedFiles = [recentFile, ...filteredFiles].slice(0, MAX_RECENT_FILES);

    // Save to localStorage
    localStorage.setItem(RECENT_FILES_KEY, JSON.stringify(updatedFiles));
  } catch (error) {
    console.error('Failed to save recent file', error);
  }
}

export function deleteRecentFile(id: string): void {
  try {
    const recentFiles = getRecentFiles();
    const updatedFiles = recentFiles.filter((f) => f.id !== id);
    localStorage.setItem(RECENT_FILES_KEY, JSON.stringify(updatedFiles));
  } catch (error) {
    console.error('Failed to delete recent file', error);
  }
}

export function clearRecentFiles(): void {
  try {
    localStorage.removeItem(RECENT_FILES_KEY);
  } catch (error) {
    console.error('Failed to clear recent files', error);
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}
