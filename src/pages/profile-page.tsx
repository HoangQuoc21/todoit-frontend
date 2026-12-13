import { useMutation, useQuery } from "@tanstack/react-query"
import { LogOut } from "lucide-react"

import { DeleteAccountCard } from "@/components/delete-account-card"
import { ErrorAlert } from "@/components/error-alert"
import { PageLayout } from "@/components/page-layout"
import { ProfileForm } from "@/components/profile-form"
import { ProfilePreferences } from "@/components/profile-preferences"
import { Button, Skeleton } from "@/components/ui"
import { ApiError } from "@/services/api"
import { translate } from "@/services/i18n"
import { profileQuery } from "@/services/queries/profile-query"
import { signOut, useAppDispatch } from "@/stores"

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const profile = useQuery(profileQuery)
  const logout = useMutation({ mutationFn: () => dispatch(signOut()) })

  function renderProfile() {
    if (profile.data) {
      return <ProfileForm key={profile.data.id} profile={profile.data} />
    }

    if (profile.isPending) {
      return (
        <Skeleton
          className="h-64"
          role="status"
          aria-label={translate("profile.loading")}
        />
      )
    }

    return (
      <div className="space-y-3">
        <ErrorAlert
          message={
            profile.error instanceof ApiError
              ? profile.error.message
              : translate("profile.loadFailed")
          }
        />
        <Button
          variant="outline"
          loading={profile.isFetching}
          onClick={() => profile.refetch()}
        >
          {translate("errors.retry")}
        </Button>
      </div>
    )
  }

  return (
    <PageLayout
      title={translate("pages.profile")}
      backToTodos
      actions={
        <Button
          variant="outline"
          loading={logout.isPending}
          loadingText={translate("profile.signingOut")}
          onClick={() => logout.mutate()}
        >
          <LogOut aria-hidden="true" data-icon="inline-start" />
          {translate("profile.signOut")}
        </Button>
      }
    >
      {renderProfile()}
      <ProfilePreferences />
      <DeleteAccountCard />
    </PageLayout>
  )
}
