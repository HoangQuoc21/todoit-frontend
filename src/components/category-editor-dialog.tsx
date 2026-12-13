import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Pencil, Plus } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

import { ErrorAlert } from "@/components/error-alert"
import { TextField } from "@/components/text-field"
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Switch,
} from "@/components/ui"
import { FIELD_NAMES } from "@/constants"
import { createCategorySchema } from "@/schemas"
import { ApiError, categoryApi, type CategoryInput } from "@/services/api"
import { translate } from "@/services/i18n"
import { categoryListQuery } from "@/services/queries/category-queries"
import { todoQueryKey } from "@/services/queries/todo-queries"
import type { Category } from "@/types"

export function CategoryEditorDialog({ category }: { category?: Category }) {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const {
    control,
    handleSubmit,
    register,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryInput>({
    resolver: zodResolver(createCategorySchema()),
    defaultValues: { name: "", isPublic: false },
  })
  const save = useMutation({
    mutationFn: (input: CategoryInput) =>
      category
        ? categoryApi.update(category.id, input)
        : categoryApi.create(input),
    onSuccess: async () => {
      const refresh = [
        queryClient.invalidateQueries({ queryKey: categoryListQuery.queryKey }),
      ]
      if (category) {
        refresh.push(queryClient.invalidateQueries({ queryKey: todoQueryKey }))
      }
      await Promise.all(refresh)
    },
  })
  const title = translate(category ? "category.edit" : "category.create")

  function changeOpen(open: boolean) {
    if (isSubmitting) return
    if (open) {
      reset({
        name: category?.name ?? "",
        isPublic: category?.isPublic ?? false,
      })
    }
    setIsOpen(open)
  }

  async function submitCategory(input: CategoryInput) {
    try {
      await save.mutateAsync(input)
      setIsOpen(false)
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.server", {
          type: "server",
          message: translate("category.saveFailed"),
        })
        return
      }

      let hasFieldError = false
      for (const { path, msg } of error.errors) {
        if (
          (path === FIELD_NAMES.NAME || path === FIELD_NAMES.IS_PUBLIC) &&
          typeof msg === "string"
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

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger
        render={
          <Button
            variant={category ? "ghost" : "default"}
            size={category ? "sm" : "default"}
          />
        }
        aria-label={category ? `${title}: ${category.name}` : undefined}
      >
        {category ? (
          <Pencil aria-hidden="true" data-icon="inline-start" />
        ) : (
          <Plus aria-hidden="true" data-icon="inline-start" />
        )}
        {title}
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {translate(
              category
                ? "category.editDescription"
                : "category.createDescription"
            )}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          noValidate
          aria-busy={isSubmitting}
          onSubmit={handleSubmit(submitCategory)}
        >
          <ErrorAlert message={errors.root?.server?.message} />
          <TextField
            id={FIELD_NAMES.NAME}
            {...register(FIELD_NAMES.NAME)}
            label={translate("category.name")}
            className="h-10"
            readOnly={isSubmitting}
            error={errors.name?.message}
            required
          />
          <Controller
            control={control}
            name={FIELD_NAMES.IS_PUBLIC}
            render={({ field, fieldState }) => (
              <Field
                orientation="horizontal"
                data-invalid={Boolean(fieldState.error)}
                className="justify-between"
              >
                <div className="space-y-1">
                  <FieldLabel htmlFor={FIELD_NAMES.IS_PUBLIC}>
                    {translate("category.public")}
                  </FieldLabel>
                  <FieldDescription id="category-public-hint">
                    {translate("category.publicHint")}
                  </FieldDescription>
                  {fieldState.error && (
                    <FieldError id="category-public-error">
                      {fieldState.error.message}
                    </FieldError>
                  )}
                </div>
                <Switch
                  id={FIELD_NAMES.IS_PUBLIC}
                  ref={field.ref}
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldState.error)}
                  aria-describedby={
                    fieldState.error
                      ? "category-public-hint category-public-error"
                      : "category-public-hint"
                  }
                />
              </Field>
            )}
          />
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" disabled={isSubmitting} />}
            >
              {translate("common.cancel")}
            </DialogClose>
            <Button
              type="submit"
              loading={isSubmitting}
              loadingText={translate("common.saving")}
            >
              {translate(category ? "common.save" : "category.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
