import { DeleteDialog } from "@/components/delete-dialog"
import { Card, CardContent, CardHeader } from "@/components/ui"
import { translate } from "@/services/i18n"
import { deleteAccount, useAppDispatch } from "@/stores"

export function DeleteAccountCard() {
  const dispatch = useAppDispatch()
  const deleteLabel = translate("profile.deleteAccount")

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <h2 className="text-lg font-semibold">{deleteLabel}</h2>
      </CardHeader>
      <CardContent>
        <DeleteDialog
          label={deleteLabel}
          title={translate("profile.deleteTitle")}
          description={translate("profile.deleteDescription")}
          errorMessage={translate("profile.deleteFailed")}
          onDelete={() => dispatch(deleteAccount())}
        />
      </CardContent>
    </Card>
  )
}
