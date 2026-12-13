import { queryOptions } from "@tanstack/react-query"

import { userApi } from "@/services/api"
import type { Profile, User } from "@/types"

export function toProfile({ id, name, email, imageUrl }: User): Profile {
  return { id, name, email, imageUrl }
}

export const profileQuery = queryOptions({
  queryKey: ["profile"] as const,
  queryFn: async () => toProfile(await userApi.getMe()),
})
