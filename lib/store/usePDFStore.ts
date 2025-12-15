import { create } from 'zustand';
import { PDFDocument } from 'pdf-lib';
import { AcroFormField, CustomField } from '@/types/fields';
import { Tool, HistoryEntry } from '@/types/editor';
import { CustomFont } from '@/types/fonts';
import { loadFontInBrowser } from '@/lib/utils/fonts';

interface PDFStore {
  // PDF Document State
  pdfDocument: PDFDocument | null;
  pdfBytes: Uint8Array | null;
  numPages: number;
  fileName: string;

  // Page State
  currentPage: number;
  pageScale: number;

  // Fields State
  acroFormFields: AcroFormField[];
  customFields: CustomField[];
  selectedFieldId: string | null;

  // Fonts State
  customFonts: CustomFont[];

  // UI State
  activeTool: Tool;
  isLoading: boolean;
  error: string | null;

  // History for Undo/Redo
  history: HistoryEntry[];
  historyIndex: number;

  // Actions - PDF Document
  setPDFDocument: (pdfDocument: PDFDocument, pdfBytes: Uint8Array, fileName: string) => void;
  setNumPages: (numPages: number) => void;
  clearPDF: () => void;

  // Actions - Page
  setCurrentPage: (page: number) => void;
  setPageScale: (scale: number) => void;

  // Actions - Fields
  setAcroFormFields: (fields: AcroFormField[]) => void;
  updateAcroFormField: (id: string, updates: Partial<AcroFormField>) => void;

  addCustomField: (field: CustomField) => void;
  updateCustomField: (id: string, updates: Partial<CustomField>) => void;
  deleteCustomField: (id: string) => void;

  setSelectedField: (id: string | null) => void;

  // Actions - Fonts
  addCustomFont: (font: CustomFont) => void;
  deleteCustomFont: (id: string) => void;
  loadCustomFontsFromStorage: () => void;

  // Actions - UI
  setActiveTool: (tool: Tool) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;

  // Actions - History
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const usePDFStore = create<PDFStore>((set, get) => ({
  // Initial State - PDF Document
  pdfDocument: null,
  pdfBytes: null,
  numPages: 0,
  fileName: '',

  // Initial State - Page
  currentPage: 1,
  pageScale: 1.0,

  // Initial State - Fields
  acroFormFields: [],
  customFields: [],
  selectedFieldId: null,

  // Initial State - Fonts
  customFonts: [],

  // Initial State - UI
  activeTool: 'select',
  isLoading: false,
  error: null,

  // Initial State - History
  history: [],
  historyIndex: -1,

  // PDF Document Actions
  setPDFDocument: (pdfDocument, pdfBytes, fileName) =>
    set({
      pdfDocument,
      pdfBytes,
      fileName,
      error: null
    }),

  setNumPages: (numPages) => set({ numPages }),

  clearPDF: () =>
    set({
      pdfDocument: null,
      pdfBytes: null,
      numPages: 0,
      fileName: '',
      acroFormFields: [],
      customFields: [],
      selectedFieldId: null,
      history: [],
      historyIndex: -1,
      currentPage: 1,
      error: null
    }),

  // Page Actions
  setCurrentPage: (page) => set({ currentPage: page }),

  setPageScale: (scale) => set({ pageScale: scale }),

  // Field Actions - AcroForm
  setAcroFormFields: (fields) => set({ acroFormFields: fields }),

  updateAcroFormField: (id, updates) =>
    set((state) => ({
      acroFormFields: state.acroFormFields.map(field =>
        field.id === id ? { ...field, ...updates } : field
      )
    })),

  // Field Actions - Custom Fields
  addCustomField: (field) =>
    set((state) => {
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        action: 'add',
        fieldId: field.id,
        after: field,
        timestamp: Date.now()
      });

      return {
        customFields: [...state.customFields, field],
        history: newHistory,
        historyIndex: newHistory.length - 1,
        selectedFieldId: field.id
      };
    }),

  updateCustomField: (id, updates) =>
    set((state) => {
      const field = state.customFields.find(f => f.id === id);
      if (!field) return state;

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        action: 'update',
        fieldId: id,
        before: field,
        after: updates,
        timestamp: Date.now()
      });

      return {
        customFields: state.customFields.map(f =>
          f.id === id ? { ...f, ...updates } : f
        ),
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  deleteCustomField: (id) =>
    set((state) => {
      const field = state.customFields.find(f => f.id === id);
      if (!field) return state;

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        action: 'delete',
        fieldId: id,
        before: field,
        timestamp: Date.now()
      });

      return {
        customFields: state.customFields.filter(f => f.id !== id),
        history: newHistory,
        historyIndex: newHistory.length - 1,
        selectedFieldId: state.selectedFieldId === id ? null : state.selectedFieldId
      };
    }),

