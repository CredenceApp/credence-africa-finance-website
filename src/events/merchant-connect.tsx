import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import MerchantConnect from "./MerchantConnect"
import "./merchant-connect.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MerchantConnect />
  </StrictMode>,
)
