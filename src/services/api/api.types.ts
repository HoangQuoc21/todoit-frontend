export type ApiValidationError = {
  type: string
  msg: unknown
  path?: string
  location?: string
}

export type ApiEnvelope<T> = {
  message?: string
} & (
  | { success: true; data: T; errors: null }
  | { success: false; data: null; errors: ApiValidationError[] | null }
)

export type PaginationParams = {
  page?: number
  size?: number
}

export type ListResponse<T> = {
  meta: {
    page: number
    size: number
    totalItems: number
    totalPages: number
  }
  items: T[]
}
