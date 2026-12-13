import { CircleAlert } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui"

type ErrorAlertProps = {
  message?: string
}

export function ErrorAlert({ message }: ErrorAlertProps) {
  if (!message) return null

  return (
    <Alert variant="destructive">
      <CircleAlert aria-hidden="true" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
