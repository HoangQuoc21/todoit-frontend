import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import {
  authApi,
  userApi,
  type AuthenticatedUser,
  type SignInInput,
  type SignUpInput,
} from "@/services/api"

import type { AppThunk } from "./index"

type AuthState = {
  accessToken: string | null
}

const initialState: AuthState = { accessToken: null }

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
    },
    clearSession(state) {
      state.accessToken = null
    },
  },
})

const { setAccessToken, clearSession } = authSlice.actions

export { clearSession }
export const authReducer = authSlice.reducer

export function signIn(
  data: SignInInput
): AppThunk<Promise<AuthenticatedUser>> {
  return async (dispatch) => {
    const user = await authApi.signIn(data)
    dispatch(setAccessToken(user.accessToken))
    return user
  }
}

export function signUp(
  data: SignUpInput
): AppThunk<Promise<AuthenticatedUser>> {
  return async (dispatch) => {
    const user = await authApi.signUp(data)
    dispatch(setAccessToken(user.accessToken))
    return user
  }
}

export function signOut(): AppThunk<Promise<void>> {
  return async (dispatch, getState) => {
    const { accessToken } = getState().auth
    if (!accessToken) return

    try {
      await authApi.signOut()
    } finally {
      if (getState().auth.accessToken === accessToken) {
        dispatch(clearSession())
      }
    }
  }
}

export function deleteAccount(): AppThunk<Promise<void>> {
  return async (dispatch, getState) => {
    const { accessToken } = getState().auth
    await userApi.remove()

    if (getState().auth.accessToken === accessToken) {
      dispatch(clearSession())
    }
  }
}
