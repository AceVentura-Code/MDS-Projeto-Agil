
import { useEffect, useRef, useState } from "react";
 
/* ==========================================================================
 * TYPES
 * ========================================================================== */
 
type StageState = "idle" | "run" | "ok" | "fail";
type Who = "dev" | "ops" | "sys";
 
/** "change" = normal push; "fix" = push that fixes a production problem. */
type Variant = "change" | "fix";
 
/** Plain text, or different text depending on the kind of push. */
type Text = string | Record<Variant, string>;
 
interface LogLine {
    who: Who;
    text: Text;
}
 
interface LogEntry {
    id: number;
    who: Who;
    text: string;
}
 
interface PipelineStep {
    name: string;
    sub: string;
    /** How long the step stays in the "run" state (ms). */
    duration: number;
    /** Lines logged when the step starts. */
    start?: LogLine[];
    /** If the user ticked "has bug", the step fails and the pipeline stops here. */
    failOnBug?: { log: LogLine[]; hint: Text };
    /** Marks this step as the one that releases code to users (counts a deploy). */
    releases?: boolean;
    /** Lines logged when the step succeeds. */
    success?: LogLine[];
}
 
/* ==========================================================================
 * PIPELINE DATA: edit this section to change the simulation
 * ========================================================================== */
 
const PIPELINE: PipelineStep[] = [
    {
        name: "Código",
        sub: "commit no Git",
        duration: 700,
        start: [
            {
                who: "dev",
                text: {
                    change: "git push de uma alteração de código.",
                    fix: "git push da correção do problema reportado pelas Operações.",
                },
            },
        ],
    },
    {
        name: "Testes",
        sub: "automáticos",
        duration: 900,
        start: [{ who: "sys", text: "A correr os testes automáticos…" }],
        failOnBug: {
            log: [
                { who: "sys", text: "Um teste falhou. A alteração não é publicada." },
                {
                    who: "dev",
                    text: "Vê o erro logo, antes de chegar aos utilizadores. Desmarca “Esta alteração tem um erro” e faz git push de novo.",
                },
            ],
            hint: "Próximo passo: desmarca o erro e faz git push de novo.",
        },
        success: [{ who: "sys", text: "Todos os testes passaram." }],
    },
    {
        name: "Publicação",
        sub: "automática",
        duration: 800,
        start: [{ who: "sys", text: "A publicar automaticamente…" }],
        releases: true,
        success: [
            {
                who: "ops",
                text: {
                    change: "Publicação concluída, sem passos manuais.",
                    fix: "Correção publicada. Conta como retrabalho, porque foi uma publicação não planeada.",
                },
            },
        ],
    },
    {
        name: "Monitorização",
        sub: "em produção",
        duration: 700,
        success: [{ who: "ops", text: "A monitorização mostra tudo normal. Dev e Ops veem os mesmos dados." }],
    },
];
 
/** What happens when the user clicks "Simular falha em produção". */
const PRODUCTION_FAILURE = {
    /** Index of the pipeline step that is marked as failed. */
    stage: PIPELINE.length - 1,
    log: [
        { who: "sys", text: "Alerta: aumento de erros em produção." },
        { who: "ops", text: "Vê o alerta e partilha os registos com o Dev." },
        {
            who: "dev",
            text: "Recebe os dados, prepara uma correção e faz git push da correção pelo mesmo percurso.",
        },
    ] as LogLine[],
    hint: "Próximo passo: faz git push da correção. Vai contar como retrabalho.",
};
 
/** Texts shown outside the pipeline steps. */
const MESSAGES = {
    ready: "Pronto. Faz o primeiro git push.",
    hintStart: "Próximo passo: faz git push.",
    hintAfterRun: {
        change: "Próximo passo: clica em “Simular falha em produção”.",
        fix: "Repara: as correções não planeadas e a taxa de retrabalho subiram. Faz mais git push e vê a taxa descer.",
    } as Record<Variant, string>,
};
 
/* ==========================================================================
 * UI CONSTANTS
 * ========================================================================== */
 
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
 
const FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const BTN_PRIMARY = `border border-ink bg-ink px-4 py-2 font-mono text-xs text-paper transition hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink disabled:hover:bg-ink ${FOCUS}`;
const BTN_GHOST = `border border-line px-4 py-2 font-mono text-xs text-ink transition hover:border-rust hover:text-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink ${FOCUS}`;
 
const IDLE_STAGES: StageState[] = PIPELINE.map(() => "idle");
 
/* ==========================================================================
 * HELPERS
 * ========================================================================== */
 
function sleep(ms: number) {
    const quick =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return new Promise<void>((resolve) => setTimeout(resolve, quick ? 0 : ms));
}
 
function resolveText(text: Text, variant: Variant): string {
    return typeof text === "string" ? text : text[variant];
}
 
/* ==========================================================================
 * PRESENTATION COMPONENTS
 * ========================================================================== */
 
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
 
interface StageCardProps {
    index: number;
    name: string;
    sub: string;
    state: StageState;
}
 
