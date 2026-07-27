"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type PdfViewerProps = {
  fileUrl: string;
  className?: string;
};

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;

export function PdfViewer({ fileUrl, className }: PdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);
  const [pageWidth, setPageWidth] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const zoomOutDisabled = scale <= MIN_SCALE;
  const zoomInDisabled = scale >= MAX_SCALE;

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth - 32;
        setPageWidth(width);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    setIsLoading(true);
    setError("");
    setNumPages(0);
  }, [fileUrl]);

  const handleLoadSuccess = useCallback((info: { numPages: number }) => {
    setNumPages(info.numPages);
    setIsLoading(false);
    setError("");
  }, []);

  const handleLoadError = useCallback((err: Error) => {
    setError(err.message || "Gagal memuat PDF");
    setIsLoading(false);
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) =>
      Math.max(MIN_SCALE, Number((prev - SCALE_STEP).toFixed(2))),
    );
  }, []);

  const handleZoomIn = useCallback(() => {
    setScale((prev) =>
      Math.min(MAX_SCALE, Number((prev + SCALE_STEP).toFixed(2))),
    );
  }, []);

  const pages = useMemo(() => {
    return Array.from({ length: numPages }, (_, index) => index + 1);
  }, [numPages]);

  const documentOptions = useMemo(
    () => ({
      cMapUrl: "https://unpkg.com/pdfjs-dist@3.11.174/cmaps/",
      standardFontDataUrl:
        "https://unpkg.com/pdfjs-dist@3.11.174/standard_fonts/",
    }),
    [],
  );

  return (
    <div ref={containerRef} className={className}>
      <div className="sticky top-0 z-50 mb-3 flex items-center justify-between rounded-2xl bg-white px-3 py-2 shadow-lg">
        <div className="text-sm font-semibold text-gray-700">Preview</div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoomOutDisabled}
            className="rounded-xl bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-200 disabled:opacity-50"
          >
            -
          </button>
          <div className="min-w-[64px] text-center text-sm font-semibold text-gray-700">
            {Math.round(scale * 100)}%
          </div>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoomInDisabled}
            className="rounded-xl bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-200 disabled:opacity-50"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 pb-4">
        {error ? (
          <div className="bg-danger-50 w-full rounded-2xl px-4 py-6 text-center">
            <div className="text-danger-600 mb-2 text-sm font-semibold">
              Gagal memuat PDF
            </div>
            <div className="text-danger-500 text-xs">{error}</div>
          </div>
        ) : (
          <Document
            file={fileUrl}
            onLoadSuccess={handleLoadSuccess}
            onLoadError={handleLoadError}
            loading={
              <div className="w-full rounded-2xl bg-white px-4 py-6 text-center text-sm text-gray-600">
                Memuat PDF…
              </div>
            }
            options={documentOptions}
          >
            {pages.map((pageNumber) => (
              <div
                key={pageNumber}
                className="w-full overflow-auto rounded-2xl bg-white p-2 shadow-sm"
              >
                <div className="flex justify-center">
                  <Page
                    pageNumber={pageNumber}
                    width={pageWidth > 0 ? pageWidth * scale : undefined}
                    renderAnnotationLayer={false}
                    renderTextLayer={false}
                    loading={
                      <div className="flex h-[400px] items-center justify-center text-sm text-gray-500">
                        Memuat halaman {pageNumber}…
                      </div>
                    }
                  />
                </div>
              </div>
            ))}
          </Document>
        )}
      </div>
    </div>
  );
}