  setSelectedField: (id) => set({ selectedFieldId: id }),

  // Font Actions
  addCustomFont: (font) => {
    set((state) => {
      const newFonts = [...state.customFonts, font];
      // Save to localStorage
      try {
        localStorage.setItem('pdfobia_custom_fonts', JSON.stringify(newFonts));
      } catch (error) {
        console.error('Failed to save font to localStorage', error);
      }
      return { customFonts: newFonts };
    });
    // Load font in browser
    loadFontInBrowser(font);
  },

  deleteCustomFont: (id) => {
    set((state) => {
      const newFonts = state.customFonts.filter((f) => f.id !== id);
      // Update localStorage
      try {
        localStorage.setItem('pdfobia_custom_fonts', JSON.stringify(newFonts));
      } catch (error) {
        console.error('Failed to update localStorage', error);
      }
      return { customFonts: newFonts };
    });
  },

  loadCustomFontsFromStorage: () => {
    try {
      const stored = localStorage.getItem('pdfobia_custom_fonts');
      if (stored) {
        const fonts: CustomFont[] = JSON.parse(stored);
        set({ customFonts: fonts });
        // Load each font in browser
        fonts.forEach(loadFontInBrowser);
      }
    } catch (error) {
      console.error('Failed to load custom fonts from storage', error);
    }
  },

  // UI Actions
  setActiveTool: (tool) => set({ activeTool: tool }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  // History Actions
  undo: () => {
    const state = get();
    if (!state.canUndo()) return;

    const entry = state.history[state.historyIndex];

    if (entry.action === 'add' && entry.after) {
      set({
        customFields: state.customFields.filter(f => f.id !== entry.fieldId),
        historyIndex: state.historyIndex - 1
      });
    } else if (entry.action === 'update' && entry.before) {
      set({
        customFields: state.customFields.map(f =>
          f.id === entry.fieldId ? entry.before as CustomField : f
        ),
        historyIndex: state.historyIndex - 1
      });
    } else if (entry.action === 'delete' && entry.before) {
      set({
        customFields: [...state.customFields, entry.before],
        historyIndex: state.historyIndex - 1
      });
    }
  },

  redo: () => {
    const state = get();
    if (!state.canRedo()) return;

    const entry = state.history[state.historyIndex + 1];

    if (entry.action === 'add' && entry.after) {
      set({
        customFields: [...state.customFields, entry.after as CustomField],
        historyIndex: state.historyIndex + 1
      });
    } else if (entry.action === 'update' && entry.after) {
      set({
        customFields: state.customFields.map(f =>
          f.id === entry.fieldId ? { ...f, ...entry.after } : f
        ),
        historyIndex: state.historyIndex + 1
      });
    } else if (entry.action === 'delete') {
      set({
        customFields: state.customFields.filter(f => f.id !== entry.fieldId),
        historyIndex: state.historyIndex + 1
      });
    }
  },

  canUndo: () => {
    const state = get();
    return state.historyIndex >= 0;
  },

  canRedo: () => {
    const state = get();
    return state.historyIndex < state.history.length - 1;
  },
}));
