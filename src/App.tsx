import { Navigate, Outlet, Route, Routes, useLocation } from "react-router"

import { ErrorBoundary } from "@/components/error-boundary"
import {
  NotFoundPage,
  PlaceholderPage,
  ServerErrorPage,
  SignInPage,
  SignUpPage,
} from "@/pages"
import { useAppSelector } from "@/stores"

export function App() {
  const accessToken = useAppSelector((state) => state.auth.accessToken)
  const location = useLocation()

  return (
    <ErrorBoundary key={location.key} fallback={<ServerErrorPage />}>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate to={accessToken ? "/todos" : "/sign-in"} replace />
          }
        />
        <Route
          element={accessToken ? <Navigate to="/todos" replace /> : <Outlet />}
        >
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
        </Route>
        <Route
          element={
            accessToken ? <Outlet /> : <Navigate to="/sign-in" replace />
          }
        >
          <Route
            path="/todos"
            element={<PlaceholderPage title="pages.todos" />}
          />
          <Route
            path="/todos/new"
            element={<PlaceholderPage title="pages.newTodo" />}
          />
          <Route
            path="/todos/:todoId"
            element={<PlaceholderPage title="pages.todoDetails" />}
          />
          <Route
            path="/categories"
            element={<PlaceholderPage title="pages.categories" />}
          />
          <Route
            path="/profile"
            element={<PlaceholderPage title="pages.profile" />}
          />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
