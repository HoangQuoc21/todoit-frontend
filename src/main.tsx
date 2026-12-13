import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import { BrowserRouter } from "react-router"
import { PersistGate } from "redux-persist/integration/react"

import "./index.css"
import App from "./App.tsx"
import { SessionQueryProvider } from "@/components/session-query-provider"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { persistor, store } from "@/stores"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <SessionQueryProvider>
          <BrowserRouter>
            <ThemeProvider>
              <App />
            </ThemeProvider>
          </BrowserRouter>
        </SessionQueryProvider>
      </PersistGate>
    </Provider>
  </StrictMode>
)
