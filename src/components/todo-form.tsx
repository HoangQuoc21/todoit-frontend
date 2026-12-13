import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import { useEffect, useState, type ChangeEvent } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"

import { ErrorAlert } from "@/components/error-alert"
import { TextField } from "@/components/text-field"
import {
  Button,
  Card,
  CardContent,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  NativeSelect,
  NativeSelectOption,
  Textarea,
  buttonVariants,
} from "@/components/ui"
import { FIELD_NAMES } from "@/constants"
import { createTodoSchema, type TodoFormValues } from "@/schemas"
import {
  ApiError,
  todoApi,
  uploadApi,
  type UpdateTodoInput,
} from "@/services/api"
import { translate } from "@/services/i18n"
import { categoryListQuery } from "@/services/queries/category-queries"
import { todoDetailQuery, todoListQuery } from "@/services/queries/todo-queries"
import type { Todo } from "@/types"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const IMAGE_TYPES = ["image/jpeg", "image/png"]

type PendingImage = {
  file: File
  previewUrl: string
}

type TodoFormProps = {
  todo?: Todo
}

function getDueDateField(dueDate: number | null | undefined) {
  if (dueDate == null) return ""
  const date = dayjs(dueDate)
  return date.isValid() ? date.format("YYYY-MM-DDTHH:mm") : ""
}

