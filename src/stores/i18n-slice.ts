import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import { initialLocale, type Locale } from "@/services/i18n"

type I18nState = {
  locale: Locale
}

const initialState: I18nState = { locale: initialLocale }

const i18nSlice = createSlice({
  name: "i18n",
  initialState,
  reducers: {
    setLocale(state, action: PayloadAction<Locale>) {
      state.locale = action.payload
    },
  },
})

export const { setLocale } = i18nSlice.actions
export const i18nReducer = i18nSlice.reducer
