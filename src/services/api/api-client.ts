import {
  TIMEOUT_ERROR,
  create,
  type ApiResponse,
  type ApisauceInstance,
} from "apisauce"

import { TIME_UNITS } from "@/constants/time-units"
import { translate } from "@/services/i18n"

import { ApiError } from "./api-error"
import type { ApiEnvelope } from "./api.types"

type ApiClientConfig = {
  baseURL: string
  timeout: number
}

export class ApiClient {
  readonly apisauce: ApisauceInstance
  private readAccessToken: () => string | null = () => null

  constructor(config: ApiClientConfig) {
    this.apisauce = create(config)
    this.apisauce.addRequestTransform((request) => {
      const accessToken = this.readAccessToken()
      if (accessToken) {
        request.headers = {
          ...request.headers,
          Authorization: `Bearer ${accessToken}`,
        }
      }
    })
  }

  setAccessTokenReader(readAccessToken: () => string | null) {
    this.readAccessToken = readAccessToken
  }
}

const baseURL = import.meta.env.VITE_API_BASE_URL?.trim()
console.log("\b --> api-client.ts:42 --> baseURL:", baseURL);

if (!baseURL) {
  throw new Error("Set VITE_API_BASE_URL in .env before starting TodoIt.")
}

export const apiClient = new ApiClient({
  baseURL,
  timeout: TIME_UNITS.SECOND * 30,
})

export function unwrapResponse<T>(response: ApiResponse<ApiEnvelope<T>>): T {
  const { ok, problem, data: body } = response
  const status = response.status ?? undefined

  if (ok && body?.success === true && body.data !== undefined) {
    return body.data
  }

  if (ok && body?.success !== false) {
    throw new ApiError(translate("api.unexpectedResponse"), {
      status,
      problem: "BAD_RESPONSE",
    })
  }

  let fallbackMessage: string
  switch (true) {
    case problem === TIMEOUT_ERROR:
      fallbackMessage = translate("api.timeout")
      break
    case status === undefined:
      fallbackMessage = translate("api.unreachable")
      break
    default:
      fallbackMessage = translate("api.requestFailed", { status })
  }

  // Keep field errors without retaining submitted values.
  const errors = Array.isArray(body?.errors)
    ? body.errors
        .filter(
          (error) => error && typeof error.type === "string" && "msg" in error
        )
        .map(({ type, msg, path, location }) => ({ type, msg, path, location }))
    : []

  throw new ApiError(
    (typeof body?.message === "string" && body.message) || fallbackMessage,
    { status, problem: problem ?? "API_ERROR", errors }
  )
}
