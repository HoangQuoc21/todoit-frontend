import { Link } from "react-router"

import { Button, buttonVariants } from "@/components/ui/button"
import { translate } from "@/services/i18n"

export function ServerErrorPage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">
        {translate("errors.server.title")}
      </h1>
      <p className="text-sm text-muted-foreground">
        {translate("errors.server.description")}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => window.location.reload()}>
          {translate("errors.retry")}
        </Button>
        <Link to="/" className={buttonVariants({ variant: "outline" })}>
          {translate("errors.backHome")}
        </Link>
      </div>
    </main>
  )
}
