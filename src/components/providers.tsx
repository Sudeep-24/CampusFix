"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { AppProvider } from "@/components/app-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <AppProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AppProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
