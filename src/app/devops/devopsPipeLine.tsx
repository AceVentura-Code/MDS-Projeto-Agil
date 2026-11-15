import { useEffect, useRef, useState } from "react";

type StageState = "idle" | "run" | "ok" | "fail";
type Who = "dev" | "ops" | "sys";

interface LogEntry {
    id: number;
    who: Who;
    text: string;
}

const STAGES = [
    { name: "Código", sub: "commit no Git" },
    { name: "Testes", sub: "automáticos" },
    { name: "Publicação", sub: "automática" },
    { name: "Monitorização", sub: "em produção" },
];

const WHO_LABEL: Record<Who, string> = { dev: "Dev", ops: "Ops", sys: "Sistema" };
const WHO_STYLE: Record<Who, string> = {
    dev: "font-semibold text-ink",
    ops: "font-semibold text-rust",
    sys: "text-ink-soft",
};

// Cores dos estados: troca aqui as classes se quiseres usar outros tokens do site.
const STATE: Record<StageState, { box: string; tone: string; label: string; mark: string }> = {
    idle: { box: "border-t-line bg-paper", tone: "text-ink-soft", label: "em espera", mark: "○" },
    run: { box: "border-t-rust bg-rust/5", tone: "text-rust", label: "a correr", mark: "●" },
    ok: { box: "border-t-emerald-700 bg-emerald-700/5", tone: "text-emerald-700", label: "concluído", mark: "✓" },
    fail: { box: "border-t-red-700 bg-red-700/5", tone: "text-red-700", label: "falhou", mark: "✕" },
};

const IDLE: StageState[] = ["idle", "idle", "idle", "idle"];
const READY = "Pronto. Faz o primeiro git push.";
const HINT_START = "Próximo passo: faz git push.";

const FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const BTN_PRIMARY = `border border-ink bg-ink px-4 py-2 font-mono text-xs text-paper transition hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink disabled:hover:bg-ink ${FOCUS}`;
const BTN_GHOST = `border border-line px-4 py-2 font-mono text-xs text-ink transition hover:border-rust hover:text-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink ${FOCUS}`;

function sleep(ms: number) {
    const quick =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return new Promise<void>((resolve) => setTimeout(resolve, quick ? 0 : ms));
}

interface StatProps {
    label: string;
    value: string | number;
    description: string;
    active: boolean;
}

function Stat({ label, value, description, active }: StatProps) {
    const [flash, setFlash] = useState(false);

    useEffect(() => {
        if (!active) return;
        setFlash(true);
        const t = setTimeout(() => setFlash(false), 900);
        return () => clearTimeout(t);
    }, [value, active]);

    return (
        <div className="py-6 sm:px-6 sm:first:pl-0">
            <p className="font-mono text-xs text-ink-soft">{label}</p>
            <output
                className={`mt-2 block text-5xl font-bold tracking-tight transition-colors duration-700 motion-reduce:transition-none ${
                    flash ? "text-rust" : "text-ink"
                }`}
            >
                {value}
            </output>
            <p className="mt-2 max-w-[24ch] text-sm leading-snug text-ink-soft">{description}</p>
        </div>
    );
}

