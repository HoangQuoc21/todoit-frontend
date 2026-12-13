import { Link } from "react-router"

import { buttonVariants } from "@/components/ui/button"
import { translate } from "@/services/i18n"

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">
        {translate("errors.notFound.title")}
      </h1>
      <p className="text-sm text-muted-foreground">
        {translate("errors.notFound.description")}
      </p>
      <Link to="/" className={buttonVariants()}>
        {translate("errors.backHome")}
      </Link>
    </main>
  )
}
