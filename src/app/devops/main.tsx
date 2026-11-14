import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import TopicPage from "../components/TopicPage";
import { devops } from "../content/devops";
import "../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TopicPage topic={devops} />
  </StrictMode>,
);