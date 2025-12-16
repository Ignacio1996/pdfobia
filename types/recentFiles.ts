export interface RecentFile {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: number;
  data: string; // Base64-encoded PDF data
}
