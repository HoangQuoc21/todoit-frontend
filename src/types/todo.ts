import type { Category } from "./category"

export type Todo = {
  id: string
  title: string
  content: string | null
  imageUrl: string | null
  dueDate: number | null
  isCompleted: boolean
  category: Category | null
}
