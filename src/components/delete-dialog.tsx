import { useMutation } from "@tanstack/react-query"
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
import { ApiError } from "@/services/api"
import { translate } from "@/services/i18n"

type DeleteDialogProps = {
  label: string
  title: string
  description: string
  errorMessage: string
  triggerLabel?: string
  triggerSize?: "default" | "sm"
  onDelete: () => Promise<unknown>
  onDeleted?: () => Promise<void>
}

export function DeleteDialog({
  label,
  title,
  description,
  errorMessage,
  triggerLabel,
  triggerSize,
  onDelete,
  onDeleted,
}: DeleteDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const remove = useMutation({
    mutationFn: onDelete,
    onSuccess: async () => {
      setIsOpen(false)
      await onDeleted?.()
    },
  })

  function changeOpen(open: boolean) {
    if (remove.isPending) return
    if (open) remove.reset()
    setIsOpen(open)
  }

  let message: string | undefined
  if (remove.isError) {
    message =
      remove.error instanceof ApiError ? remove.error.message : errorMessage
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={changeOpen}>
      <AlertDialogTrigger
        render={<Button variant="destructive" size={triggerSize} />}
        aria-label={triggerLabel}
      >
        <Trash2 aria-hidden="true" data-icon="inline-start" />
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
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
            {label}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
