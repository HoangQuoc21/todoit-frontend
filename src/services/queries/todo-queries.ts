import { queryOptions } from "@tanstack/react-query"

import { todoApi } from "@/services/api"

export const todoQueryKey = ["todos"] as const

export const todoListQuery = queryOptions({
  queryKey: [...todoQueryKey, "list"] as const,
  queryFn: () => todoApi.list(),
})

export function todoDetailQuery(id: string) {
  return queryOptions({
    queryKey: [...todoQueryKey, "detail", id] as const,
    queryFn: () => todoApi.getById(id),
  })
}
