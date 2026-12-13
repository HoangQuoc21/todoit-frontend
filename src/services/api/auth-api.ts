import type { User } from "@/types"

import { apiClient, unwrapResponse } from "./api-client"
import type { ApiEnvelope } from "./api.types"

export type SignInInput = {
  email: string
  password: string
}

export type SignUpInput = SignInInput & {
  name: string
}

export type AuthenticatedUser = User & {
  accessToken: string
}

export const authApi = {
  async signUp(data: SignUpInput) {
    const response = await apiClient.apisauce.post<
      ApiEnvelope<AuthenticatedUser>
    >("/auth/sign-up", data)
    return unwrapResponse(response)
  },

  async signIn(data: SignInInput) {
    const response = await apiClient.apisauce.post<
      ApiEnvelope<AuthenticatedUser>
    >("/auth/sign-in", data)
    return unwrapResponse(response)
  },

  async signOut() {
    const response =
      await apiClient.apisauce.post<ApiEnvelope<null>>("/auth/sign-out")
    return unwrapResponse(response)
  },
}
