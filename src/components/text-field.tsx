import { Eye, EyeOff } from "lucide-react"
import { useState, type ComponentProps } from "react"

import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
} from "@/components/ui"
import { cn } from "@/lib/utils"
import { translate } from "@/services/i18n"

type TextFieldProps = ComponentProps<typeof Input> & {
  id: string
  label: string
  description?: string
  error?: string
}

export function TextField(props: TextFieldProps) {
  const { id, label, description, error, type, className, disabled, ...rest } =
    props
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === "password"

  const descriptionId = description ? `${id}-description` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ")

  const input = (
    <Input
      {...rest}
      id={id}
      type={isPassword && showPassword ? "text" : type}
      className={cn(className, isPassword && "pe-10")}
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
    />
  )

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {isPassword ? (
        <div className="relative">
          {input}
          <div className="absolute inset-y-0 inset-e-1 flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-controls={id}
              aria-label={translate(
                showPassword ? "fields.hidePassword" : "fields.showPassword"
              )}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      ) : (
        input
      )}
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  )
}
