import { createFileRoute } from '@tanstack/react-router'
import DevOpsPage from "../app/devops/DevOpsPage";

export const Route = createFileRoute('/devops')({
  component: DevOpsPage,
})
