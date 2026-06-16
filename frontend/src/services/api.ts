import axios from 'axios';
import { OcrPage, PatientSummary, ProcessResponse } from '../types';
import { USE_MOCK } from '../config';
import { MOCK_SUMMARY, MOCK_PAGES } from './mockData';

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000';

/** Simulates upload + AI processing progress for mock mode. */
async function simulateProgress(onProgress: (pct: number) => void): Promise<void> {
  for (let pct = 0; pct <= 100; pct += 10) {
    await new Promise((r) => setTimeout(r, 80));
    onProgress(pct);
  }
  // Hold at 100% briefly to show the "Extracting clinical data…" state
  await new Promise((r) => setTimeout(r, 1200));
}

function mapSummary(data: Record<string, unknown>): PatientSummary {
  return {
    reasonForReferral: (data.reason_for_referral as string | null) ?? null,
    allergies: (data.allergies as PatientSummary['allergies']) ?? [],
    medications: (data.medications as PatientSummary['medications']) ?? [],
    medicalHistory: (data.medical_history as PatientSummary['medicalHistory']) ?? [],
    socialHistory: (data.social_history as PatientSummary['socialHistory']) ?? [],
    timeline: (data.timeline as PatientSummary['timeline']) ?? [],
    unresolvedText: (data.unresolved_text as PatientSummary['unresolvedText']) ?? [],
  };
}

function mapPages(data: Record<string, unknown>[]): OcrPage[] {
  return data.map((p) => ({
    pageNumber: p.page_number as number,
    text: p.text as string,
    confidence: p.confidence as number,
  }));
}

export async function processDocuments(
  files: File[],
  onProgress: (pct: number) => void,
): Promise<ProcessResponse> {
  if (USE_MOCK) {
    await simulateProgress(onProgress);
    return { pages: MOCK_PAGES, summary: MOCK_SUMMARY };
  }

  const form = new FormData();
  files.forEach((f) => form.append('files', f));

  const response = await axios.post(`${BASE_URL}/process-documents`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (e.total) onProgress(Math.round((e.loaded / e.total) * 100));
    },
  });

  return {
    pages: mapPages(response.data.pages),
    summary: mapSummary(response.data.summary),
  };
}
