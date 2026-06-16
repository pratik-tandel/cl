export interface SummaryItem {
  text: string;
  page?: number | null;
}

export interface PatientSummary {
  reasonForReferral: string | null;
  allergies: SummaryItem[];
  medications: SummaryItem[];
  medicalHistory: SummaryItem[];
  socialHistory: SummaryItem[];
  timeline: SummaryItem[];
  unresolvedText: SummaryItem[];
}

export interface OcrPage {
  pageNumber: number;
  text: string;
  confidence: number;
}

export interface ProcessResponse {
  pages: OcrPage[];
  summary: PatientSummary;
}
