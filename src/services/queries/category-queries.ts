import { queryOptions } from "@tanstack/react-query"

import { categoryApi } from "@/services/api"

export const categoryListQuery = queryOptions({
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
