import { createFileRoute } from '@tanstack/react-router'
import DecisoesPage from "../app/decisoes/DecisoesPage";

export const Route = createFileRoute('/decisoes')({
  component: DecisoesPage,
})
