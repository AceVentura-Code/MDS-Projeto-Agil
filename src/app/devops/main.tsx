import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import DevOpsPage from "./DevOpsPage";


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DevOpsPage/>
  </StrictMode>
);