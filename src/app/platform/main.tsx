import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { platform } from "./platform";
import "../index.css";
import PlatformPage from "./PlatformPage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PlatformPage lesson={platform} />
  </StrictMode>
);