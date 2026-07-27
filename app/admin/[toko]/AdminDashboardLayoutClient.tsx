"use client";

import { Button } from "@heroui/button";
import { CircularProgress } from "@heroui/progress";
import { Plus } from "lucide-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth, useUserStore } from "@/lib/hooks/use-auth";

type Props = {
  children: React.ReactNode;
};

export default function AdminDashboardLayout({ children }: Props) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const toko = params.toko as string;

  // Pastikan komponen sudah mount di client sebelum cek auth
  // Ini mencegah hydration mismatch karena SSR tidak punya state React Query
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { data: user, isLoading: isLoadingUser } = useAuth();
  const { data: userStore, isLoading: isLoadingStore } = useUserStore();

  useEffect(() => {
    if (!mounted) return;
    if (isLoadingUser || isLoadingStore) return;
    if (!user) return;

    if (userStore === null || userStore === undefined) {
      router.replace("/admin/buat-toko");
      return;
    }

    if (userStore.slug !== toko) {
      const correctedPath = pathname.replace(
        `/admin/${toko}`,
        `/admin/${userStore.slug}`,
      );
      router.replace(correctedPath);
    }
  }, [
    mounted,
    user,
    userStore,
    isLoadingUser,
    isLoadingStore,
    toko,
    pathname,
    router,
  ]);

  const showBuatFormulirButton =
    pathname === `/admin/${toko}` || pathname === `/admin/${toko}/pengaturan`;

  // Sebelum mount: render children agar SSR dan client pertama kali cocok
  if (!mounted) {
    return (
      <div className="bg-default-50 min-h-screen font-sans">
        <main className="relative min-h-screen w-full bg-[#FAFAFA]">
          {children}
          <footer className="mt-auto px-4 py-8 text-center">
            <p className="text-xs text-gray-400">Bouquet Super App v1.0.0</p>
          </footer>
        </main>
      </div>
    );
  }

  // Setelah mount: tampilkan loading saat verifikasi kepemilikan
  if (isLoadingUser || isLoadingStore) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <CircularProgress
          aria-label="Memverifikasi akses..."
          size="lg"
          color="primary"
        />
      </div>
    );
  }

  // Redirect sedang berlangsung (toko bukan milik user)
  if (user && userStore && userStore.slug !== toko) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <CircularProgress
          aria-label="Mengalihkan..."
          size="lg"
          color="primary"
        />
      </div>
    );
  }

  return (
    <div className="bg-default-50 min-h-screen font-sans">
      {showBuatFormulirButton && (
        <div className="fixed right-0 bottom-0 left-0 z-50 px-4 py-3 backdrop-blur-2xl">
          <Button
            as="a"
            href={`/admin/${toko}/buat-form`}
            color="primary"
            size="lg"
            className="w-full gap-2 font-semibold"
            startContent={<Plus className="h-5 w-5" />}
          >
            Buat Formulir
          </Button>
        </div>
      )}

      <main className="relative min-h-screen w-full bg-[#FAFAFA]">
        {children}
        <footer className="mt-auto px-4 py-8 text-center">
          <p className="text-xs text-gray-400">Bouquet Super App v1.0.0</p>
        </footer>
      </main>
    </div>
  );
}
