"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { GoogleIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";

export function AuthCodeErrorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const error = searchParams.get("error") || "unknown";
  const errorDescription = searchParams.get("error_description") || "";
  const [isLoading, setIsLoading] = useState(false);

  const getErrorMessage = (errorCode: string) => {
    switch (errorCode) {
      case "access_denied":
        return "Akses Ditolak";
      case "unauthorized":
        return "Tidak Otorisasi";
      case "invalid_code":
        return "Kode Tidak Valid";
      case "expired_code":
        return "Kode Kadaluarsa";
      default:
        return "Terjadi Kesalahan";
    }
  };

  const getErrorSolution = (errorCode: string) => {
    switch (errorCode) {
      case "access_denied":
        return "Anda mungkin menolak akses saat login. Silakan coba lagi dan berikan izin yang diperlukan.";
      case "expired_code":
        return "Link login sudah kadaluarsa. Silakan minta link baru.";
      default:
        return "Silakan coba login kembali. Jika masalah berlanjut, hubungi tim dukungan.";
    }
  };

  const handleRetryLogin = async () => {
    try {
      setIsLoading(true);
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${location.origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Retry login failed:", error);
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.push("/admin");
  };

  return (
    <div className="bg-default-50 flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md p-4 shadow-lg">
        <CardBody className="gap-6 py-8 text-center">
          {/* Error Icon */}
          <div className="bg-danger-100 mx-auto flex h-16 w-16 items-center justify-center rounded-full">
            <svg
              className="text-danger h-8 w-8"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
          </div>

          {/* Error Title */}
          <div className="space-y-2">
            <h1 className="text-default-900 text-2xl font-bold">
              {getErrorMessage(error)}
            </h1>
            <p className="text-default-500 text-sm">
              {errorDescription || getErrorSolution(error)}
            </p>
          </div>

          {/* Error Code (for debugging) */}
          {error !== "unknown" && (
            <div className="bg-default-100 rounded-lg p-3">
              <p className="text-default-400 font-mono text-xs">
                Error: {error}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Button
              className="w-full font-medium"
              color="primary"
              isLoading={isLoading}
              startContent={!isLoading && <GoogleIcon />}
              onPress={handleRetryLogin}
            >
              Coba Login dengan Google
            </Button>

            <Button
              className="w-full font-medium"
              color="default"
              variant="bordered"
              onPress={handleBackToLogin}
            >
              Kembali ke Halaman Login
            </Button>
          </div>

          {/* Help Text */}
          <div className="border-default-200 mt-4 border-t pt-4">
            <p className="text-default-400 text-xs">
              Butuh bantuan? Pastikan Anda tidak menolak akses aplikasi saat
              login. Jika masalah berlanjut, coba gunakan browser lain atau
              hapus cache browser.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
