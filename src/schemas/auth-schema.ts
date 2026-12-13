import { z } from "zod"

import { FIELD_NAMES } from "@/constants"
import { translate } from "@/services/i18n"

export const MIN_PASSWORD_LENGTH = 6

export function createAuthSchema(isSignUp: boolean) {
  return z.object({
    [FIELD_NAMES.EMAIL]: z
      .string()
      .trim()
      .pipe(z.email(translate("auth.invalidEmail"))),
    [FIELD_NAMES.PASSWORD]: z
      .string()
      .trim()
      .min(
        MIN_PASSWORD_LENGTH,
        translate("auth.passwordMinimum", { minimum: MIN_PASSWORD_LENGTH })
      ),
    [FIELD_NAMES.NAME]: isSignUp
      ? z.string().trim().min(1, translate("auth.nameRequired"))
      : z.undefined().optional(),
  })
}

export type AuthFormValues = z.output<ReturnType<typeof createAuthSchema>>