export function TodoForm({ todo }: TodoFormProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const categories = useQuery(categoryListQuery)
  const [imageUrl, setImageUrl] = useState(todo?.imageUrl ?? null)
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null)
  const [imageError, setImageError] = useState("")
  const originalDueDate = getDueDateField(todo?.dueDate)
  const originalCategoryId = todo?.category?.id ?? ""
  const {
    register,
    handleSubmit,
    setError,
    formState: { dirtyFields, errors, isSubmitting },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(createTodoSchema()),
    defaultValues: {
      [FIELD_NAMES.TITLE]: todo?.title ?? "",
      [FIELD_NAMES.CONTENT]: todo?.content ?? "",
      [FIELD_NAMES.DUE_DATE]: originalDueDate,
      [FIELD_NAMES.CATEGORY_ID]: originalCategoryId,
    },
  })

  const upload = useMutation({ mutationFn: uploadApi.uploadImage })
  const save = useMutation({
    mutationFn: (input: UpdateTodoInput) => {
      if (todo) return todoApi.update(todo.id, input)
      return todoApi.create({
        title: input.title,
        content: input.content ?? undefined,
        dueDate: input.dueDate ?? undefined,
        categoryId: input.categoryId ?? undefined,
        imageUrl: input.imageUrl,
      })
    },
    onSuccess: async (savedTodo) => {
      queryClient.setQueryData(
        todoDetailQuery(savedTodo.id).queryKey,
        savedTodo
      )
      await queryClient.invalidateQueries({ queryKey: todoListQuery.queryKey })
    },
  })

  useEffect(() => {
    return () => {
      if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl)
    }
  }, [pendingImage])

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ""
    if (!file) return

    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      setImageError(translate("todo.imageInvalid"))
      return
    }

    setImageError("")
    setPendingImage({ file, previewUrl: URL.createObjectURL(file) })
  }

  function removeImage() {
    setPendingImage(null)
    setImageUrl(null)
    setImageError("")
  }

  async function submitTodo({
    title,
    content,
    dueDate,
    categoryId,
  }: TodoFormValues) {
    if (imageError) return

    let nextImageUrl = imageUrl
    if (pendingImage) {
      try {
        nextImageUrl = await upload.mutateAsync(pendingImage.file)
        setImageUrl(nextImageUrl)
        setPendingImage(null)
      } catch (error) {
        setError("root.server", {
          type: "server",
          message:
            error instanceof ApiError
              ? error.message
              : translate("todo.uploadFailed"),
        })
        return
      }
    }

    try {
      const input: UpdateTodoInput = {
        title,
        imageUrl: nextImageUrl ?? undefined,
      }

      if (!todo || dirtyFields.content) {
        input.content = content || null
      }

      if (!todo || dirtyFields.dueDate) {
        input.dueDate = dueDate ? new Date(dueDate).getTime() : null
      }

      if (!todo || dirtyFields.categoryId) {
        input.categoryId = categoryId || null
      }

      await save.mutateAsync(input)
      void navigate("/todos", { replace: true })
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.server", {
          type: "server",
          message: translate("todo.saveFailed"),
        })
        return
      }

      let hasFieldError = false
      for (const { path, msg } of error.errors) {
        if (
          typeof msg === "string" &&
          (path === FIELD_NAMES.TITLE ||
            path === FIELD_NAMES.CONTENT ||
            path === FIELD_NAMES.DUE_DATE ||
            path === FIELD_NAMES.CATEGORY_ID)
        ) {
          setError(path, { type: "server", message: msg })
          hasFieldError = true
        }
      }

      if (!hasFieldError) {
        setError("root.server", { type: "server", message: error.message })
      }
    }
  }

  function renderCategory() {
    const items = categories.data ?? []
    const existingCategory = todo?.category
    const missingCategory =
      existingCategory && !items.some(({ id }) => id === existingCategory.id)

    return (
      <Field data-invalid={Boolean(errors.categoryId)}>
        <FieldLabel htmlFor={FIELD_NAMES.CATEGORY_ID}>
          {translate("todo.category")}
        </FieldLabel>
        <NativeSelect
          id={FIELD_NAMES.CATEGORY_ID}
          {...register(FIELD_NAMES.CATEGORY_ID)}
          className="w-full [&>select]:h-10"
          disabled={!categories.isSuccess || isSubmitting}
          aria-invalid={Boolean(errors.categoryId)}
          aria-describedby={
            errors.categoryId ? "todo-category-error" : undefined
          }
        >
          <NativeSelectOption value="">
            {translate(
              categories.isPending
                ? "todo.categoriesLoading"
                : "todo.noCategory"
            )}
          </NativeSelectOption>
          {missingCategory && (
            <NativeSelectOption value={existingCategory.id}>
              {existingCategory.name}
            </NativeSelectOption>
          )}
          {items.map(({ id, name }) => (
            <NativeSelectOption key={id} value={id}>
              {name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {errors.categoryId && (
          <FieldError id="todo-category-error">
            {errors.categoryId.message}
          </FieldError>
        )}
        {categories.isError && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{translate("todo.categoriesFailed")}</span>
            <Button
              type="button"
              size="xs"
              variant="outline"
              loading={categories.isFetching}
              onClick={() => void categories.refetch()}
            >
              {translate("errors.retry")}
            </Button>
          </div>
        )}
      </Field>
    )
  }

  function renderFields() {
    return (
      <FieldGroup className="gap-5">
        <TextField
          id={FIELD_NAMES.TITLE}
          {...register(FIELD_NAMES.TITLE)}
          label={translate("todo.title")}
          className="h-10"
          readOnly={isSubmitting}
          error={errors.title?.message}
          required
        />
        <Field data-invalid={Boolean(errors.content)}>
          <FieldLabel htmlFor={FIELD_NAMES.CONTENT}>
            {translate("todo.content")}
          </FieldLabel>
          <Textarea
            id={FIELD_NAMES.CONTENT}
            {...register(FIELD_NAMES.CONTENT)}
            className="min-h-28"
            readOnly={isSubmitting}
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? "todo-content-error" : undefined}
          />
          {errors.content && (
            <FieldError id="todo-content-error">
              {errors.content.message}
            </FieldError>
          )}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id={FIELD_NAMES.DUE_DATE}
            {...register(FIELD_NAMES.DUE_DATE)}
            label={translate("todo.dueDate")}
            type="datetime-local"
            className="h-10"
            readOnly={isSubmitting}
            error={errors.dueDate?.message}
          />
          {renderCategory()}
        </div>
      </FieldGroup>
    )
  }

  function renderImage() {
    const previewUrl = pendingImage?.previewUrl ?? imageUrl

    return (
      <Field className="border-t pt-5" data-invalid={Boolean(imageError)}>
        <FieldLabel htmlFor={FIELD_NAMES.IMAGE}>
          {translate("todo.image")}
        </FieldLabel>
        <Input
          id={FIELD_NAMES.IMAGE}
          type="file"
          accept=".jpg,.jpeg,.png"
          className="h-10"
          disabled={isSubmitting}
          onChange={selectImage}
          aria-invalid={Boolean(imageError)}
          aria-describedby={imageError ? "todo-image-error" : "todo-image-help"}
        />
        <FieldDescription id="todo-image-help">
          {translate("todo.imageHelp")}
        </FieldDescription>
        {imageError && (
          <FieldError id="todo-image-error">{imageError}</FieldError>
        )}
        {previewUrl && (
          <img
            src={previewUrl}
            alt={translate("todo.imagePreview")}
            className="mt-2 max-h-52 w-fit max-w-full rounded-md border bg-muted object-contain"
          />
        )}
        {(previewUrl || imageError) && (
          <Button
            type="button"
            variant="outline"
            className="mt-1 self-start"
            disabled={isSubmitting}
            onClick={removeImage}
          >
            {translate("todo.removeImage")}
          </Button>
        )}
      </Field>
    )
  }

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardContent>
        <form
          className="space-y-6"
          aria-busy={isSubmitting}
          noValidate
          onSubmit={handleSubmit(submitTodo)}
        >
          <ErrorAlert message={errors.root?.server?.message} />
          {renderFields()}
          {renderImage()}
          <div className="flex flex-wrap justify-end gap-2">
            <Link
              to="/todos"
              className={buttonVariants({ variant: "outline" })}
            >
              {translate("common.cancel")}
            </Link>
            <Button
              type="submit"
              loading={isSubmitting}
              loadingText={translate(
                upload.isPending ? "todo.uploading" : "common.saving"
              )}
              disabled={Boolean(imageError)}
            >
              {translate(todo ? "common.save" : "todo.create")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
