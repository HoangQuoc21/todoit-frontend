export const FIELD_NAMES = {
  EMAIL: "email",
  PASSWORD: "password",
  NAME: "name",
  IMAGE: "image",
} as const

export type FieldName = (typeof FIELD_NAMES)[keyof typeof FIELD_NAMES]
