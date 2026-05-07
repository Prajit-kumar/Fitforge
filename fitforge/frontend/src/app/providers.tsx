'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ReactNode, useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );
  const hydrate = useAuthStore((s) => s.hydrate);
  const initialised = useAuthStore((s) => s.initialised);

  useEffect(() => {
    if (!initialised) hydrate();
  }, [initialised, hydrate]);

  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111827',
            color: '#E5E7EB',
            border: '1px solid rgba(255,255,255,0.08)',
          },
        }}
      />
    </QueryClientProvider>
  );
}
