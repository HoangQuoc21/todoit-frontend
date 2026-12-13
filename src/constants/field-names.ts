export const FIELD_NAMES = {
  EMAIL: "email",
  PASSWORD: "password",
  NAME: "name",
  IMAGE: "image",
  TITLE: "title",
  CONTENT: "content",
  DUE_DATE: "dueDate",
  CATEGORY_ID: "categoryId",
  IS_PUBLIC: "isPublic",
} as const

export type FieldName = (typeof FIELD_NAMES)[keyof typeof FIELD_NAMES]
