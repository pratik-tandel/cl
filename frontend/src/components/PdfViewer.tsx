import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { useStore } from '../store';

export default function PdfViewer() {
  const { files, currentFile, setCurrentFile, currentPage, numPages, zoom, pages, setCurrentPage, setNumPages, setZoom } =
    useStore();

  const [pageInput, setPageInput] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchStatus, setSearchStatus] = useState<'idle' | 'found' | 'notfound'>('idle');

  const containerRef = useRef<HTMLDivElement>(null);

  // Determine available PDF files for the file selector
  const pdfFiles = useMemo(() => files.filter((f) => f.type === 'application/pdf'), [files]);

  // Stable object URL for images (non-PDF)
  const imageUrl = useMemo(() => {
    if (!currentFile || currentFile.type === 'application/pdf') return null;
    return URL.createObjectURL(currentFile);
  }, [currentFile]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const onDocumentLoad = useCallback(
    ({ numPages: n }: { numPages: number }) => {
      setNumPages(n);
      setCurrentPage(1);
    },
    [setNumPages, setCurrentPage],
  );

  const goTo = (page: number) => setCurrentPage(Math.max(1, Math.min(numPages, page)));

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(pageInput, 10);
    if (!isNaN(n)) goTo(n);
    setPageInput('');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = searchInput.trim().toLowerCase();
    if (!term) return;
    const match = pages.find((p) => p.text.toLowerCase().includes(term));
    if (match) {
      setCurrentPage(match.pageNumber);
      setSearchStatus('found');
    } else {
      setSearchStatus('notfound');
    }
    setTimeout(() => setSearchStatus('idle'), 2000);
    setSearchInput('');
  };

  const zoomIn = () => setZoom(Math.min(3, Math.round((zoom + 0.25) * 100) / 100));
  const zoomOut = () => setZoom(Math.max(0.5, Math.round((zoom - 0.25) * 100) / 100));
  const resetZoom = () => setZoom(1);

  if (!currentFile) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-sm text-gray-400">No document to display</p>
      </div>
    );
  }

  const isPdf = currentFile.type === 'application/pdf';

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-3 py-2 flex items-center gap-2 shrink-0 flex-wrap">
        {/* File selector (shown only when multiple PDFs uploaded) */}
        {pdfFiles.length > 1 && (
          <>
            <select
              value={currentFile.name}
              onChange={(e) => {
                const f = files.find((x) => x.name === e.target.value);
                if (f) setCurrentFile(f);
              }}
              className="text-xs border border-gray-200 rounded px-2 py-1 max-w-[140px] truncate focus:outline-none focus:border-blue-400"
            >
              {pdfFiles.map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
            <div className="w-px h-4 bg-gray-200" />
          </>
        )}

        {/* Page navigation */}
        {isPdf && (
          <>
            <div className="flex items-center gap-1">
              <button
                onClick={() => goTo(currentPage - 1)}
                disabled={currentPage <= 1}
                className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 transition-colors"
                aria-label="Previous page"
              >
                <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <form onSubmit={handlePageSubmit} className="flex items-center gap-1">
                <input
                  value={pageInput !== '' ? pageInput : String(currentPage)}
                  onChange={(e) => setPageInput(e.target.value)}
                  onFocus={() => setPageInput(String(currentPage))}
                  onBlur={() => setPageInput('')}
                  className="w-9 text-center text-xs border border-gray-200 rounded py-1 focus:outline-none focus:border-blue-400"
                  aria-label="Page number"
                />
              </form>
              <span className="text-xs text-gray-400">/ {numPages}</span>
              <button
                onClick={() => goTo(currentPage + 1)}
                disabled={currentPage >= numPages}
                className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 transition-colors"
                aria-label="Next page"
              >
                <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="w-px h-4 bg-gray-200" />
          </>
        )}

        {/* Zoom */}
        <div className="flex items-center gap-1">
          <button onClick={zoomOut} className="p-1.5 rounded hover:bg-gray-100 transition-colors" aria-label="Zoom out">
            <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <button
            onClick={resetZoom}
            className="text-xs text-gray-600 hover:bg-gray-100 px-2 py-1 rounded min-w-[40px] text-center transition-colors"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={zoomIn} className="p-1.5 rounded hover:bg-gray-100 transition-colors" aria-label="Zoom in">
            <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        <div className="w-px h-4 bg-gray-200" />

        {/* Search */}
        <form onSubmit={handleSearch} className="flex items-center gap-1 flex-1 min-w-0 max-w-xs">
          <div className="relative flex-1">
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search in document…"
              className={`w-full text-xs border rounded py-1 pl-2 pr-6 focus:outline-none transition-colors ${
                searchStatus === 'found'
                  ? 'border-green-400 bg-green-50'
                  : searchStatus === 'notfound'
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 focus:border-blue-400'
              }`}
            />
            <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2" aria-label="Search">
              <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
          {searchStatus === 'notfound' && <span className="text-xs text-red-400 shrink-0">Not found</span>}
        </form>

        {/* File name */}
        <span className="text-xs text-gray-300 ml-auto truncate max-w-[120px] hidden sm:block">{currentFile.name}</span>
      </div>

      {/* Document display */}
      <div ref={containerRef} className="flex-1 overflow-auto flex justify-center py-4 bg-gray-100">
        {isPdf ? (
          <Document
            file={currentFile}
            onLoadSuccess={onDocumentLoad}
            loading={
              <div className="flex items-center justify-center h-40">
                <svg className="animate-spin w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            }
            error={
              <div className="text-sm text-red-500 text-center mt-8">Failed to load PDF.</div>
            }
          >
            <Page
              pageNumber={currentPage}
              scale={zoom}
              renderTextLayer
              renderAnnotationLayer
              className="shadow-lg"
            />
          </Document>
        ) : (
          imageUrl && (
            <img
              src={imageUrl}
              alt={currentFile.name}
              className="shadow-lg max-w-full"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
            />
          )
        )}
      </div>
    </div>
  );
}
