import type { User } from "@/types"

import { apiClient, unwrapResponse } from "./api-client"
import type { ApiEnvelope } from "./api.types"

export type UpdateUserInput = {
  email: string
  name: string
  password?: string
  /** Pass the current URL to keep the existing profile image. */
  imageUrl?: string
}

export const userApi = {
  async getMe() {
    const response = await apiClient.apisauce.get<ApiEnvelope<User>>("/user/me")
    return unwrapResponse(response)
  },

  async getById(id: string) {
    const response = await apiClient.apisauce.get<ApiEnvelope<User>>(
      `/user/${encodeURIComponent(id)}`
    )
    return unwrapResponse(response)
  },

  async update(data: UpdateUserInput) {
    const response = await apiClient.apisauce.put<ApiEnvelope<User>>(
      "/user",
      data
    )
    return unwrapResponse(response)
  },

  async remove() {
    const response = await apiClient.apisauce.delete<ApiEnvelope<null>>("/user")
    const result = unwrapResponse(response)
    apiClient.clearAccessToken()
    return result
  },
}
