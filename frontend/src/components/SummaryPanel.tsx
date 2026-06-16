import { useStore } from '../store';
import { SummaryItem } from '../types';
import { copyToClipboard, downloadMarkdown, exportToPdf } from '../utils/export';

interface SectionProps {
  title: string;
  items: SummaryItem[];
  dotColor: string;
}

function Item({ item }: { item: SummaryItem }) {
  const setCurrentPage = useStore((s) => s.setCurrentPage);

  return (
    <div
      onClick={() => item.page && setCurrentPage(item.page)}
      className={`flex items-start gap-2 px-2 py-1.5 rounded text-sm text-gray-700 ${
        item.page ? 'cursor-pointer hover:bg-gray-50' : ''
      }`}
    >
      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gray-300 shrink-0" />
      <span className="flex-1 leading-snug">{item.text}</span>
      {item.page && <span className="text-xs text-blue-400 shrink-0 mt-0.5">p.{item.page}</span>}
    </div>
  );
}

function Section({ title, items, dotColor }: SectionProps) {
  if (items.length === 0) return null;
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-1.5">
        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">{title}</h3>
        <span className="text-xs text-gray-300 ml-auto">{items.length}</span>
      </div>
      <div className="space-y-0.5">
        {items.map((item, i) => (
          <Item key={i} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function SummaryPanel() {
  const summary = useStore((s) => s.summary);

  if (!summary) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Panel header */}
      <div className="px-5 py-3 border-b border-gray-100 shrink-0 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Clinical Summary</h2>
        <div className="flex gap-2">
          <button
            onClick={() => copyToClipboard(summary)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 border border-gray-200 rounded px-2.5 py-1 hover:bg-gray-50 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Copy
          </button>
          <button
            onClick={() => downloadMarkdown(summary)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 border border-gray-200 rounded px-2.5 py-1 hover:bg-gray-50 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            .md
          </button>
          <button
            onClick={() => exportToPdf(summary)}
            className="flex items-center gap-1 text-xs text-white bg-blue-600 hover:bg-blue-700 rounded px-2.5 py-1 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            PDF
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Reason for referral — highlighted */}
        {summary.reasonForReferral && (
          <div className="mb-5 p-3 bg-blue-50 border border-blue-100 rounded-lg">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 mb-1">Reason for Referral</p>
            <p className="text-sm text-gray-800 leading-snug">{summary.reasonForReferral}</p>
          </div>
        )}

        <Section title="Medications" items={summary.medications} dotColor="bg-purple-400" />
        <Section title="Allergies" items={summary.allergies} dotColor="bg-red-400" />
        <Section title="Medical History" items={summary.medicalHistory} dotColor="bg-blue-400" />
        <Section title="Social History" items={summary.socialHistory} dotColor="bg-green-400" />
        <Section title="Timeline" items={summary.timeline} dotColor="bg-amber-400" />
        <Section title="Unresolved" items={summary.unresolvedText} dotColor="bg-gray-400" />
      </div>
    </div>
  );
}
