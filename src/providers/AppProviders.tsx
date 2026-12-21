import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthSessionProvider } from "../contexts/AuthSessionContext";
import { ThemeProvider } from "../contexts/ThemeContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 30_000 },
    mutations: { retry: 0 },
  },
});

type Props = { children: React.ReactNode };

export function AppProviders({ children }: Props): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthSessionProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </AuthSessionProvider>
    </QueryClientProvider>
  );
}
