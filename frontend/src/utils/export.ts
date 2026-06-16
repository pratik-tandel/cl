import jsPDF from 'jspdf';
import { PatientSummary } from '../types';

export function buildMarkdown(summary: PatientSummary): string {
  const lines: string[] = ['# Clinical Summary', ''];

  if (summary.reasonForReferral) {
    lines.push('## Reason for Referral', '', summary.reasonForReferral, '');
  }

  const sections: [string, PatientSummary['allergies']][] = [
    ['Medications', summary.medications],
    ['Allergies', summary.allergies],
    ['Medical History', summary.medicalHistory],
    ['Social History', summary.socialHistory],
    ['Timeline', summary.timeline],
    ['Unresolved', summary.unresolvedText],
  ];

  for (const [title, items] of sections) {
    if (items.length === 0) continue;
    lines.push(`## ${title}`, '');
    for (const item of items) {
      const pageRef = item.page ? ` _(p.${item.page})_` : '';
      lines.push(`- ${item.text}${pageRef}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function copyToClipboard(summary: PatientSummary): void {
  navigator.clipboard.writeText(buildMarkdown(summary));
}

export function exportToPdf(summary: PatientSummary): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const PAGE_W = doc.internal.pageSize.getWidth();
  const PAGE_H = doc.internal.pageSize.getHeight();
  const MARGIN = 20;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const LINE_H = 5.5; // mm per line at 10pt
  const FOOTER_H = 12;

  let y = MARGIN;

  const checkBreak = (needed: number) => {
    if (y + needed > PAGE_H - FOOTER_H - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  // ── Title ──────────────────────────────────────────────────────────────────
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 24, 39); // gray-900
  doc.text('Clinical Summary', MARGIN, y);
  y += 8;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128); // gray-500
  const dateStr = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.text(`Generated ${dateStr}  ·  Clinician Lens`, MARGIN, y);
  doc.setTextColor(0);
  y += 6;

  doc.setDrawColor(229, 231, 235); // gray-200
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8;

  // ── Reason for Referral ────────────────────────────────────────────────────
  if (summary.reasonForReferral) {
    const wrapped = doc.splitTextToSize(summary.reasonForReferral, CONTENT_W - 6);
    const boxH = wrapped.length * LINE_H + 10;

    checkBreak(boxH + 4);

    // Light blue box
    doc.setFillColor(239, 246, 255); // blue-50
    doc.setDrawColor(191, 219, 254); // blue-200
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 2, 2, 'FD');

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 99, 235); // blue-600
    doc.text('REASON FOR REFERRAL', MARGIN + 4, y + 5);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(31, 41, 55); // gray-800
    doc.text(wrapped, MARGIN + 4, y + 10);

    y += boxH + 8;
  }

  // ── Sections ───────────────────────────────────────────────────────────────
  const sections: [string, PatientSummary['allergies']][] = [
    ['MEDICATIONS', summary.medications],
    ['ALLERGIES', summary.allergies],
    ['MEDICAL HISTORY', summary.medicalHistory],
    ['SOCIAL HISTORY', summary.socialHistory],
    ['TIMELINE', summary.timeline],
    ['UNRESOLVED', summary.unresolvedText],
  ];

  for (const [title, items] of sections) {
    if (items.length === 0) continue;

    checkBreak(14);

    // Section heading
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(107, 114, 128); // gray-500
    doc.text(title, MARGIN, y);
    y += 1;

    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, y + 1, PAGE_W - MARGIN, y + 1);
    y += 5;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(31, 41, 55);

    for (const item of items) {
      const pageRef = item.page ? `  p.${item.page}` : '';
      const bullet = `•  ${item.text}`;
      const wrapped = doc.splitTextToSize(bullet, CONTENT_W - 8);

      checkBreak(wrapped.length * LINE_H + 2);

      doc.text(wrapped, MARGIN + 3, y);

      if (item.page) {
        doc.setFontSize(8);
        doc.setTextColor(96, 165, 250); // blue-400
        doc.text(pageRef.trim(), PAGE_W - MARGIN, y, { align: 'right' });
        doc.setFontSize(10);
        doc.setTextColor(31, 41, 55);
      }

      y += wrapped.length * LINE_H + 1;
    }

    y += 6;
  }

  // ── Footers ────────────────────────────────────────────────────────────────
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, PAGE_H - FOOTER_H, PAGE_W - MARGIN, PAGE_H - FOOTER_H);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(156, 163, 175); // gray-400
    doc.text('Clinician Lens — AI-assisted summary. Not a substitute for clinical judgement.', MARGIN, PAGE_H - 7);
    doc.text(`${i} / ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 7, { align: 'right' });
  }

  doc.save('clinical-summary.pdf');
}

export function downloadMarkdown(summary: PatientSummary): void {
  const md = buildMarkdown(summary);
  const blob = new Blob([md], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clinical-summary.md';
  a.click();
  URL.revokeObjectURL(url);
}
