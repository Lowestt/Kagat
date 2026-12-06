import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import "./index.css"
import App from "./App.tsx"
import { LocationProvider } from "@/lib/location"
import { ThemeProvider } from "@/lib/theme"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <LocationProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </LocationProvider>
    </ThemeProvider>
  </StrictMode>,
)
