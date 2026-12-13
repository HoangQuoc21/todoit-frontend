import { queryOptions } from "@tanstack/react-query"

import { categoryApi, todoApi } from "@/services/api"

export const todoListQuery = queryOptions({
  queryKey: ["todos", "list"] as const,
  queryFn: () => todoApi.list(),
})

export function todoDetailQuery(id: string) {
  return queryOptions({
    queryKey: ["todos", "detail", id] as const,
    queryFn: () => todoApi.getById(id),
  })
}

export const todoCategoriesQuery = queryOptions({
  queryKey: ["categories", "all"] as const,
  queryFn: async () => {
    const first = await categoryApi.list()
    const remaining = await Promise.all(
      Array.from(
        { length: Math.max(0, first.meta.totalPages - 1) },
        (_, index) => categoryApi.list({ page: index + 1 })
      )
    )

    return [first, ...remaining].flatMap(({ items }) => items)
  },
})
