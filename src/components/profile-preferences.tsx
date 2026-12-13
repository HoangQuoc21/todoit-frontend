import {
  Card,
  CardContent,
  CardHeader,
  Field,
  FieldLabel,
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui"
import { translate } from "@/services/i18n"
import { useAppDispatch, useAppSelector } from "@/stores"
import { setLocale } from "@/stores/i18n-slice"
import { setTheme } from "@/stores/theme-slice"

export function ProfilePreferences() {
  const dispatch = useAppDispatch()
  const locale = useAppSelector((state) => state.i18n.locale)
  const theme = useAppSelector((state) => state.theme.mode)

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <h2 className="text-lg font-semibold">
          {translate("profile.preferences")}
        </h2>
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="profile-language">
            {translate("profile.language")}
          </FieldLabel>
          <NativeSelect
            id="profile-language"
            className="w-full [&>select]:h-10"
            value={locale}
            onChange={(event) => {
              const value = event.currentTarget.value
              if (value === "vi" || value === "en") dispatch(setLocale(value))
            }}
          >
            <NativeSelectOption value="en" lang="en">
              English
            </NativeSelectOption>
            <NativeSelectOption value="vi" lang="vi">
              Tiếng Việt
            </NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="profile-theme">
            {translate("profile.theme")}
          </FieldLabel>
          <NativeSelect
            id="profile-theme"
            className="w-full [&>select]:h-10"
            value={theme}
            onChange={(event) => {
              const value = event.currentTarget.value
              if (value === "system" || value === "light" || value === "dark") {
                dispatch(setTheme(value))
              }
            }}
          >
            <NativeSelectOption value="system">
              {translate("profile.system")}
            </NativeSelectOption>
            <NativeSelectOption value="light">
              {translate("profile.light")}
            </NativeSelectOption>
            <NativeSelectOption value="dark">
              {translate("profile.dark")}
            </NativeSelectOption>
          </NativeSelect>
        </Field>
      </CardContent>
    </Card>
  )
}
