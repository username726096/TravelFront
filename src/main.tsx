import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { LenisProvider } from "./components/lenis"
import { Provider } from "react-redux"
import store from "./Query/Store/Store.ts"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LenisProvider>
       <Provider store={store}>
      <App />
      </Provider>
    </LenisProvider>
  </StrictMode>
);

