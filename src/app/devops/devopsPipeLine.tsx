import { useEffect, useRef, useState } from "react";
 
/* ==========================================================================
 * TYPES
 * ========================================================================== */
 
type StageState = "idle" | "run" | "ok" | "fail";
type Who = "dev" | "ops" | "sys";
 
/** "change" = normal push; "fix" = push that fixes a production problem. */
type Variant = "change" | "fix";
 
type View = "log" | "script";
type Provider = "github" | "gitlab";
 
/** Plain text, or different text depending on the kind of push. */
type Text = string | Record<Variant, string>;
 
interface LogLine {
    who: Who;
    text: Text;
    /** Only logged when the optional step with this id is enabled. */
    requires?: string;
}
 
interface LogEntry {
    id: number;
    who: Who;
    text: string;
}
 
/**
 * CI job that represents a step in the example script.
 * "{env}" is replaced by the active preset's id (also used as the branch name).
 */
interface CiJob {
    /** Job name (GitHub) and stage name (GitLab). */
    job: string;
    github: { steps: string[]; extra?: string[] };
    gitlab: { script: string[]; extra?: string[] };
}
 
interface PipelineStep {
    /** Unique id. Used to track state and to reference the step from other data. */
    id: string;
    name: string;
    /** Short description. "{preset}" is replaced by the active preset's label. */
    sub: string;
    /** How long the step stays in the "run" state (ms). */
    duration: number;
    /** Makes the step optional: it only exists in the flow while its toggle is on. */
    optional?: { label: string };
    /** How the step looks in the example script. Steps without it (e.g. the trigger) get no job. */
    ci?: CiJob;
    /** Lines logged when the step starts. */
    start?: LogLine[];
    /** If the user ticked "has bug", the step fails and the pipeline stops here. */
    failOnBug?: { log: LogLine[]; hint: Text };
    /** Marks this step as the one that releases code to users (counts a deploy). */
    releases?: boolean;
    /** Lines logged when the step succeeds. */
    success?: LogLine[];
}
 
interface Preset {
    id: string;
    label: string;
    /** Ids of the optional steps that make up the ideal flow for this preset. */
    steps: string[];
}
 
/* ==========================================================================
 * PIPELINE DATA: edit this section to change the simulation
 * The order of the array is the order of the steps in the flow.
 * ========================================================================== */
 
