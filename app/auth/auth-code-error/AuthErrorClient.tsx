"use client";

import { Suspense } from "react";

import { AuthCodeErrorContent } from "./auth-code-error-content";

export default function AuthCodeErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-default-50 flex min-h-screen items-center justify-center p-4">
          <div className="text-default-400 text-sm">Memuat...</div>
        </div>
      }
    >
      <AuthCodeErrorContent />
    </Suspense>
  );
}
