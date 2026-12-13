import type { Category } from "@/types"

import { apiClient, unwrapResponse } from "./api-client"
import type { ApiEnvelope, ListResponse, PaginationParams } from "./api.types"

export type CategoryInput = {
  name: string
  isPublic: boolean
}

export const categoryApi = {
  async list(params?: PaginationParams) {
    const response = await apiClient.apisauce.get<
      ApiEnvelope<ListResponse<Category>>
    >("/category/all", params)
    return unwrapResponse(response)
  },

  async getById(id: string) {
    const response = await apiClient.apisauce.get<ApiEnvelope<Category>>(
      `/category/${encodeURIComponent(id)}`
    )
    return unwrapResponse(response)
  },

  async create(data: CategoryInput) {
    const response = await apiClient.apisauce.post<ApiEnvelope<Category>>(
      "/category",
      data
    )
    return unwrapResponse(response)
  },

  async update(id: string, data: CategoryInput) {
    const response = await apiClient.apisauce.put<ApiEnvelope<Category>>(
      `/category/${encodeURIComponent(id)}`,
      data
    )
    return unwrapResponse(response)
  },

  async remove(id: string) {
    const response = await apiClient.apisauce.delete<ApiEnvelope<null>>(
      `/category/${encodeURIComponent(id)}`
    )
    return unwrapResponse(response)
  },
}