export default function ExemploIterativo() {
    const [stages, setStages] = useState<StageState[]>(IDLE);
    const [log, setLog] = useState<LogEntry[]>([{ id: 0, who: "sys", text: READY }]);
    const [deploys, setDeploys] = useState(0);
    const [rework, setRework] = useState(0);
    const [pendingFix, setPendingFix] = useState(false);
    const [running, setRunning] = useState(false);
    const [hasBug, setHasBug] = useState(false);
    const [canSimulate, setCanSimulate] = useState(false);
    const [started, setStarted] = useState(false);
    const [hint, setHint] = useState(HINT_START);

    const alive = useRef(true);
    const runId = useRef(0);
    const nextId = useRef(1);

    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);

    const add = (who: Who, text: string) =>
        setLog((l) => [{ id: nextId.current++, who, text }, ...l]);

    const mark = (i: number, s: StageState) =>
        setStages((prev) => prev.map((v, idx) => (idx === i ? s : v)));

    async function push() {
        if (running) return;
        const myRun = ++runId.current;
        const fix = pendingFix;
        const withBug = hasBug;
        const wait = async (ms: number) => {
            await sleep(ms);
            return alive.current && runId.current === myRun;
        };

        setRunning(true);
        setStarted(true);
        setCanSimulate(false);
        setStages(IDLE);
        setLog([]);

        mark(0, "run");
        add(
            "dev",
            fix
                ? "git push da correção do problema reportado pelas Operações."
                : "git push de uma alteração de código."
        );
        if (!(await wait(700))) return;
        mark(0, "ok");

        mark(1, "run");
        add("sys", "A correr os testes automáticos…");
        if (!(await wait(900))) return;
        if (withBug) {
            mark(1, "fail");
            add("sys", "Um teste falhou. A alteração não é publicada.");
            add(
                "dev",
                "Vê o erro logo, antes de chegar aos utilizadores. Desmarca “Esta alteração tem um erro” e faz git push de novo."
            );
            setHint("Próximo passo: desmarca o erro e faz git push de novo.");
            setRunning(false);
            return;
        }
        mark(1, "ok");
        add("sys", "Todos os testes passaram.");

        mark(2, "run");
        add("sys", "A publicar automaticamente…");
        if (!(await wait(800))) return;
        setDeploys((d) => d + 1);
        if (fix) {
            setRework((r) => r + 1);
            setPendingFix(false);
        }
        mark(2, "ok");
        add(
            "ops",
            fix
                ? "Correção publicada. Conta como retrabalho, porque foi uma publicação não planeada."
                : "Publicação concluída, sem passos manuais."
        );

        mark(3, "run");
        if (!(await wait(700))) return;
        mark(3, "ok");
        add("ops", "A monitorização mostra tudo normal. Dev e Ops veem os mesmos dados.");
        setHint(
            fix
                ? "Repara: as correções não planeadas e a taxa de retrabalho subiram. Faz mais git push e vê a taxa descer."
                : "Próximo passo: clica em “Simular falha em produção”."
        );
        setRunning(false);
        setCanSimulate(true);
    }

    function simulateFailure() {
        setCanSimulate(false);
        setPendingFix(true);
        mark(3, "fail");
        add("sys", "Alerta: aumento de erros em produção.");
        add("ops", "Vê o alerta e partilha os registos com o Dev.");
        add("dev", "Recebe os dados, prepara uma correção e faz git push da correção pelo mesmo percurso.");
        setHint("Próximo passo: faz git push da correção. Vai contar como retrabalho.");
    }

    function reset() {
        runId.current++;
        setStages(IDLE);
        setLog([{ id: nextId.current++, who: "sys", text: READY }]);
        setDeploys(0);
        setRework(0);
        setPendingFix(false);
        setRunning(false);
        setHasBug(false);
        setCanSimulate(false);
        setStarted(false);
        setHint(HINT_START);
    }

    const rate = deploys ? Math.round((rework / deploys) * 100) : null;

    return (
        <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
            <p className="font-mono text-xs text-rust">Exemplo interativo</p>

            <div className="max-w-3xl">
                <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">Exemplo interativo</h2>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button type="button" className={BTN_PRIMARY} onClick={push} disabled={running}>
                        <span aria-hidden>$ </span>git push
                    </button>
                    <label className="flex items-center gap-2 px-1 font-mono text-xs text-ink-soft">
                        <input
                            type="checkbox"
                            className={`h-4 w-4 accent-rust ${FOCUS}`}
                            checked={hasBug}
                            disabled={running}
                            onChange={(e) => setHasBug(e.target.checked)}
                        />
                        Esta alteração tem um erro
                    </label>
                    <span className="flex-1" />
                    <button type="button" className={BTN_GHOST} onClick={simulateFailure} disabled={!canSimulate}>
                        Simular falha em produção
                    </button>
                    <button type="button" className={BTN_GHOST} onClick={reset}>
                        Recomeçar
                    </button>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Fases do pipeline">
                    {STAGES.map((s, i) => {
                        const st = STATE[stages[i]];
                        return (
                            <div
                                key={s.name}
                                className={`flex min-h-28 flex-col justify-between border border-t-4 border-line p-4 transition-colors duration-300 motion-reduce:transition-none ${st.box}`}
                            >
                                <div className="flex items-start justify-between gap-2 font-mono text-xs">
                                    <span className="text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
                                    <span className={st.tone}>
                    <span
                        aria-hidden
                        className={stages[i] === "run" ? "animate-pulse motion-reduce:animate-none" : ""}
                    >
                      {st.mark}
                    </span>{" "}
                                        {st.label}
                  </span>
                                </div>
                                <div className="mt-4">
                                    <b className="block text-lg font-semibold leading-tight text-ink">{s.name}</b>
                                    <span className="block font-mono text-xs text-ink-soft">{s.sub}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <ul className="mt-6 min-h-40 divide-y divide-line border-y border-line" aria-live="polite">
                    {log.map((e) => (
                        <li key={e.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
                            <span className={`font-mono text-xs uppercase ${WHO_STYLE[e.who]}`}>{WHO_LABEL[e.who]}</span>
                            <span className="text-sm leading-relaxed">{e.text}</span>
                        </li>
                    ))}
                </ul>

                <p className="mt-4 font-mono text-xs text-rust" aria-live="polite">
                    <span aria-hidden>→ </span>
                    {hint}
                </p>

                <div className="mt-8 grid grid-cols-1 divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <Stat label="Publicações" value={deploys} active={started} description="Vezes que o código chegou aos utilizadores" />
                    <Stat
                        label="Correções não planeadas"
                        value={rework}
                        active={started}
                        description="Publicações feitas só para corrigir um problema em produção"
                    />
                    <Stat
                        label="Taxa de retrabalho"
                        value={rate === null ? "—" : `${rate} %`}
                        active={started}
                        description="Correções não planeadas ÷ publicações"
                    />
                </div>
            </div>
        </section>
    );
}