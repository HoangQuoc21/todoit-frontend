# TodoIt Frontend

TodoIt is a web app for managing tasks. It uses React, TypeScript, Vite, and shadcn/ui and connects to [TodoIt Backend](https://github.com/HoangQuoc21/todoit-backend).

- Create an account, sign in, and sign out.
- Create, edit, complete, and delete tasks with due dates, categories, and image attachments.
- Manage private categories and use public categories.
- Edit your profile, change your avatar, language, or theme, and delete your account.

## Run locally

You need Bun and a running TodoIt backend. To run the backend on the same machine, follow [Running the backend alongside the frontend](DEVELOPMENT.md#running-the-backend-alongside-the-frontend). That setup also requires Docker Compose.

From `todoit-frontend`, install dependencies and create `.env` if it does not exist.

```bash
bun install
[ -f .env ] || cp .env.example .env
```

Set `VITE_API_BASE_URL` in `.env` to an API URL your browser can reach. The example uses port `3000`. Update the URL if your backend runs at a different address or uses a different `BE_PORT`.

```dotenv
VITE_API_BASE_URL=http://localhost:3000
```

```bash
bun run dev
```

Open the URL Vite prints in the terminal, usually `http://localhost:5173`. Sign up to start using the app.

## Check the production build

```bash
bun run lint
bun run build
bun run preview
```

`build` checks TypeScript and writes the production files to `dist/`. `preview` serves those files locally.

See [DEVELOPMENT.md](DEVELOPMENT.md) for development commands, source structure, and a smoke-test checklist.
