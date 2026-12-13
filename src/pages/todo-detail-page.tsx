import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import { useNavigate, useParams } from "react-router"

import { ErrorAlert } from "@/components/error-alert"
import { TodoForm } from "@/components/todo-form"
import { TodoPageLayout } from "@/components/todo-page-layout"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Skeleton,
} from "@/components/ui"
import { ApiError, todoApi } from "@/services/api"
import { translate } from "@/services/i18n"
import { todoDetailQuery, todoListQuery } from "@/services/queries/todo-queries"

import { NotFoundPage } from "./not-found-page"

function DeleteTodo({ id }: { id: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const remove = useMutation({
    mutationFn: () => todoApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoListQuery.queryKey })
      void navigate("/todos", { replace: true })
      queryClient.removeQueries({
        queryKey: todoDetailQuery(id).queryKey,
        exact: true,
      })
    },
  })

  function changeOpen(open: boolean) {
    if (remove.isPending) return
    if (open) remove.reset()
    setIsOpen(open)
  }

  let deleteError: string | undefined
  if (remove.error) {
    deleteError =
      remove.error instanceof ApiError
        ? remove.error.message
        : translate("todo.deleteFailed")
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={changeOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2 aria-hidden="true" data-icon="inline-start" />
        {translate("todo.delete")}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{translate("todo.deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {translate("todo.deleteDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorAlert message={deleteError} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>
            {translate("todo.cancel")}
          </AlertDialogCancel>
          <Button
            variant="destructive"
            loading={remove.isPending}
            loadingText={translate("todo.deleting")}
            onClick={() => remove.mutate()}
          >
            {translate("todo.delete")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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
      <TodoPageLayout title={translate("pages.todoDetails")} showBack>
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
              onClick={() => void query.refetch()}
            >
              {translate("errors.retry")}
            </Button>
          </div>
        )}
      </TodoPageLayout>
    )
  }

  const todo = query.data

  return (
    <TodoPageLayout
      title={translate("pages.todoDetails")}
      showBack
      actions={<DeleteTodo id={todo.id} />}
    >
      <TodoForm key={todo.id} todo={todo} />
    </TodoPageLayout>
  )
}
