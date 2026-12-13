import { z } from "zod"

import { FIELD_NAMES } from "@/constants"
import { translate } from "@/services/i18n"

export function createCategorySchema() {
  return z.object({
    [FIELD_NAMES.NAME]: z
      .string()
      .trim()
      .min(1, translate("category.nameRequired")),
    [FIELD_NAMES.IS_PUBLIC]: z.boolean(),
  })
}
