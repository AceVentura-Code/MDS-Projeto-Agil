import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);

export type LeaderboardRow = { id: number; name: string; score: number };

export async function submitScore(name: string, score: number) {
    const { error } = await supabase.from("leaderboard").insert({ name, score: Math.round(score) });
    return !error;
}

export async function fetchTop(limit = 10) {
    const { data, error } = await supabase
        .from("leaderboard")
        .select("id, name, score")
        .order("score", { ascending: false })
        .limit(limit);
    if (error) throw error;
    return (data ?? []) as LeaderboardRow[];
}