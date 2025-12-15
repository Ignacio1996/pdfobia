import { CustomField } from './fields';

export type Tool = 'select' | 'text' | 'image' | 'pan';

export interface EditorState {
  activeTool: Tool;
  currentPage: number;
  pageScale: number;
  isLoading: boolean;
}

export type HistoryAction = 'add' | 'update' | 'delete';

export interface HistoryEntry {
  action: HistoryAction;
  fieldId: string;
  before?: CustomField;
  after?: Partial<CustomField>;
  timestamp: number;
}
