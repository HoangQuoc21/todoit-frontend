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
    const user = unwrapResponse(response)
    apiClient.setAccessToken(user.accessToken)
    return user
  },

  async signIn(data: SignInInput) {
    const response = await apiClient.apisauce.post<
      ApiEnvelope<AuthenticatedUser>
    >("/auth/sign-in", data)
    const user = unwrapResponse(response)
    apiClient.setAccessToken(user.accessToken)
    return user
  },

  async signOut() {
    const response =
      await apiClient.apisauce.post<ApiEnvelope<null>>("/auth/sign-out")
    const result = unwrapResponse(response)
    apiClient.clearAccessToken()
    return result
  },
}
