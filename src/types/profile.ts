import type { User } from "./user"

export type Profile = Pick<User, "id" | "name" | "email" | "imageUrl">
