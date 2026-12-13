import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { useState } from "react"

import { ErrorAlert } from "@/components/error-alert"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@/components/ui"
import { ApiError, categoryApi } from "@/services/api"
import { translate } from "@/services/i18n"
import { categoryListQuery } from "@/services/queries/category-queries"
import type { Category } from "@/types"

export function DeleteCategoryDialog({ category }: { category: Category }) {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const remove = useMutation({
    mutationFn: () => categoryApi.remove(category.id),
    onSuccess: async () => {
      setIsOpen(false)
      await queryClient.invalidateQueries({
        queryKey: categoryListQuery.queryKey,
      })
    },
  })

  function changeOpen(open: boolean) {
    if (remove.isPending) return
    if (open) remove.reset()
    setIsOpen(open)
  }

  let message: string | undefined
  if (remove.error) {
    message =
      remove.error instanceof ApiError
        ? remove.error.message
        : translate("category.deleteFailed")
  }
  const deleteLabel = translate("category.delete")

  return (
    <AlertDialog open={isOpen} onOpenChange={changeOpen}>
      <AlertDialogTrigger
        render={<Button variant="destructive" size="sm" />}
        aria-label={`${deleteLabel}: ${category.name}`}
      >
        <Trash2 aria-hidden="true" data-icon="inline-start" />
        {deleteLabel}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {translate("category.deleteTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {translate("category.deleteDescription", { name: category.name })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorAlert message={message} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>
            {translate("common.cancel")}
          </AlertDialogCancel>
          <Button
            variant="destructive"
            loading={remove.isPending}
            loadingText={translate("common.deleting")}
            onClick={() => remove.mutate()}
          >
            {deleteLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
