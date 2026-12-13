import { TodoForm } from "@/components/todo-form"
import { PageLayout } from "@/components/page-layout"
import { translate } from "@/services/i18n"

export function NewTodoPage() {
  return (
    <PageLayout title={translate("pages.newTodo")} backToTodos>
      <TodoForm />
    </PageLayout>
  )
}
