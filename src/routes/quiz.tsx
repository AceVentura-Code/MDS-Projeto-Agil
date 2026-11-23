import { createFileRoute } from '@tanstack/react-router'
import QuizPage from "../app/quiz/QuizPage";

export const Route = createFileRoute('/quiz')({
  component: QuizPage,
})
