import { z } from "zod"

import { FIELD_NAMES } from "@/constants"
import { translate } from "@/services/i18n"

import { MIN_PASSWORD_LENGTH } from "./auth-schema"

export function createProfileSchema() {
  return z.object({
    [FIELD_NAMES.NAME]: z
      .string()
      .trim()
      .min(1, translate("auth.nameRequired")),
    [FIELD_NAMES.EMAIL]: z
      .string()
      .trim()
      .pipe(z.email(translate("auth.invalidEmail"))),
    [FIELD_NAMES.PASSWORD]: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || value.length >= MIN_PASSWORD_LENGTH,
        translate("auth.passwordMinimum", { minimum: MIN_PASSWORD_LENGTH })
      ),
  })
}

export type ProfileFormValues = z.output<ReturnType<typeof createProfileSchema>>
