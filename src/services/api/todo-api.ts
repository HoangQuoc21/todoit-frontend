import type { Todo } from "@/types"

import { apiClient, unwrapResponse } from "./api-client"
import type { ApiEnvelope, ListResponse, PaginationParams } from "./api.types"

export type TodoInput = {
  title: string
  content?: string
  /** Pass the current URL on update to keep the existing image. */
  imageUrl?: string
  dueDate?: number
  categoryId?: string
}

export type UpdateTodoInput = Omit<
  TodoInput,
  "content" | "dueDate" | "categoryId"
> & {
  content?: string | null
  dueDate?: number | null
  categoryId?: string | null
}

export const todoApi = {
  async list(params?: PaginationParams) {
    const response = await apiClient.apisauce.get<
      ApiEnvelope<ListResponse<Todo>>
    >("/todo/all", params)
    return unwrapResponse(response)
  },

  async getById(id: string) {
    const response = await apiClient.apisauce.get<ApiEnvelope<Todo>>(
      `/todo/${encodeURIComponent(id)}`
    )
    return unwrapResponse(response)
  },

  async create(data: TodoInput) {
    const response = await apiClient.apisauce.post<ApiEnvelope<Todo>>(
      "/todo",
      data
    )
    return unwrapResponse(response)
  },

  async update(id: string, data: UpdateTodoInput) {
    const response = await apiClient.apisauce.put<ApiEnvelope<Todo>>(
      `/todo/${encodeURIComponent(id)}`,
      data
    )
    return unwrapResponse(response)
  },

  async remove(id: string) {
    const response = await apiClient.apisauce.delete<ApiEnvelope<null>>(
      `/todo/${encodeURIComponent(id)}`
    )
    return unwrapResponse(response)
  },

  async setCompleted(id: string, isCompleted: boolean) {
    const response = await apiClient.apisauce.patch<ApiEnvelope<Todo>>(
      `/todo/${encodeURIComponent(id)}/toggle-completed`,
      { isCompleted }
    )
    return unwrapResponse(response)
  },
}
