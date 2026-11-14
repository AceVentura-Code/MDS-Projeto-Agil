import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import TopicPage from "../components/TopicPage";
import { platform } from "../content/platform";
import "../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TopicPage topic={platform} />
  </StrictMode>,
);