"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"
import { UIProvider } from "@lib/context/ui-context"

export default function QueryProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10 * 1000, // 10 seconds stale time
            refetchOnWindowFocus: true, // Auto refetch when user switches back to the tab
            refetchOnReconnect: true, // Auto refetch when network comes back online
            retry: 1, // Retry failed network requests once
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <UIProvider>{children}</UIProvider>
    </QueryClientProvider>
  )
}
