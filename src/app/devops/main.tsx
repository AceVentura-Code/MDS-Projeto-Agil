import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import DevOps from "./devops";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DevOps />
  </StrictMode>,
);