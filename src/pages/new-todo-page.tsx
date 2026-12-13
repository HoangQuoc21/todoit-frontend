import { TodoForm } from "@/components/todo-form"
import { TodoPageLayout } from "@/components/todo-page-layout"
import { translate } from "@/services/i18n"

export function NewTodoPage() {
  return (
    <TodoPageLayout title={translate("pages.newTodo")} showBack>
      <TodoForm />
    </TodoPageLayout>
  )
}
