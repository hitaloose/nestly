import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

const ONE_MINUTE_IN_MS = 60_000;

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: ONE_MINUTE_IN_MS } } }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
