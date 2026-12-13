import { useEffect } from "react"
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router"

import { ErrorBoundary } from "@/components/error-boundary"
import {
  CategoriesPage,
  NewTodoPage,
  NotFoundPage,
  ProfilePage,
  ServerErrorPage,
  SignInPage,
  SignUpPage,
  TodoDetailPage,
  TodosPage,
} from "@/pages"
import { useAppSelector } from "@/stores"

export function App() {
  const accessToken = useAppSelector((state) => state.auth.accessToken)
  const location = useLocation()
  const locale = useAppSelector((state) => state.i18n.locale)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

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
          <Route path="/todos" element={<TodosPage />} />
          <Route path="/todos/new" element={<NewTodoPage />} />
          <Route path="/todos/:todoId" element={<TodoDetailPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
