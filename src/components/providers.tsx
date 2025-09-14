'use client';

import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { I18nProvider } from '@/lib/i18n-context';

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <I18nProvider>
          {children}
          <Toaster />
          <ReactQueryDevtools initialIsOpen={false} />
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
