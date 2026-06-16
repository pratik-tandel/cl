import { useCallback, useRef, useState } from 'react';
import { useStore } from '../store';
import { processDocuments } from '../services/api';

const ACCEPTED_TYPES = new Set(['application/pdf', 'image/png', 'image/jpeg', 'image/tiff', 'image/tif']);
const ACCEPTED_EXTENSIONS = '.pdf,.png,.jpg,.jpeg,.tif,.tiff';

const FILE_ICON: Record<string, string> = {
  'application/pdf': '📄',
  'image/png': '🖼',
  'image/jpeg': '🖼',
  'image/tiff': '🖼',
  'image/tif': '🖼',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadPage() {
  const { files, setFiles, isProcessing, setIsProcessing, error, setError, uploadProgress, setUploadProgress, setResults } = useStore();
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const valid = Array.from(incoming).filter((f) => ACCEPTED_TYPES.has(f.type));
      if (valid.length === 0) {
        setError('No supported files found. Upload PDF, PNG, JPEG, or TIFF.');
        return;
      }
      const merged = [...files];
      for (const f of valid) {
        if (!merged.some((e) => e.name === f.name && e.size === f.size)) merged.push(f);
      }
      setFiles(merged);
      setError(null);
    },
    [files, setFiles, setError],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  const removeFile = (index: number) => setFiles(files.filter((_, i) => i !== index));

  const handleProcess = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setError(null);
    setUploadProgress(0);
    try {
      const result = await processDocuments(files, setUploadProgress);
      setResults(result.summary, result.pages);
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { detail?: string } }; message?: string })?.response?.data?.detail ??
        (e as { message?: string })?.message ??
        'Failed to process documents.';
      setError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900 leading-tight">Clinician Lens</h1>
            <p className="text-xs text-gray-400">AI-powered patient document review</p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-start justify-center px-6 py-12">
        <div className="w-full max-w-3xl space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Upload Patient Documents</h2>
            <p className="mt-1 text-sm text-gray-500">
              Upload referral letters, lab reports, and specialist notes. Supported: PDF, PNG, JPEG, TIFF.
            </p>
          </div>

          {/* Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ACCEPTED_EXTENSIONS}
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
            <svg
              className={`mx-auto w-10 h-10 mb-3 ${isDragOver ? 'text-blue-500' : 'text-gray-300'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className={`text-sm font-medium ${isDragOver ? 'text-blue-600' : 'text-gray-600'}`}>
              {isDragOver ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="mt-1 text-xs text-gray-400">or click to browse</p>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
              {files.map((file, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <span className="text-lg leading-none">{FILE_ICON[file.type] ?? '📎'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
                    <p className="text-xs text-gray-400">{formatBytes(file.size)}</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                    disabled={isProcessing}
                    className="text-gray-300 hover:text-red-400 transition-colors disabled:opacity-30"
                    aria-label="Remove file"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Progress */}
          {isProcessing && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-500">
                <span>{uploadProgress < 100 ? 'Uploading documents…' : 'Extracting clinical data…'}</span>
                <span>{uploadProgress < 100 ? `${uploadProgress}%` : ''}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    uploadProgress < 100 ? 'bg-blue-500' : 'bg-blue-600 animate-pulse'
                  }`}
                  style={{ width: `${uploadProgress < 100 ? uploadProgress : 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleProcess}
            disabled={files.length === 0 || isProcessing}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-medium text-sm hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Analyse Documents
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
