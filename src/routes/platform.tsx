import { createFileRoute } from '@tanstack/react-router'
import PlatformPage from "../app/platform/PlatformPage";

export const Route = createFileRoute('/platform')({
  component: PlatformPage,
})
