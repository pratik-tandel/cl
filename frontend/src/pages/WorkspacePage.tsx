import { useStore } from '../store';
import SummaryPanel from '../components/SummaryPanel';
import PdfViewer from '../components/PdfViewer';

export default function WorkspacePage() {
  const { reset, files } = useStore();

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-gray-900">Clinician Lens</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 hidden sm:block">
            {files.length} document{files.length !== 1 ? 's' : ''} processed
          </span>
          <button
            onClick={reset}
            className="text-xs text-gray-600 hover:text-gray-900 border border-gray-200 rounded-md px-3 py-1.5 hover:bg-gray-50 transition-colors"
          >
            New Session
          </button>
        </div>
      </header>

      {/* Split screen — 40 / 60 */}
      <div className="flex-1 flex overflow-hidden">
        {/* Summary — 40% */}
        <div className="w-[40%] border-r border-gray-200 bg-white overflow-hidden flex flex-col">
          <SummaryPanel />
        </div>

        {/* PDF Viewer — 60% */}
        <div className="w-[60%] flex flex-col overflow-hidden">
          <PdfViewer />
        </div>
      </div>
    </div>
  );
}
