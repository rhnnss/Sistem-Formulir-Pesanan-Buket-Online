"use client";

import { HeroUIProvider } from "@heroui/system";
import { ToastProvider } from "@heroui/toast";
import { useRouter } from "next/navigation";
import type { ThemeProviderProps } from "next-themes";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import * as React from "react";

import { ReactQueryProvider } from "@/lib/components/react-query-provider";

export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: ThemeProviderProps;
}

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NonNullable<
      Parameters<ReturnType<typeof useRouter>["push"]>[1]
    >;
  }
}

export function Providers({ children, themeProps }: ProvidersProps) {
  const router = useRouter();

  return (
    <ReactQueryProvider>
      <NuqsAdapter>
        <HeroUIProvider locale="id-ID" navigate={router.push}>
          <NextThemesProvider {...themeProps}>
            {children}
            <ToastProvider
              placement="bottom-center"
              toastProps={{ timeout: 3000 }}
            />
          </NextThemesProvider>
        </HeroUIProvider>
      </NuqsAdapter>
    </ReactQueryProvider>
  );
}
