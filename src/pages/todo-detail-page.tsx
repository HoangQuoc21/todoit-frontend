import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import { DeleteDialog } from "@/components/delete-dialog"
import { ErrorAlert } from "@/components/error-alert"
import { TodoForm } from "@/components/todo-form"
import { PageLayout } from "@/components/page-layout"
import { Button, Skeleton } from "@/components/ui"
import { ApiError, todoApi } from "@/services/api"
import { translate } from "@/services/i18n"
import { todoDetailQuery, todoListQuery } from "@/services/queries/todo-queries"

import { NotFoundPage } from "./not-found-page"

function DeleteTodo({ id }: { id: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function afterDeletion() {
    await queryClient.invalidateQueries({ queryKey: todoListQuery.queryKey })
    navigate("/todos", { replace: true })
    queryClient.removeQueries({
      queryKey: todoDetailQuery(id).queryKey,
      exact: true,
    })
  }

  return (
    <DeleteDialog
      label={translate("todo.delete")}
      title={translate("todo.deleteTitle")}
      description={translate("todo.deleteDescription")}
      errorMessage={translate("todo.deleteFailed")}
      onDelete={() => todoApi.remove(id)}
      onDeleted={afterDeletion}
    />
  )
}

export function TodoDetailPage() {
  const { todoId = "" } = useParams()
  const query = useQuery({ ...todoDetailQuery(todoId), enabled: todoId !== "" })

  if (
    !todoId ||
    (query.error instanceof ApiError && query.error.status === 404)
  ) {
    return <NotFoundPage />
  }

  if (!query.data) {
    return (
      <PageLayout title={translate("pages.todoDetails")} backToTodos>
        {query.isPending ? (
          <Skeleton
            className="h-60"
            aria-label={translate("todo.loading")}
            role="status"
          />
        ) : (
          <div className="space-y-3">
            <ErrorAlert
              message={
                query.error instanceof ApiError
                  ? query.error.message
                  : translate("todo.detailLoadFailed")
              }
            />
            <Button
              variant="outline"
              loading={query.isFetching}
              onClick={() => query.refetch()}
            >
              {translate("errors.retry")}
            </Button>
          </div>
        )}
      </PageLayout>
    )
  }

  const todo = query.data

  return (
    <PageLayout
      title={translate("pages.todoDetails")}
      backToTodos
      actions={<DeleteTodo id={todo.id} />}
    >
      <TodoForm key={todo.id} todo={todo} />
    </PageLayout>
  )
}
