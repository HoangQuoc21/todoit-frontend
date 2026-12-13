import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { KEY_PREFIX } from "redux-persist"

export type Theme = "dark" | "light" | "system"

export const THEME_PERSIST_KEY = "todoit-theme"
export const THEME_STORAGE_KEY = KEY_PREFIX + THEME_PERSIST_KEY

function normalizeTheme(value: unknown): Theme {
  return value === "light" || value === "dark" ? value : "system"
}

export function readPersistedTheme(value: string | null): Theme | undefined {
  if (value === null) return "system"

  try {
    // Redux Persist serializes both the state object and each field.
    const { mode } = JSON.parse(value)
    if (typeof mode !== "string") return undefined

    return normalizeTheme(JSON.parse(mode))
  } catch {
    return undefined
  }
}

const initialState: { mode: Theme } = { mode: "system" }

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<Theme>) {
      state.mode = action.payload
    },
  },
})

export const { setTheme } = themeSlice.actions
export const themeReducer = themeSlice.reducer
