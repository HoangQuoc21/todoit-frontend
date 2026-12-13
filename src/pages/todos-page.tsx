import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  CalendarClock,
  ChevronRight,
  Folder,
  ListTodo,
  Plus,
} from "lucide-react"
import { Link } from "react-router"

import { ErrorAlert } from "@/components/error-alert"
import { PageLayout } from "@/components/page-layout"
import {
  Button,
  Card,
  CardContent,
  Checkbox,
  Skeleton,
  buttonVariants,
} from "@/components/ui"
import { cn } from "@/lib/utils"
import { ApiError, todoApi } from "@/services/api"
import { translate } from "@/services/i18n"
import { todoDetailQuery, todoListQuery } from "@/services/queries/todo-queries"
import { useAppSelector } from "@/stores"

export function TodosPage() {
  const locale = useAppSelector((state) => state.i18n.locale)
  const queryClient = useQueryClient()
  const todos = useQuery(todoListQuery)
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  })

  const completion = useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) =>
      todoApi.setCompleted(id, isCompleted),
    onSuccess: async (todo) => {
      queryClient.setQueryData(todoDetailQuery(todo.id).queryKey, todo)
      await queryClient.invalidateQueries({ queryKey: todoListQuery.queryKey })
    },
  })

  function renderList() {
    if (todos.isPending) {
      return (
        <div
          role="status"
          aria-label={translate("todo.loading")}
          className="space-y-2"
        >
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      )
    }

    if (!todos.data) {
      return (
        <div className="space-y-3">
          <ErrorAlert
            message={
              todos.error instanceof ApiError
                ? todos.error.message
                : translate("todo.loadFailed")
            }
          />
          <Button
            variant="outline"
            loading={todos.isFetching}
            onClick={() => void todos.refetch()}
          >
            {translate("errors.retry")}
          </Button>
        </div>
      )
    }

    if (!todos.data.items.length) {
      return (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center gap-2">
            <span className="mb-2 grid size-11 place-items-center rounded-lg bg-muted text-muted-foreground">
              <ListTodo aria-hidden="true" className="size-5" />
            </span>
            <h2 className="text-base font-semibold">
              {translate("todo.emptyTitle")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {translate("todo.emptyDescription")}
            </p>
          </CardContent>
        </Card>
      )
    }

    return (
      <ul className="divide-y divide-border overflow-hidden rounded-xl border bg-card text-card-foreground">
        {todos.data.items.map((todo) => {
          const dueDate = todo.dueDate === null ? null : new Date(todo.dueDate)
          const dueLabel =
            dueDate && Number.isFinite(dueDate.getTime())
              ? dateFormatter.format(dueDate)
              : null

          return (
            <li
              key={todo.id}
              className="flex items-center gap-3 px-3 sm:gap-4 sm:px-5"
            >
              <Checkbox
                checked={todo.isCompleted}
                disabled={completion.isPending}
                aria-label={translate(
                  todo.isCompleted ? "todo.reopen" : "todo.complete",
                  { title: todo.title }
                )}
                onCheckedChange={(checked) =>
                  completion.mutate({ id: todo.id, isCompleted: checked })
                }
              />
              <Link
                to={`/todos/${encodeURIComponent(todo.id)}`}
                className="group flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-2 py-3 outline-none hover:bg-muted/45 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="min-w-0 space-y-1">
                  <span
                    className={cn(
                      "block font-medium wrap-break-word",
                      todo.isCompleted && "text-muted-foreground line-through"
                    )}
                  >
                    {todo.title}
                  </span>
                  {(todo.category || dueLabel) && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {todo.category && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5">
                          {todo.category.name}
                        </span>
                      )}
                      {dueLabel && (
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock
                            aria-hidden="true"
                            className="size-3.5"
                          />
                          {dueLabel}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    )
  }

  let completionError: string | undefined
  if (completion.error) {
    completionError =
      completion.error instanceof ApiError
        ? completion.error.message
        : translate("todo.completionFailed")
  }

  return (
    <PageLayout
      title={translate("pages.todos")}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link
            to="/categories"
            className={buttonVariants({ variant: "outline" })}
          >
            <Folder aria-hidden="true" data-icon="inline-start" />
            {translate("pages.categories")}
          </Link>
          <Link to="/todos/new" className={buttonVariants()}>
            <Plus aria-hidden="true" data-icon="inline-start" />
            {translate("todo.new")}
          </Link>
        </div>
      }
    >
      <ErrorAlert message={completionError} />
      {renderList()}
    </PageLayout>
  )
}
