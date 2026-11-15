import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Site from "./Site";
import "./index.css";

// Ponto de entrada único: todas as páginas (ver routes.tsx) são mostradas pelo Site, sem recarregar.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Site />
  </StrictMode>,
);
