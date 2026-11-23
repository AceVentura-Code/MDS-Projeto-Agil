import { useEffect, useState } from "react";
import { fetchTop, type LeaderboardRow } from "./supabase";
import { formatarPontos } from "./pontuacao";

type Props = {
    index?: string;
};

export default function Leaderboard({ index = "Leaderboard" }: Props) {
    const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        let ativo = true;
        fetchTop(50).then(
            (r) => {
                if (ativo) setRows(r);
            },
            () => {
                if (ativo) setErro(true);
            },
        );
        return () => {
            ativo = false;
        };
    }, []);

    return (
        <main className="mx-auto min-h-[calc(100dvh-10rem)] max-w-6xl px-6">
            <section id="leaderboard" aria-labelledby="leaderboard-titulo" className="grid gap-6 pt-20 pb-16 md:grid-cols-[10rem_1fr] md:pt-28">
                <p className="font-mono text-xs text-rust">{index}</p>
                <div className="min-w-0">
                    <h1 id="leaderboard-titulo" className="max-w-3xl text-5xl leading-[0.95] font-bold tracking-tight md:text-6xl">
                        Melhores pontuações.
                    </h1>

                    <div className="mt-12 max-w-3xl">
                        {erro ? (
                            <p className="text-ink-soft">
                                <span className="text-rust">✗</span> Não foi possível carregar o leaderboard.
                            </p>
                        ) : rows === null ? (
                            <p className="font-mono text-sm text-ink-soft">A carregar…</p>
                        ) : rows.length === 0 ? (
                            <p className="text-ink-soft">Ainda ninguém jogou. Sê o primeiro.</p>
                        ) : (
                            <ol className="divide-y divide-line border-y border-line">
                                {rows.map((r, i) => (
                                    <li key={r.id} className="grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-4">
                                        <span className={`font-mono text-sm ${i < 3 ? "text-rust" : "text-ink-soft"}`}>{String(i + 1).padStart(2, "0")}</span>
                                        <span className="truncate text-xl font-semibold">{r.name}</span>
                                        <span className="font-mono text-sm text-ink tabular-nums">{formatarPontos(r.score)}</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}