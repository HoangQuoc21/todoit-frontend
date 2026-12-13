import { ArrowLeft, UserRound } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { buttonVariants } from "@/components/ui"
import { translate } from "@/services/i18n"

type PageLayoutProps = {
  title: string
  children: ReactNode
  actions?: ReactNode
  backToTodos?: boolean
}

export function PageLayout({
  title,
  children,
  actions,
  backToTodos = false,
}: PageLayoutProps) {
  return (
    <main className="min-h-svh bg-muted/35 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-5">
        <header className="space-y-3">
          {backToTodos && (
            <Link
              to="/todos"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "-ml-2",
              })}
            >
              <ArrowLeft aria-hidden="true" data-icon="inline-start" />
              {translate("todo.back")}
            </Link>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {title}
              </h1>
              <Link
                to="/profile"
                className={buttonVariants({ variant: "outline" })}
              >
                <UserRound aria-hidden="true" data-icon="inline-start" />
                {translate("pages.profile")}
              </Link>
            </div>

            {actions}
          </div>
        </header>
        {children}
      </div>
    </main>
  )
}
