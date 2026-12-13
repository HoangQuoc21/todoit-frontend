import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { Check, ImagePlus } from "lucide-react"
import { useRef, useState } from "react"
import { useForm } from "react-hook-form"

import { ErrorAlert } from "@/components/error-alert"
import { TextField } from "@/components/text-field"
import {
  Alert,
  AlertDescription,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Card,
  CardContent,
  CardHeader,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
} from "@/components/ui"
import { FIELD_NAMES } from "@/constants"
import {
  IMAGE_ATTACHMENT_ACCEPT,
  useImageAttachment,
} from "@/hooks/use-image-attachment"
import { createProfileSchema, type ProfileFormValues } from "@/schemas"
import { ApiError, userApi } from "@/services/api"
import { translate } from "@/services/i18n"
import { profileQuery, toProfile } from "@/services/queries/profile-query"
import type { Profile } from "@/types"

function profileValues(profile: Profile): ProfileFormValues {
  return { name: profile.name, email: profile.email, password: "" }
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient()
  const photoInput = useRef<HTMLInputElement>(null)
  const [saved, setSaved] = useState(false)
  const {
    previewUrl,
    imageError,
    isUploading,
    selectImage,
    removeImage,
    uploadSelectedImage,
  } = useImageAttachment(profile.imageUrl)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(createProfileSchema()),
    defaultValues: profileValues(profile),
  })

  async function submitProfile({ name, email, password }: ProfileFormValues) {
    if (imageError) return
    setSaved(false)

    let imageUrl: string | undefined
    try {
      imageUrl = await uploadSelectedImage()
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error instanceof ApiError
            ? error.message
            : translate("fields.uploadFailed"),
      })
      return
    }

    try {
      const updated = toProfile(
        await userApi.update({
          name,
          email,
          password: password || undefined,
          imageUrl,
        })
      )
      queryClient.setQueryData(profileQuery.queryKey, updated)
      reset(profileValues(updated))
      setSaved(true)
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.server", {
          type: "server",
          message: translate("profile.saveFailed"),
        })
        return
      }

      let hasFieldError = false
      for (const { path, msg } of error.errors) {
        if (
          typeof msg === "string" &&
          (path === FIELD_NAMES.NAME ||
            path === FIELD_NAMES.EMAIL ||
            path === FIELD_NAMES.PASSWORD)
        ) {
          setError(path, { type: "server", message: msg })
          hasFieldError = true
        }
      }
      if (!hasFieldError) {
        setError("root.server", { type: "server", message: error.message })
      }
    }
  }

  function renderAvatar() {
    return (
      <Field
        orientation="horizontal"
        className="items-start gap-4"
        aria-labelledby="profile-avatar-title"
      >
        <Avatar className="size-16 overflow-hidden sm:size-20">
          {previewUrl && <AvatarImage src={previewUrl} alt="" />}
          <AvatarFallback className="text-lg font-medium">
            {getInitials(profile.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p id="profile-avatar-title" className="text-sm font-medium">
            {translate("profile.avatar")}
          </p>
          <input
            id={FIELD_NAMES.IMAGE}
            ref={photoInput}
            type="file"
            hidden
            accept={IMAGE_ATTACHMENT_ACCEPT}
            disabled={isSubmitting}
            onChange={(event) => {
              setSaved(false)
              selectImage(event)
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              aria-describedby={
                imageError ? "profile-avatar-error" : "profile-avatar-help"
              }
              onClick={() => photoInput.current?.click()}
            >
              <ImagePlus aria-hidden="true" />
              {translate(previewUrl ? "profile.changePhoto" : "profile.addPhoto")}
            </Button>
            {(previewUrl || imageError) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSubmitting}
                onClick={() => {
                  setSaved(false)
                  removeImage()
                }}
              >
                {translate(previewUrl ? "fields.removeImage" : "common.cancel")}
              </Button>
            )}
          </div>
          <FieldDescription id="profile-avatar-help">
            {translate("fields.imageHelp")}
          </FieldDescription>
          {imageError && (
            <FieldError id="profile-avatar-error">{imageError}</FieldError>
          )}
        </div>
      </Field>
    )
  }

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <h2 className="text-lg font-semibold">
          {translate("profile.account")}
        </h2>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-5"
          noValidate
          aria-busy={isSubmitting}
          onSubmit={handleSubmit(submitProfile)}
        >
          <ErrorAlert message={errors.root?.server?.message} />
          {saved && !isDirty && (
            <Alert role="status">
              <Check aria-hidden="true" />
              <AlertDescription>{translate("profile.saved")}</AlertDescription>
            </Alert>
          )}
          {renderAvatar()}
          <FieldGroup className="gap-5 border-t pt-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                id={FIELD_NAMES.NAME}
                {...register(FIELD_NAMES.NAME)}
                label={translate("auth.name")}
                autoComplete="name"
                className="h-10"
                readOnly={isSubmitting}
                error={errors.name?.message}
                required
              />
              <TextField
                id={FIELD_NAMES.EMAIL}
                {...register(FIELD_NAMES.EMAIL)}
                label={translate("auth.email")}
                type="email"
                autoComplete="email"
                className="h-10"
                readOnly={isSubmitting}
                error={errors.email?.message}
                required
              />
            </div>
            <TextField
              id={FIELD_NAMES.PASSWORD}
              {...register(FIELD_NAMES.PASSWORD)}
              label={translate("profile.newPassword")}
              type="password"
              autoComplete="new-password"
              description={translate("profile.passwordHint")}
              className="h-10"
              readOnly={isSubmitting}
              error={errors.password?.message}
            />
          </FieldGroup>
          <div className="flex justify-end">
            <Button
              type="submit"
              loading={isSubmitting}
              loadingText={translate(
                isUploading ? "fields.uploadingImage" : "common.saving"
              )}
              disabled={Boolean(imageError)}
            >
              {translate("common.save")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