const PIPELINE: PipelineStep[] = [
    {
        id: "code",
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
        id: "quality",
        name: "Qualidade",
        sub: "análise automática",
        duration: 700,
        ci: {
            job: "quality",
            github: { steps: ["- uses: actions/checkout@v4", "- run: npm ci", "- run: npm run lint"] },
            gitlab: { script: ["npm ci", "npm run lint"] },
        },
        optional: { label: "Qualidade do código" },
        start: [{ who: "sys", text: "A analisar o código automaticamente…" }],
        success: [{ who: "sys", text: "Análise concluída: o código cumpre as regras de qualidade." }],
    },
    {
        id: "tests",
        name: "Testes",
        sub: "execução automática",
        duration: 900,
        ci: {
            job: "test",
            github: { steps: ["- uses: actions/checkout@v4", "- run: npm ci", "- run: npm test"] },
            gitlab: { script: ["npm ci", "npm test"] },
        },
        start: [{ who: "sys", text: "A correr os testes automaticamente…" }],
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
        success: [{ who: "sys", text: "Testes concluídos: todos passaram." }],
    },
    {
        id: "iac",
        name: "Infraestrutura",
        sub: "criação automática",
        duration: 800,
        ci: {
            job: "infra",
            github: {
                steps: [
                    "- uses: actions/checkout@v4",
                    "- uses: hashicorp/setup-terraform@v3",
                    "- run: terraform init",
                    "- run: terraform apply -auto-approve -var env={env}",
                ],
            },
            gitlab: {
                extra: ["image:", "  name: hashicorp/terraform:1.9", '  entrypoint: [""]'],
                script: ["terraform init", "terraform apply -auto-approve -var env={env}"],
            },
        },
        optional: { label: "Infraestrutura como código" },
        start: [{ who: "sys", text: "A criar a infraestrutura automaticamente a partir de código…" }],
        success: [{ who: "ops", text: "Infraestrutura criada a partir de código, sem passos manuais." }],
    },
    {
        id: "deploy",
        name: "Publicação",
        sub: "entrega automática",
        duration: 800,
        ci: {
            job: "deploy",
            github: { steps: ["- uses: actions/checkout@v4", "- run: ./scripts/deploy.sh {env}"] },
            gitlab: { script: ["./scripts/deploy.sh {env}"] },
        },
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
        id: "monitor",
        name: "Monitorização",
        sub: "dados em {preset}",
        duration: 700,
        ci: {
            job: "monitor",
            github: { steps: ["- uses: actions/checkout@v4", "- run: ./scripts/check-metrics.sh {env}"] },
            gitlab: { script: ["./scripts/check-metrics.sh {env}"] },
        },
        optional: { label: "Monitorização de dados" },
        success: [{ who: "ops", text: "A monitorização mostra tudo normal. Dev e Ops veem os mesmos dados." }],
    },
    {
        id: "notify",
        name: "Notificações",
        sub: "alertas automáticos",
        duration: 600,
        ci: {
            job: "notify",
            github: {
                extra: ["if: always()"],
                steps: ["- uses: actions/checkout@v4", "- run: ./scripts/notify.sh {env}"],
            },
            gitlab: { extra: ["when: always"], script: ["./scripts/notify.sh {env}"] },
        },
        optional: { label: "Notificações de monitorização" },
        start: [{ who: "sys", text: "A enviar os alertas automaticamente…" }],
        success: [{ who: "sys", text: "Notificações enviadas: Dev e Ops conhecem o estado da publicação." }],
    },
];
 
/**
 * Ideal combination of optional steps per preset (one per branch).
 * Selecting a preset turns on exactly these steps. The step checkboxes are locked
 * until the user picks the "custom" preset.
 */
const PRESETS: Preset[] = [
    // Dev: feedback rápido, só a análise do código.
    { id: "dev", label: "Dev", steps: ["quality"] },
    // Staging: o mesmo, com um ambiente criado como em produção e monitorizado.
    { id: "staging", label: "Staging", steps: ["quality", "iac", "monitor"] },
    // Prod: fluxo completo, com alertas automáticos à equipa.
    { id: "prod", label: "Prod", steps: ["quality", "iac", "monitor", "notify"] },
];
 
const DEFAULT_PRESET = "dev";
 
/** Extra dropdown option that unlocks the step checkboxes. Keeps the current selection. */
const CUSTOM_PRESET = { id: "custom", label: "Custom" };
 
const PRESET_OPTIONS = [...PRESETS, CUSTOM_PRESET];
 
/**
 * What happens when the user clicks "Simular falha em produção".
 * Only available when the `stage` step is active: without monitoring, nobody sees the failure.
 */
