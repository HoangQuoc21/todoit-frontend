import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form"

import { ApiError } from "@/services/api"

export function setFormError<T extends FieldValues>(
  setError: UseFormSetError<T>,
  error: unknown,
  fields: readonly FieldPath<T>[],
  fallback: string
) {
  if (!(error instanceof ApiError)) {
    setError("root.server", { type: "server", message: fallback })
    return
  }

  const reportedFields = new Set<FieldPath<T>>()
  for (const { path, msg } of error.errors) {
    if (typeof msg !== "string") continue

    const field = fields.find((key) => key === path)
    if (!field || reportedFields.has(field)) continue

    reportedFields.add(field)
    setError(field, { type: "server", message: msg })
  }

  if (reportedFields.size === 0) {
    setError("root.server", { type: "server", message: error.message })
  }
}
