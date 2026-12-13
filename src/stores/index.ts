import {
  combineReducers,
  configureStore,
  type ThunkAction,
  type UnknownAction,
} from "@reduxjs/toolkit"
import { useDispatch, useSelector } from "react-redux"
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from "redux-persist"
import storage from "redux-persist/es/storage"

import { apiClient } from "@/services/api"
import { setLocaleReader } from "@/services/i18n"

import { authReducer, clearSession } from "./auth-slice"
import { i18nReducer } from "./i18n-slice"
import { THEME_PERSIST_KEY, themeReducer } from "./theme-slice"

const rootReducer = combineReducers({
  auth: authReducer,
  i18n: i18nReducer,
  theme: persistReducer({ key: THEME_PERSIST_KEY, storage }, themeReducer),
})

export const store = configureStore({
  reducer: persistReducer(
    { key: "todoit", storage, whitelist: ["auth", "i18n"] },
    rootReducer
  ),
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE],
      },
    }),
})

apiClient.setAccessTokenReader(() => store.getState().auth.accessToken)
apiClient.setUnauthorizedHandler(() => store.dispatch(clearSession()))
setLocaleReader(() => store.getState().i18n.locale)

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppThunk<Result = void> = ThunkAction<
  Result,
  RootState,
  undefined,
  UnknownAction
>

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()

export { deleteAccount, signIn, signOut, signUp } from "./auth-slice"
