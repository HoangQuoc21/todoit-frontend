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
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui"
import { ApiError } from "@/services/api"
import { translate } from "@/services/i18n"
import { deleteAccount, useAppDispatch } from "@/stores"

export function DeleteAccountCard() {
  const dispatch = useAppDispatch()
  const [isOpen, setIsOpen] = useState(false)
  const remove = useMutation({ mutationFn: () => dispatch(deleteAccount()) })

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
        : translate("profile.deleteFailed")
  }

  const deleteLabel = translate("profile.deleteAccount")

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <h2 className="text-lg font-semibold">{deleteLabel}</h2>
      </CardHeader>
      <CardContent>
        <AlertDialog open={isOpen} onOpenChange={changeOpen}>
          <AlertDialogTrigger render={<Button variant="destructive" />}>
            <Trash2 aria-hidden="true" data-icon="inline-start" />
            {deleteLabel}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {translate("profile.deleteTitle")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {translate("profile.deleteDescription")}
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
      </CardContent>
    </Card>
  )
}
