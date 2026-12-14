# TodoIt Development

This guide records the commands and architecture decisions used to build the TodoIt MVP. See [README.md](README.md) to set up the frontend for the first time.

## Running the backend alongside the frontend

Keep `todoit-frontend` and `todoit-backend` in the same parent directory. In a separate terminal, start from the frontend directory and set up the backend.

```bash
cd ../todoit-backend
bun install
[ -f .env ] || cp .env.sample .env
```

Fill in the backend `.env` using the Local Development Guide in [TodoIt Backend](https://github.com/HoangQuoc21/todoit-backend). Set `BE_PORT=3000` to match the frontend's `.env.example`. Image uploads require valid Cloudinary settings in the backend.

```bash
docker compose up -d --wait mongodb
bun start:dev
```

MongoDB runs as replica set `rs0`. Compose waits for a writable primary, and the initialization script seeds six public categories on a fresh data volume. With the backend on port `3000`, browse the API docs at `http://localhost:3000/api-docs`.

To run both the API and MongoDB in Docker, use these commands from `todoit-backend`.

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f backend-server mongodb
```

## Updating the production frontend

Follow the [production setup](README.md#run-in-production-with-docker) on the VPS first. To update an existing deployment, run the script from the frontend checkout.

```bash
./deploy.sh
```

The script pulls the tracked branch with `git pull --ff-only`, checks the Compose configuration, builds the image, and waits for the new container to become healthy. The current container keeps serving while the image builds.

The origin is `http://127.0.0.1:8080` by default. To use another port, set `FE_PORT` in the VPS frontend `.env`, run `docker compose up -d --wait`, and update your reverse proxy's origin address. To change `VITE_API_BASE_URL`, update `.env` and run `docker compose up -d --build --wait`. Vite embeds the API URL when it builds the frontend.

Check the container and its logs from the frontend checkout.

```bash
docker compose ps
docker compose logs -f frontend
```

## Frontend commands

| Command | Purpose |
| --- | --- |
| `bun install` | Install dependencies after cloning or updating `bun.lock`. |
| `bun install --frozen-lockfile` | Install the locked versions and fail if `package.json` and `bun.lock` disagree. |
| `bun run dev` | Start Vite with hot reload. |
| `bun run compile` | Check TypeScript across the referenced projects. |
| `bun run lint` | Run ESLint. |
| `bun run format` | Format TypeScript and TSX files with Prettier. |
| `bun run build` | Check TypeScript and generate `dist/`. |
| `bun run preview` | Serve the production build locally. |

Use `bun add`, `bun add -d`, and `bun remove` to manage dependencies. Commit `package.json` and `bun.lock` together when both change.

Use the installed shadcn CLI to preview changes before adding a UI primitive.

```bash
bunx --no-install shadcn add button --dry-run
```

Replace `button` with the component you need and omit `--dry-run` to generate it. Primitives live in `src/components/ui`. Add an export to the [UI barrel](src/components/ui/index.ts) when the component should be available through `@/components/ui`. Review the diff before overwriting customized primitives, such as the [Button](src/components/ui/button.tsx) with its loading state.

## Source structure

The frontend is organized by layer. Reuse the existing libraries for common tasks and keep feature-specific logic near the page or component that uses it.

| Location | Responsibility |
| --- | --- |
| [App.tsx](src/App.tsx) and [pages](src/pages) | Route definitions, authentication guards, and page composition. |
| [components](src/components) and [hooks](src/hooks) | Reusable UI, dialogs, forms, and image attachments. |
| [schemas](src/schemas), [constants](src/constants), and [types](src/types) | Zod schemas, field names, constants, and shared types. |
| [services/api](src/services/api) | The Apisauce client, endpoint calls, and typed `ApiError` responses. |
| [services/queries](src/services/queries) | TanStack Query keys and options. |
| [stores](src/stores/index.ts) | Redux Toolkit and Redux Persist for the session, language, and theme. |
| [services/i18n](src/services/i18n) | Vietnamese and English dictionaries and typed keys for `translate()`. |

- `/sign-in` and `/sign-up` are public. `/todos`, `/todos/new`, `/todos/:todoId`, `/categories`, and `/profile` require a session. Unknown routes show a 404 page, and render errors show a 500 page. API errors appear on the relevant page or form.
- The API client reads the bearer token from Redux. If a request using the current token receives a `401`, the app clears the session and redirects to sign-in. TanStack Query uses a separate cache for each session.
- Forms use React Hook Form and Zod. [setFormError](src/lib/set-form-error.ts) maps backend validation errors to fields or shows a form-level message. Task, category, and account deletion share the same [confirmation dialog](src/components/delete-dialog.tsx).
- Update both `vi.ts` and `en.ts` when adding a translation. Vietnamese is the default, and Redux Persist restores the saved language on reload.

## Smoke-test checklist

Run `bun run lint` and `bun run build` before merging changes into the main branch. Test the affected flows against the real backend when changing API integration.

1. Sign up, sign in, reload a protected page, and sign out.
2. Create and edit a task. Change its completion status, clear its description, due date, or category, and try attaching an image.
3. Create, edit, and delete a private category. Assign a public category to a task.
4. Update your profile and try an email address already in use. Change the language and theme, then reload to check that both preferences persist.
5. Use a test account to cancel and confirm account deletion. After confirmation succeeds, the app returns to sign-in. Public categories transfer to the system owner so other accounts' tasks can still use them.

## Troubleshooting

- If the app reports a missing `VITE_API_BASE_URL`, check the frontend's `.env` and restart Vite. If you change the API URL for a preview build, run `bun run build` again before `bun run preview`.
- If the backend reports `not primary`, run `docker compose up -d --wait mongodb` in the backend repo. If MongoDB is still unavailable, inspect `docker compose logs mongodb`.
