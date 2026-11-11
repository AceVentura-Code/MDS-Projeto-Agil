import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import QuizPage from "./QuizPage";
import "../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QuizPage />
  </StrictMode>,
);
