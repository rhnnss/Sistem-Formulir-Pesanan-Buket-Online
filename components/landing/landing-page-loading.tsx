"use client";

import { CircularProgress } from "@heroui/progress";

export function LandingPageLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <CircularProgress size="md" color="primary" />
        <p className="text-sm text-gray-600">Memuat toko...</p>
      </div>
    </div>
  );
}
