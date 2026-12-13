import { useCallback, useEffect, type ReactNode } from "react"

import { useAppDispatch, useAppSelector } from "@/stores"
import {
  setTheme,
  readPersistedTheme,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/stores/theme-slice"

type ThemeProviderProps = {
  children: ReactNode
  disableTransitionOnChange?: boolean
}

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)"

function getSystemTheme() {
  if (window.matchMedia(COLOR_SCHEME_QUERY).matches) {
    return "dark"
  }

  return "light"
}

function disableTransitionsTemporarily() {
  const style = document.createElement("style")
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"
    )
  )
  document.head.appendChild(style)

  return () => {
    window.getComputedStyle(document.body)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove()
      })
    })
  }
}

export function ThemeProvider({
  children,
  disableTransitionOnChange = true,
}: ThemeProviderProps) {
  const theme = useAppSelector((state) => state.theme.mode)
  const dispatch = useAppDispatch()

  const applyTheme = useCallback(
    (nextTheme: Theme) => {
      const root = document.documentElement
      const resolvedTheme =
        nextTheme === "system" ? getSystemTheme() : nextTheme
      const restoreTransitions = disableTransitionOnChange
        ? disableTransitionsTemporarily()
        : null

      root.classList.remove("light", "dark")
      root.classList.add(resolvedTheme)

      if (restoreTransitions) {
        restoreTransitions()
      }
    },
    [disableTransitionOnChange]
  )

  useEffect(() => {
    applyTheme(theme)

    if (theme !== "system") {
      return undefined
    }

    const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY)
    const handleChange = () => {
      applyTheme("system")
    }

    mediaQuery.addEventListener("change", handleChange)

    return () => {
      mediaQuery.removeEventListener("change", handleChange)
    }
  }, [theme, applyTheme])

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.storageArea === localStorage &&
        event.key === THEME_STORAGE_KEY
      ) {
        const nextTheme = readPersistedTheme(event.newValue)
        if (nextTheme !== undefined) {
          dispatch(setTheme(nextTheme))
        }
      }
    }

    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [dispatch])

  return children
}

export function useTheme() {
  const theme = useAppSelector((state) => state.theme.mode)
  const dispatch = useAppDispatch()
  const updateTheme = useCallback(
    (nextTheme: Theme) => dispatch(setTheme(nextTheme)),
    [dispatch]
  )

  return { theme, setTheme: updateTheme }
}
