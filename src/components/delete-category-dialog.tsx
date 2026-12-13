import { useQueryClient } from "@tanstack/react-query"

import { DeleteDialog } from "@/components/delete-dialog"
import { categoryApi } from "@/services/api"
import { translate } from "@/services/i18n"
import { categoryListQuery } from "@/services/queries/category-queries"
import type { Category } from "@/types"

export function DeleteCategoryDialog({ category }: { category: Category }) {
  const queryClient = useQueryClient()
  const deleteLabel = translate("category.delete")

  return (
    <DeleteDialog
      label={deleteLabel}
      title={translate("category.deleteTitle")}
      description={translate("category.deleteDescription", {
        name: category.name,
      })}
      errorMessage={translate("category.deleteFailed")}
      triggerLabel={`${deleteLabel}: ${category.name}`}
      triggerSize="sm"
      onDelete={() => categoryApi.remove(category.id)}
      onDeleted={() =>
        queryClient.invalidateQueries({ queryKey: categoryListQuery.queryKey })
      }
    />
  )
}
