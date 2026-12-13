import { I18n, type TranslateOptions } from "i18n-js"

import { en } from "./en"
import { vi } from "./vi"

export type Locale = "vi" | "en"

export const initialLocale: Locale = "vi"

const i18n = new I18n(
  { en, vi },
  {
    defaultLocale: initialLocale,
    enableFallback: true,
  }
)

let readLocale = (): Locale => initialLocale

export function setLocaleReader(reader: () => Locale) {
  readLocale = reader
}

type PhraseKey<T> = {
  [Key in keyof T & string]: T[Key] extends string
    ? Key
    : T[Key] extends object
      ? `${Key}.${PhraseKey<T[Key]>}`
      : never
}[keyof T & string]

export type TranslationKey = PhraseKey<typeof en>

export function translate(
  key: TranslationKey,
  options?: TranslateOptions
): string {
  return i18n.translate(key, { ...options, locale: readLocale() })
}
