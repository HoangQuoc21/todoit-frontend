import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState, type ReactNode } from "react"

import { useAppSelector } from "@/stores"

function QuerySession({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } })
  )

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

export function SessionQueryProvider({ children }: { children: ReactNode }) {
  const accessToken = useAppSelector((state) => state.auth.accessToken)

  return <QuerySession key={accessToken ?? "guest"}>{children}</QuerySession>
}
