import { create } from 'zustand';
import { OcrPage, PatientSummary } from '../types';

interface AppState {
  // Navigation
  view: 'upload' | 'workspace';

  // Upload
  files: File[];
  uploadProgress: number;
  isProcessing: boolean;
  error: string | null;

  // Results
  summary: PatientSummary | null;
  pages: OcrPage[];

  // PDF viewer
  currentFile: File | null;
  currentPage: number;
  numPages: number;
  zoom: number;

  // Actions
  setFiles: (files: File[]) => void;
  setCurrentFile: (file: File) => void;
  setUploadProgress: (pct: number) => void;
  setIsProcessing: (v: boolean) => void;
  setError: (e: string | null) => void;
  setResults: (summary: PatientSummary, pages: OcrPage[]) => void;
  setCurrentPage: (page: number) => void;
  setNumPages: (n: number) => void;
  setZoom: (z: number) => void;
  reset: () => void;
}

const initialState = {
  view: 'upload' as const,
  files: [],
  uploadProgress: 0,
  isProcessing: false,
  error: null,
  summary: null,
  pages: [],
  currentFile: null,
  currentPage: 1,
  numPages: 0,
  zoom: 1.0,
};

export const useStore = create<AppState>((set) => ({
  ...initialState,

  setFiles: (files) => set({ files, currentFile: files[0] ?? null }),
  setCurrentFile: (file) => set({ currentFile: file, currentPage: 1 }),
  setUploadProgress: (uploadProgress) => set({ uploadProgress }),
  setIsProcessing: (isProcessing) => set({ isProcessing }),
  setError: (error) => set({ error }),
  setResults: (summary, pages) => set({ summary, pages, view: 'workspace' }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setNumPages: (numPages) => set({ numPages }),
  setZoom: (zoom) => set({ zoom }),
  reset: () => set(initialState),
}));
