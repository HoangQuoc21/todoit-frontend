import { zodResolver } from "@hookform/resolvers/zod"
import { ListTodo } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"

import { ErrorAlert } from "@/components/error-alert"
import { TextField } from "@/components/text-field"
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  FieldGroup,
} from "@/components/ui"
import { FIELD_NAMES } from "@/constants"
import {
  MIN_PASSWORD_LENGTH,
  createAuthSchema,
  type AuthFormValues,
} from "@/schemas"
import { ApiError } from "@/services/api"
import { translate } from "@/services/i18n"
import { signIn, signUp, useAppDispatch } from "@/stores"

type AuthFormProps = {
  mode: "sign-in" | "sign-up"
}

export function AuthForm(props: AuthFormProps) {
  const { mode } = props

  const dispatch = useAppDispatch()
  const isSignUp = mode === "sign-up"
  const title = translate(isSignUp ? "pages.signUp" : "pages.signIn")
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(createAuthSchema(isSignUp)),
    defaultValues: {
      [FIELD_NAMES.EMAIL]: "",
      [FIELD_NAMES.PASSWORD]: "",
      ...(isSignUp ? { [FIELD_NAMES.NAME]: "" } : {}),
    },
  })

  const submissionError = errors.root?.server?.message

  async function submitAuth({ name, email, password }: AuthFormValues) {
    try {
      if (name === undefined) {
        await dispatch(signIn({ email, password }))
      } else {
        await dispatch(signUp({ name, email, password }))
      }
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.server", {
          type: "server",
          message: translate("auth.unexpectedError"),
        })
        return
      }

      const fieldsWithErrors = new Set<keyof AuthFormValues>()
      for (const { path, msg } of error.errors) {
        if (
          typeof msg === "string" &&
          (path === FIELD_NAMES.EMAIL ||
            path === FIELD_NAMES.PASSWORD ||
            (isSignUp && path === FIELD_NAMES.NAME)) &&
          !fieldsWithErrors.has(path)
        ) {
          fieldsWithErrors.add(path)
          setError(path, { type: "server", message: msg })
        }
      }

      if (fieldsWithErrors.size === 0) {
        setError("root.server", { type: "server", message: error.message })
      }
    }
  }

  const renderLogo = () => {
    return (
      <div className="flex items-center justify-center gap-2.5 font-semibold">
        <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
          <ListTodo aria-hidden="true" className="size-5" />
        </span>
        TodoIt
      </div>
    )
  }

  function renderHeader() {
    return (
      <CardHeader>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      </CardHeader>
    )
  }

  function renderFields() {
    return (
      <FieldGroup className="gap-4">
        {isSignUp && (
          <TextField
            id={FIELD_NAMES.NAME}
            {...register(FIELD_NAMES.NAME)}
            label={translate("auth.name")}
            autoComplete="name"
            className="h-10"
            readOnly={isSubmitting}
            error={errors[FIELD_NAMES.NAME]?.message}
            required
          />
        )}
        <TextField
          id={FIELD_NAMES.EMAIL}
          {...register(FIELD_NAMES.EMAIL)}
          label={translate("auth.email")}
          type="email"
          autoComplete="username"
          className="h-10"
          readOnly={isSubmitting}
          error={errors[FIELD_NAMES.EMAIL]?.message}
          required
        />
        <TextField
          id={FIELD_NAMES.PASSWORD}
          {...register(FIELD_NAMES.PASSWORD)}
          label={translate("auth.password")}
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          description={
            isSignUp
              ? translate("auth.passwordMinimum", {
                  minimum: MIN_PASSWORD_LENGTH,
                })
              : undefined
          }
          className="h-10"
          readOnly={isSubmitting}
          error={errors[FIELD_NAMES.PASSWORD]?.message}
          required
        />
      </FieldGroup>
    )
  }

  function renderBody() {
    return (
      <CardContent>
        <form
          aria-busy={isSubmitting}
          className="space-y-5"
          noValidate
          onSubmit={handleSubmit(submitAuth)}
        >
          <ErrorAlert message={submissionError} />

          {renderFields()}

          <Button
            type="submit"
            className="h-10 w-full"
            loading={isSubmitting}
            loadingText={translate("auth.submitting")}
          >
            {title}
          </Button>
        </form>
      </CardContent>
    )
  }

  function renderFooter() {
    return (
      <CardFooter className="flex-wrap justify-center gap-x-1.5 gap-y-1">
        <span className="text-muted-foreground">
          {translate(isSignUp ? "auth.haveAccount" : "auth.needAccount")}
        </span>
        <Link
          to={isSignUp ? "/sign-in" : "/sign-up"}
          className="rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {translate(isSignUp ? "pages.signIn" : "pages.signUp")}
        </Link>
      </CardFooter>
    )
  }

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-sm space-y-5">
        {renderLogo()}
        <Card className="[--card-spacing:--spacing(6)]">
          {renderHeader()}
          {renderBody()}
          {renderFooter()}
        </Card>
      </div>
    </main>
  )
}
