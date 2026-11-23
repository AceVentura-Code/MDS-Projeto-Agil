import { createFileRoute } from '@tanstack/react-router'
import Leaderboard from "../app/simulacao/Leaderboard";

export const Route = createFileRoute('/leaderboard')({
    component: Leaderboard,
})
