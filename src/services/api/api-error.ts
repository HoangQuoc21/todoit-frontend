import { UNKNOWN_ERROR, type PROBLEM_CODE } from "apisauce"

import type { ApiValidationError } from "./api.types"

type ApiProblem = PROBLEM_CODE | "BAD_RESPONSE" | "API_ERROR"

export class ApiError extends Error {
  readonly name = "ApiError"
  readonly status?: number
  readonly problem: ApiProblem
  readonly errors: ApiValidationError[]

  constructor(
    message: string,
    {
      status,
      problem = UNKNOWN_ERROR,
      errors = [],
    }: {
      status?: number
      problem?: ApiProblem
      errors?: ApiValidationError[]
    } = {}
  ) {
    super(message)
    this.status = status
    this.problem = problem
    this.errors = errors
  }
}
