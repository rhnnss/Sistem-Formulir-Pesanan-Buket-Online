"use client";

import { useState } from "react";

type CatalogItemPreviewProps = {
  driveId: string;
  name: string;
  className?: string;
};

export function CatalogItemPreview({
  driveId,
  name,
  className,
}: CatalogItemPreviewProps) {
  const [useFallback, setUseFallback] = useState(false);

  const embedUrl = `https://drive.google.com/file/d/${driveId}/preview`;
  const directUrl = `https://drive.google.com/uc?export=download&id=${driveId}`;
  const viewUrl = `https://drive.google.com/file/d/${driveId}/view`;

  if (useFallback) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-4 rounded-3xl bg-gray-100 ${className}`}
      >
        <div className="text-center">
          <div className="mb-2 text-sm font-semibold text-gray-800">
            Preview tidak tersedia
          </div>
          <div className="mb-4 text-xs text-gray-600">
            PDF ini mungkin perlu didownload untuk dilihat
          </div>
          <div className="flex gap-2">
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Buka di Google Drive
            </a>
            <a
              href={directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Download
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <iframe
        src={embedUrl}
        className="h-full w-full rounded-3xl border-0"
        title={name}
        allow="autoplay"
        onError={() => setUseFallback(true)}
      />
      <div className="absolute right-4 bottom-4 flex gap-2">
        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-md hover:bg-gray-50"
        >
          Buka di tab baru
        </a>
      </div>
    </div>
  );
}
