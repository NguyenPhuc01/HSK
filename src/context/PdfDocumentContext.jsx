import { createContext, memo, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Document } from 'react-pdf'
import '../lib/pdfSetup'

const PdfContext = createContext(null)

/** Tải đủ file một lần (200), tránh Range request — SW cache ổn định hơn. */
const PDF_DOCUMENT_OPTIONS = {
  isEvalSupported: false,
  useSystemFonts: true,
  disableRange: true,
  disableStream: true,
}

function PdfDocumentProviderInner({ pdfPath, loadingLabel = 'Đang mở sách…', children }) {
  const [numPages, setNumPages] = useState(null)
  const [error, setError] = useState(null)
  const [loadKey, setLoadKey] = useState(0)

  useEffect(() => {
    setNumPages(null)
    setError(null)
  }, [pdfPath])

  const ready = numPages !== null && !error

  const retry = useCallback(() => {
    setError(null)
    setNumPages(null)
    setLoadKey((k) => k + 1)
  }, [])

  const ctx = useMemo(
    () => ({ numPages, pdfReady: ready, pdfError: error, retryPdf: retry, pdfPath }),
    [numPages, ready, error, retry, pdfPath],
  )

  return (
    <PdfContext.Provider value={ctx}>
      <div className="flex h-full min-h-0 flex-col">
        {error && (
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-3 py-2">
              <p className="text-xs text-amber-900">
                pdf.js lỗi (thường do cache). Đang xem bằng trình duyệt —{' '}
                <button type="button" onClick={retry} className="font-semibold underline">
                  thử lại
                </button>
              </p>
            </div>
            <iframe
              src={pdfPath}
              title="PDF"
              className="min-h-0 w-full flex-1 border-0 bg-slate-100"
            />
          </div>
        )}
        {!ready && !error && (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
            {loadingLabel}
          </div>
        )}
        {!error && (
          <Document
            key={`${pdfPath}::${loadKey}`}
            file={pdfPath}
            options={PDF_DOCUMENT_OPTIONS}
            loading={null}
            error={null}
            onLoadSuccess={({ numPages: n }) => {
              setError(null)
              setNumPages(n)
            }}
            onLoadError={(err) => {
              console.error('[pdf] load error', pdfPath, err)
              setNumPages(null)
              setError(err?.message || 'Failed to load PDF file.')
            }}
            onSourceError={(err) => {
              console.error('[pdf] source error', pdfPath, err)
              setNumPages(null)
              setError(err?.message || 'Failed to load PDF file.')
            }}
            className={ready ? 'flex h-full min-h-0 flex-col' : 'hidden'}
          >
            {ready ? children : null}
          </Document>
        )}
      </div>
    </PdfContext.Provider>
  )
}

export const PdfDocumentProvider = memo(PdfDocumentProviderInner)

export function usePdfDocument() {
  const ctx = useContext(PdfContext)
  if (!ctx) throw new Error('usePdfDocument must be used within PdfDocumentProvider')
  return ctx
}
