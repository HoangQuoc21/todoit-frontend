import { useQuery } from "@tanstack/react-query"
import { Folder, FolderOpen } from "lucide-react"

import { CategoryEditorDialog } from "@/components/category-editor-dialog"
import { DeleteCategoryDialog } from "@/components/delete-category-dialog"
import { ErrorAlert } from "@/components/error-alert"
import { PageLayout } from "@/components/page-layout"
import { Badge, Button, Card, CardContent, Skeleton } from "@/components/ui"
import { ApiError } from "@/services/api"
import { translate } from "@/services/i18n"
import { categoryListQuery } from "@/services/queries/category-queries"

export function CategoriesPage() {
  const categories = useQuery(categoryListQuery)

  function renderList() {
    if (categories.isPending) {
      return (
        <div
          role="status"
          aria-label={translate("category.loading")}
          className="space-y-2"
        >
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      )
    }

    if (categories.isError) {
      return (
        <div className="space-y-3">
          <ErrorAlert
            message={
              categories.error instanceof ApiError
                ? categories.error.message
                : translate("category.loadFailed")
            }
          />
          <Button
            variant="outline"
            loading={categories.isFetching}
            onClick={() => void categories.refetch()}
          >
            {translate("errors.retry")}
          </Button>
        </div>
      )
    }

    if (!categories.data.length) {
      return (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center gap-2">
            <span className="mb-2 grid size-11 place-items-center rounded-lg bg-muted text-muted-foreground">
              <FolderOpen aria-hidden="true" className="size-5" />
            </span>
            <h2 className="text-base font-semibold">
              {translate("category.emptyTitle")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {translate("category.emptyDescription")}
            </p>
          </CardContent>
        </Card>
      )
    }

    return (
      <ul className="divide-y divide-border overflow-hidden rounded-xl border bg-card text-card-foreground">
        {categories.data.map((category) => (
          <li
            key={category.id}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                <Folder aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 space-y-1">
                <p className="font-medium wrap-break-word">{category.name}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={category.isPublic ? "secondary" : "outline"}>
                    {translate(
                      category.isPublic ? "category.public" : "category.private"
                    )}
                  </Badge>
                  {category.isOwner && (
                    <Badge variant="outline">
                      {translate("category.yours")}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            {category.isOwner && (
              <div className="flex flex-wrap items-center gap-1">
                <CategoryEditorDialog category={category} />
                <DeleteCategoryDialog category={category} />
              </div>
            )}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <PageLayout
      title={translate("pages.categories")}
      backToTodos
      actions={<CategoryEditorDialog />}
    >
      {renderList()}
    </PageLayout>
  )
}