const PRODUCTION_FAILURE = {
    /** Id of the pipeline step that is marked as failed. */
    stage: "monitor",
    log: [
        { who: "sys", text: "Alerta: aumento de erros em produção." },
        {
            who: "sys",
            text: "Alerta enviado automaticamente ao Dev e ao Ops.",
            requires: "notify",
        },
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
    hintNoMonitor: "Sem Monitorização ninguém vê falhas em produção. Ativa esse passo (preset Custom) para simular uma falha.",
    optionalLegend: "Passos opcionais",
    viewGroup: "Vista do exemplo",
    scriptTrigger: "Código: um push nesta branch dispara o pipeline",
    switchTo: "Ver em",
    presetLabel: "preset",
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
    ok: { box: "border-t-emerald-700 bg-emerald-700/5 dark:border-t-emerald-400 dark:bg-emerald-400/10", tone: "text-emerald-700 dark:text-emerald-400", label: "concluído", mark: "✓" },
    fail: { box: "border-t-red-700 bg-red-700/5 dark:border-t-red-400 dark:bg-red-400/10", tone: "text-red-700 dark:text-red-400", label: "falhou", mark: "✕" },
};
 
const FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const BTN_PRIMARY = `border border-ink bg-ink px-4 py-2 font-mono text-xs text-paper transition hover:border-rust hover:bg-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink disabled:hover:bg-ink ${FOCUS}`;
const BTN_GHOST = `border border-line px-4 py-2 font-mono text-xs text-ink transition hover:border-rust hover:text-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink ${FOCUS}`;
 
const SELECT = `border border-line bg-paper px-3 py-2 font-mono text-xs text-ink transition hover:border-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line ${FOCUS}`;
 
const OPTIONAL_STEPS = PIPELINE.filter((s) => s.optional);
 
const VIEWS: { id: View; label: string }[] = [
    { id: "log", label: "Registo de atividade" },
    { id: "script", label: "Script Exemplo" },
];
 
const PROVIDERS: Record<Provider, { label: string; file: string }> = {
    github: { label: "GitHub Actions", file: ".github/workflows/pipeline.yml" },
    gitlab: { label: "GitLab CI", file: ".gitlab-ci.yml" },
};
 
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
 
/** Required steps are always active; optional ones only when toggled on. */
function isActive(step: PipelineStep, enabled: Record<string, boolean>) {
    return !step.optional || Boolean(enabled[step.id]);
}
 
/** Label of a preset, falling back to "Custom" for anything that is not a known preset. */
function presetLabelOf(presetId: string): string {
    return (PRESET_OPTIONS.find((p) => p.id === presetId) ?? CUSTOM_PRESET).label;
}
 
/** Builds the "enabled" map for a preset's ideal combination of steps. */
function presetFor(presetId: string): Record<string, boolean> {
    const preset = PRESETS.find((p) => p.id === presetId);
    return Object.fromEntries((preset?.steps ?? []).map((id) => [id, true]));
}
 
/** Example script for the active steps, in the syntax of the chosen provider. */
function buildScript(provider: Provider, steps: PipelineStep[], env: string): string {
    const jobs = steps.filter((st) => st.ci);
    const out: string[] = [`# ${MESSAGES.scriptTrigger}`];
 
    if (provider === "github") {
        out.push("name: Pipeline", "on:", "  push:", `    branches: [${env}]`, "", "jobs:");
        jobs.forEach((st, i) => {
            const ci = st.ci!;
            out.push(`  # ${st.name}`, `  ${ci.job}:`);
            if (i > 0) out.push(`    needs: ${jobs[i - 1].ci!.job}`);
            ci.github.extra?.forEach((l) => out.push(`    ${l}`));
            out.push("    runs-on: ubuntu-latest", "    steps:");
            ci.github.steps.forEach((l) => out.push(`      ${l}`));
            out.push("");
        });
    } else {
        out.push(
            "workflow:",
            "  rules:",
            `    - if: $CI_COMMIT_BRANCH == "${env}"`,
            "",
            "default:",
            "  image: node:20",
            "",
            `stages: [${jobs.map((st) => st.ci!.job).join(", ")}]`,
            ""
        );
        jobs.forEach((st) => {
            const ci = st.ci!;
            out.push(`# ${st.name}`, `${ci.job}:`, `  stage: ${ci.job}`);
            ci.gitlab.extra?.forEach((l) => out.push(`  ${l}`));
            out.push("  script:");
            ci.gitlab.script.forEach((l) => out.push(`    - ${l}`));
            out.push("");
        });
    }
 
    return out.join("\n").replaceAll("{env}", env).trimEnd();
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
 
interface ViewTabsProps {
    view: View;
    onChange: (v: View) => void;
}
 
function ViewTabs({ view, onChange }: ViewTabsProps) {
    return (
        <div className="flex" role="group" aria-label={MESSAGES.viewGroup}>
            {VIEWS.map((v, i) => (
                <button
                    key={v.id}
                    type="button"
                    aria-pressed={view === v.id}
                    onClick={() => onChange(v.id)}
                    className={`border px-4 py-2 font-mono text-xs transition ${i > 0 ? "-ml-px" : ""} ${
                        view === v.id
                            ? "border-ink bg-ink text-paper"
                            : "border-line text-ink hover:border-rust hover:text-rust"
                    } ${FOCUS}`}
                >
                    {v.label}
                </button>
            ))}
        </div>
    );
}
 
function ScriptView({ file, code }: { file: string; code: string }) {
    return (
        <div className="mt-3 border-y border-line">
            <p className="border-b border-line py-2 font-mono text-xs text-ink-soft">{file}</p>
            <pre
                tabIndex={0}
                aria-label={file}
                className={`min-h-40 overflow-x-auto py-3 font-mono text-xs leading-relaxed text-ink ${FOCUS}`}
            >
                <code>{code}</code>
            </pre>
        </div>
    );
}
 
function LogList({ entries }: { entries: LogEntry[] }) {
    return (
        <ul className="mt-3 min-h-40 divide-y divide-line border-y border-line" aria-live="polite">
            {entries.map((e) => (
                <li key={e.id} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
                    <span className={`font-mono text-xs uppercase ${WHO_STYLE[e.who]}`}>{WHO_LABEL[e.who]}</span>
                    <span className="text-sm leading-relaxed">{e.text}</span>
                </li>
            ))}
        </ul>
    );
}
 
interface OptionalTogglesProps {
    enabled: Record<string, boolean>;
    disabled: boolean;
    onToggle: (id: string, on: boolean) => void;
}
 
function OptionalToggles({ enabled, disabled, onToggle }: OptionalTogglesProps) {
    if (OPTIONAL_STEPS.length === 0) return null;
    return (
        <fieldset className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-0 p-0">
            <legend className="sr-only">{MESSAGES.optionalLegend}</legend>
            <span aria-hidden className="font-mono text-xs text-rust">
                {MESSAGES.optionalLegend}
            </span>
            {OPTIONAL_STEPS.map((s) => (
                <label key={s.id} className="flex items-center gap-2 px-1 font-mono text-xs text-ink-soft">
                    <input
                        type="checkbox"
                        className={`h-4 w-4 accent-rust ${FOCUS}`}
                        checked={Boolean(enabled[s.id])}
                        disabled={disabled}
                        onChange={(e) => onToggle(s.id, e.target.checked)}
                    />
                    {s.optional?.label}
                </label>
            ))}
        </fieldset>
    );
}
 
/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */
 
export default function ExemploIterativo() {
    // Stage states are keyed by step id, so toggling optional steps never shifts them.
    const [stages, setStages] = useState<Record<string, StageState>>({});
    const [preset, setPreset] = useState(DEFAULT_PRESET);
    const [enabled, setEnabled] = useState<Record<string, boolean>>(() => presetFor(DEFAULT_PRESET));
    const [view, setView] = useState<View>("log");
    const [provider, setProvider] = useState<Provider>("github");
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
 
    const activeSteps = PIPELINE.filter((s) => isActive(s, enabled));
    const presetLabel = presetLabelOf(preset);
 
    /* ---- state helpers ---- */
 
    const mark = (id: string, s: StageState) => setStages((prev) => ({ ...prev, [id]: s }));
 
    const addLog = (lines: LogLine[] | undefined, variant: Variant = "change") =>
        lines
            ?.filter((l) => !l.requires || enabled[l.requires])
            .forEach(({ who, text }) =>
                setLog((l) => [{ id: nextId.current++, who, text: resolveText(text, variant) }, ...l])
            );
 
    const toggleStep = (id: string, on: boolean) => setEnabled((prev) => ({ ...prev, [id]: on }));
 
    const selectPreset = (id: string) => {
        setPreset(id);
        // "custom" keeps the current steps so the user can start editing from them.
        if (id !== CUSTOM_PRESET.id) setEnabled(presetFor(id));
    };
 
    /* ---- actions ---- */
 
    async function push() {
        if (running) return;
 
        const myRun = ++runId.current;
        const variant: Variant = pendingFix ? "fix" : "change";
        const withBug = hasBug;
        const steps = activeSteps; // snapshot: the flow is fixed for the whole run
 
        // Waits and tells us whether this run is still the current one.
        const wait = async (ms: number) => {
            await sleep(ms);
            return alive.current && runId.current === myRun;
        };
 
        setRunning(true);
        setStarted(true);
        setCanSimulate(false);
        setStages({});
        setLog([]);
 
        for (const step of steps) {
            mark(step.id, "run");
            addLog(step.start, variant);
            if (!(await wait(step.duration))) return;
 
            if (step.failOnBug && withBug) {
                mark(step.id, "fail");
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
 
            mark(step.id, "ok");
            addLog(step.success, variant);
        }
 
        const canFail = steps.some((s) => s.id === PRODUCTION_FAILURE.stage);
        setHint(variant === "change" && !canFail ? MESSAGES.hintNoMonitor : MESSAGES.hintAfterRun[variant]);
        setRunning(false);
        setCanSimulate(canFail);
    }
 
    function simulateFailure() {
        setCanSimulate(false);
        setPendingFix(true);
        mark(PRODUCTION_FAILURE.stage, "fail");
        addLog(PRODUCTION_FAILURE.log);
        setHint(PRODUCTION_FAILURE.hint);
    }
 
    // The preset and the optional-step toggles are configuration, so "Recomeçar" keeps them.
    function reset() {
        runId.current++;
        setStages({});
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
 
    const otherProvider: Provider = provider === "github" ? "gitlab" : "github";
    const script = buildScript(provider, activeSteps, preset);
    const rate = deploys ? Math.round((rework / deploys) * 100) : null;
 
    /* ---- render ---- */
 
    return (
        <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
            <p className="font-mono text-xs text-rust">Exemplo interativo</p>
 
            <div className="max-w-3xl">
                <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">Exemplo interativo</h2>
 
                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 font-mono text-xs text-ink-soft">
                        {MESSAGES.presetLabel}
                        <select
                            className={SELECT}
                            value={preset}
                            disabled={running}
                            onChange={(e) => selectPreset(e.target.value)}
                        >
                            {PRESET_OPTIONS.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </label>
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
 
                <OptionalToggles
                    enabled={enabled}
                    disabled={running || preset !== CUSTOM_PRESET.id}
                    onToggle={toggleStep}
                />
 
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Fases do pipeline">
                    {activeSteps.map((step, i) => (
                        <StageCard
                            key={step.id}
                            index={i}
                            name={step.name}
                            sub={step.sub.replace("{preset}", presetLabel)}
                            state={stages[step.id] ?? "idle"}
                        />
                    ))}
                </div>
 
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ViewTabs view={view} onChange={setView} />
                    {view === "script" && (
                        <>
                            <span className="flex-1" />
                            <button
                                type="button"
                                className={BTN_GHOST}
                                onClick={() => setProvider(otherProvider)}
                            >
                                {MESSAGES.switchTo} {PROVIDERS[otherProvider].label}
                            </button>
                        </>
                    )}
                </div>
 
                {view === "log" ? (
                    <LogList entries={log} />
                ) : (
                    <ScriptView file={PROVIDERS[provider].file} code={script} />
                )}
 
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
 