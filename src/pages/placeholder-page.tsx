import { translate, type TranslationKey } from "@/services/i18n"

export function PlaceholderPage({ title }: { title: TranslationKey }) {
  return (
    <main className="mx-auto min-h-svh max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">{translate(title)}</h1>
    </main>
  )
}
