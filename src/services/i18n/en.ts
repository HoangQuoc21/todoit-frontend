export const en = {
  auth: {
    name: "Full name",
    email: "Email",
    password: "Password",
    invalidEmail: "Enter a valid email address.",
    nameRequired: "Enter your full name.",
    passwordMinimum: "Use at least %{minimum} characters.",
    submitting: "Submitting…",
    haveAccount: "Already have an account?",
    needAccount: "Need an account?",
    unexpectedError: "Could not submit the form. Please try again.",
  },
  fields: {
    showPassword: "Show password",
    hidePassword: "Hide password",
  },
  pages: {
    signIn: "Sign in",
    signUp: "Sign up",
    todos: "Todos",
    newTodo: "New todo",
    todoDetails: "Todo details",
    categories: "Categories",
    profile: "Profile",
  },
  errors: {
    notFound: {
      title: "404 · Page not found",
      description: "This page could not be found.",
    },
    server: {
      title: "500 · Something went wrong",
      description: "This page could not be displayed.",
    },
    backHome: "Back to home",
    retry: "Try again",
  },
  api: {
    unexpectedResponse: "The server returned an unexpected response.",
    timeout: "The request timed out.",
    unreachable: "Could not connect to the server.",
    requestFailed: "The request failed (HTTP %{status}).",
  },
}