function StageCard({ index, name, sub, state }: StageCardProps) {
    const st = STATE[state];
    return (
        <div
            className={`flex min-h-28 flex-col justify-between border border-t-4 border-line p-4 transition-colors duration-300 motion-reduce:transition-none ${st.box}`}
        >
            <div className="flex items-start justify-between gap-2 font-mono text-xs">
                <span className="text-ink-soft">{String(index + 1).padStart(2, "0")}</span>
                <span className={st.tone}>
                    <span
                        aria-hidden
                        className={state === "run" ? "animate-pulse motion-reduce:animate-none" : ""}
                    >
                        {st.mark}
                    </span>{" "}
                    {st.label}
                </span>
            </div>
            <div className="mt-4">
                <b className="block text-lg font-semibold leading-tight text-ink">{name}</b>
                <span className="block font-mono text-xs text-ink-soft">{sub}</span>
            </div>
        </div>
    );
}
 
function LogList({ entries }: { entries: LogEntry[] }) {
    return (
        <ul className="mt-6 min-h-40 divide-y divide-line border-y border-line" aria-live="polite">
            {entries.map((e) => (
                <li key={e.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
                    <span className={`font-mono text-xs uppercase ${WHO_STYLE[e.who]}`}>{WHO_LABEL[e.who]}</span>
                    <span className="text-sm leading-relaxed">{e.text}</span>
                </li>
            ))}
        </ul>
    );
}
 
/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */
 
export default function ExemploIterativo() {
    const [stages, setStages] = useState<StageState[]>(IDLE_STAGES);
    const [log, setLog] = useState<LogEntry[]>([{ id: 0, who: "sys", text: MESSAGES.ready }]);
    const [hint, setHint] = useState(MESSAGES.hintStart);
 
    const [deploys, setDeploys] = useState(0);
    const [rework, setRework] = useState(0);
 
    const [pendingFix, setPendingFix] = useState(false);
    const [hasBug, setHasBug] = useState(false);
    const [running, setRunning] = useState(false);
    const [canSimulate, setCanSimulate] = useState(false);
    const [started, setStarted] = useState(false);
 
    const alive = useRef(true);
    const runId = useRef(0);
    const nextId = useRef(1);
 
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);
 
    /* ---- state helpers ---- */
 
    const mark = (i: number, s: StageState) =>
        setStages((prev) => prev.map((v, idx) => (idx === i ? s : v)));
 
    const addLog = (lines: LogLine[] | undefined, variant: Variant = "change") =>
        lines?.forEach(({ who, text }) =>
            setLog((l) => [{ id: nextId.current++, who, text: resolveText(text, variant) }, ...l])
        );
 
    /* ---- actions ---- */
 
    async function push() {
        if (running) return;
 
        const myRun = ++runId.current;
        const variant: Variant = pendingFix ? "fix" : "change";
        const withBug = hasBug;
 
        // Waits and tells us whether this run is still the current one.
        const wait = async (ms: number) => {
            await sleep(ms);
            return alive.current && runId.current === myRun;
        };
 
        setRunning(true);
        setStarted(true);
        setCanSimulate(false);
        setStages(IDLE_STAGES);
        setLog([]);
 
        for (let i = 0; i < PIPELINE.length; i++) {
            const step = PIPELINE[i];
 
            mark(i, "run");
            addLog(step.start, variant);
            if (!(await wait(step.duration))) return;
 
            if (step.failOnBug && withBug) {
                mark(i, "fail");
                addLog(step.failOnBug.log, variant);
                setHint(resolveText(step.failOnBug.hint, variant));
                setRunning(false);
                return;
            }
 
            if (step.releases) {
                setDeploys((d) => d + 1);
                if (variant === "fix") {
                    setRework((r) => r + 1);
                    setPendingFix(false);
                }
            }
 
            mark(i, "ok");
            addLog(step.success, variant);
        }
 
        setHint(MESSAGES.hintAfterRun[variant]);
        setRunning(false);
        setCanSimulate(true);
    }
 
    function simulateFailure() {
        setCanSimulate(false);
        setPendingFix(true);
        mark(PRODUCTION_FAILURE.stage, "fail");
        addLog(PRODUCTION_FAILURE.log);
        setHint(PRODUCTION_FAILURE.hint);
    }
 
    function reset() {
        runId.current++;
        setStages(IDLE_STAGES);
        setLog([{ id: nextId.current++, who: "sys", text: MESSAGES.ready }]);
        setHint(MESSAGES.hintStart);
        setDeploys(0);
        setRework(0);
        setPendingFix(false);
        setRunning(false);
        setHasBug(false);
        setCanSimulate(false);
        setStarted(false);
    }
 
    /* ---- derived values ---- */
 
    const rate = deploys ? Math.round((rework / deploys) * 100) : null;
 
    /* ---- render ---- */
 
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
                    {PIPELINE.map((step, i) => (
                        <StageCard key={step.name} index={i} name={step.name} sub={step.sub} state={stages[i]} />
                    ))}
                </div>
 
                <LogList entries={log} />
 
                <p className="mt-4 font-mono text-xs text-rust" aria-live="polite">
                    <span aria-hidden>→ </span>
                    {hint}
                </p>
 
                <div className="mt-8 grid grid-cols-1 divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <Stat
                        label="Publicações"
                        value={deploys}
                        active={started}
                        description="Vezes que o código chegou aos utilizadores"
                    />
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
 