import { z } from "zod"

import { FIELD_NAMES } from "@/constants"
import { translate } from "@/services/i18n"

export function createTodoSchema() {
  return z.object({
    [FIELD_NAMES.TITLE]: z
      .string()
      .trim()
      .min(1, translate("todo.titleRequired")),
    [FIELD_NAMES.CONTENT]: z.string().trim(),
    [FIELD_NAMES.DUE_DATE]: z
      .string()
      .refine(
        (value) => !value || Number.isFinite(new Date(value).getTime()),
        translate("todo.invalidDueDate")
      ),
    [FIELD_NAMES.CATEGORY_ID]: z.string(),
  })
}

export type TodoFormValues = z.output<ReturnType<typeof createTodoSchema>>
