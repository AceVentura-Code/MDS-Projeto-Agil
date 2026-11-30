import { useEffect, useRef, useState, type ReactNode } from "react";
 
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
    /** Only logged when the step with this id is part of the pipeline. */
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
 
/** A kind of error the user can introduce in a change, and the step that notices it. */
interface ErrorKind {
    id: string;
    label: string;
    tip: string;
    /** Id of the step that catches the error and fails. */
    caughtBy: string;
    /** The step only notices the error after the release, when it is already in production. */
    afterRelease?: boolean;
    /** Lines logged when the step catches the error. */
    log: LogLine[];
    /** Logged when the pipeline releases the change and no step caught the error. */
    missed?: string;
}
 
interface PipelineStep {
    /** Unique id. Used to track state and to reference the step from other data. */
    id: string;
    name: string;
    /** Tooltip text. "{preset}" is replaced by the active preset's label. */
    tip: string;
    /** Short description. "{preset}" is replaced by the active preset's label. */
    sub: string;
    /** How long the step stays in the "run" state (ms). */
    duration: number;
    /** How the step looks in the example script. Steps without it (e.g. the trigger) get no job. */
    ci?: CiJob;
    /** Lines logged when the step starts. */
    start?: LogLine[];
    /** Marks this step as the one that releases code to users (counts a deploy). */
    releases?: boolean;
    /** Lines logged when the step succeeds. */
    success?: LogLine[];
}
 
interface Preset {
    id: string;
    label: string;
    /** Tooltip shown on the preset dropdown while this preset is selected. */
    tip: string;
    /** Ids of the steps of this preset's pipeline, in order. */
    steps: string[];
}
 
/* ==========================================================================
 * STEP CATALOG: every step that can be part of a pipeline.
 * The sequence of steps of each preset is defined in PRESETS below, and can be
 * freely changed by the user in the "Pipeline editável" mode.
 * ========================================================================== */
 
const STEPS: PipelineStep[] = [
    {
        id: "code",
        tip: "O programador envia o código para o repositório Git com um commit e um push. É isto que dispara o pipeline.",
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
        tip: "Ferramentas automáticas verificam o estilo e os erros comuns do código antes de correr os testes.",
        name: "Qualidade",
        sub: "análise automática",
        duration: 700,
        ci: {
            job: "quality",
            github: { steps: ["- uses: actions/checkout@v4", "- run: npm ci", "- run: npm run lint"] },
            gitlab: { script: ["npm ci", "npm run lint"] },
        },
        start: [{ who: "sys", text: "A analisar o código automaticamente…" }],
        success: [{ who: "sys", text: "Análise concluída: o código cumpre as regras de qualidade." }],
    },
    {
        id: "tests",
        tip: "Corre os testes automáticos. Se algum falhar, a alteração não segue para a publicação.",
        name: "Testes",
        sub: "execução automática",
        duration: 900,
        ci: {
            job: "test",
            github: { steps: ["- uses: actions/checkout@v4", "- run: npm ci", "- run: npm test"] },
            gitlab: { script: ["npm ci", "npm test"] },
        },
        start: [{ who: "sys", text: "A correr os testes automaticamente…" }],
        success: [{ who: "sys", text: "Testes concluídos: todos passaram." }],
    },
    {
        id: "iac",
        tip: "O ambiente é descrito em ficheiros de código versionados e criado sempre da mesma forma, sem passos manuais.",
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
        start: [{ who: "sys", text: "A criar a infraestrutura automaticamente a partir de código…" }],
        success: [{ who: "ops", text: "Infraestrutura criada a partir de código, sem passos manuais." }],
    },
    {
        id: "deploy",
        tip: "A alteração chega aos utilizadores automaticamente. Cada publicação conta nas estatísticas.",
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
        tip: "Recolhe dados de funcionamento do ambiente {preset}. Dev e Ops veem os mesmos dados.",
        name: "Monitorização",
        sub: "dados em {preset}",
        duration: 700,
        ci: {
            job: "monitor",
            github: { steps: ["- uses: actions/checkout@v4", "- run: ./scripts/check-metrics.sh {env}"] },
            gitlab: { script: ["./scripts/check-metrics.sh {env}"] },
        },
        success: [{ who: "ops", text: "A monitorização mostra tudo normal. Dev e Ops veem os mesmos dados." }],
    },
    {
        id: "notify",
        tip: "Envia alertas automáticos ao Dev e ao Ops quando há uma publicação ou um problema.",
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
        start: [{ who: "sys", text: "A enviar os alertas automaticamente…" }],
        success: [{ who: "sys", text: "Notificações enviadas: Dev e Ops conhecem o estado da publicação." }],
    },
];
 
/**
 * Ideal pipeline (ordered sequence of steps) per preset, one per branch.
 * Selecting a preset loads its sequence. To change the sequence freely,
 * the user picks the "Pipeline editável" mode.
 */
const PRESETS: Preset[] = [
    // Dev: feedback rápido, só a análise do código.
    {
        id: "dev",
        label: "Dev",
        tip: "Feedback rápido: só a análise de qualidade do código.",
        steps: ["code", "quality", "tests", "deploy"],
    },
    // Staging: o mesmo, com um ambiente criado como em produção e monitorizado.
    {
        id: "staging",
        label: "Staging",
        tip: "Ambiente de testes igual a produção: qualidade, infraestrutura e monitorização.",
        steps: ["code", "quality", "tests", "iac", "deploy", "monitor"],
    },
    // Prod: fluxo completo, com alertas automáticos à equipa.
    {
        id: "prod",
        label: "Prod",
        tip: "Fluxo completo, com monitorização e alertas automáticos à equipa.",
        steps: ["code", "quality", "tests", "iac", "deploy", "monitor", "notify"],
    },
];
 
const DEFAULT_PRESET = "dev";
 
/**
 * Extra dropdown option that unlocks the pipeline editor. Keeps the current sequence.
 * `env` replaces the preset name in "{preset}" texts and in the example script.
 */
const EDITABLE_PRESET = {
    id: "editable",
    label: "Pipeline editável",
    tip: "Monta o pipeline: adiciona, remove e reordena os passos.",
    env: "Custom",
};
 
const PRESET_OPTIONS = [...PRESETS, EDITABLE_PRESET];
 
/** Sequence restored by "Repor predefinição" in the editable mode: all the steps, in catalog order. */
const EDITABLE_DEFAULT: string[] = STEPS.map((st) => st.id);
 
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
 
/** Option of the error dropdown that means "no error". */
const NO_ERROR = {
    id: "none",
    label: "Sem erro",
    tip: "A alteração não tem erros. Escolhe um tipo de erro para veres que passo o apanha.",
};
 
/**
 * Kinds of error available in the "Estado da pipeline" dropdown. Each one fails the step in `caughtBy`.
 * In the presets, an error can only be chosen when that step is in the pipeline.
 * In the editable mode every error can be chosen: if the step was removed, the error
 * reaches the users (see `missed`).
 */
const ERRORS: ErrorKind[] = [
    {
        id: "style",
        label: "Erro de estilo no código",
        tip: "O código não cumpre as regras de estilo. A análise de qualidade apanha-o logo no início.",
        caughtBy: "quality",
        log: [
            { who: "sys", text: "A análise encontrou problemas de estilo. A alteração não segue." },
            { who: "dev", text: "Corrige o código logo, sem esperar pelos testes." },
        ],
        missed: "Sem um passo de Qualidade, os problemas de estilo seguiram para os utilizadores.",
    },
    {
        id: "test",
        label: "Teste automático falha",
        tip: "Uma funcionalidade deixou de funcionar. Os testes apanham-no antes da publicação.",
        caughtBy: "tests",
        log: [
            { who: "sys", text: "Um teste falhou. A alteração não é publicada." },
            { who: "dev", text: "Vê o erro logo, antes de chegar aos utilizadores." },
        ],
        missed: "Sem um passo de Testes, o erro não foi apanhado e seguiu para os utilizadores.",
    },
    {
        id: "infra",
        label: "Configuração de infraestrutura inválida",
        tip: "Os ficheiros de infraestrutura têm um erro. A criação do ambiente falha antes da publicação.",
        caughtBy: "iac",
        log: [
            { who: "sys", text: "A criação do ambiente falhou: configuração inválida." },
            { who: "ops", text: "Nada foi alterado em produção. Corrige o ficheiro de infraestrutura e volta a tentar." },
        ],
        missed: "Sem um passo de Infraestrutura, a configuração inválida não foi validada e seguiu para produção.",
    },
    {
        id: "deploy",
        label: "Falha na publicação",
        tip: "O serviço não arranca depois de publicado. O passo de Publicação deteta-o e falha.",
        caughtBy: "deploy",
        log: [
            { who: "sys", text: "A publicação falhou: o serviço não arrancou." },
            { who: "ops", text: "A versão anterior continua ativa. Vê os registos e prepara a correção." },
        ],
    },
    {
        id: "production",
        label: "Erro só visível em produção",
        tip: "Passa em todos os passos anteriores. Só a monitorização o deteta, já com utilizadores afetados.",
        caughtBy: "monitor",
        afterRelease: true,
        log: PRODUCTION_FAILURE.log,
        missed: "Sem Monitorização, ninguém reparou no erro e os utilizadores continuam afetados.",
    },
];
 
const ERROR_OPTIONS = [NO_ERROR, ...ERRORS];
 
/** Texts shown outside the pipeline steps. */
const MESSAGES = {
    ready: "Pronto. Faz o primeiro git push.",
    hintStart: "Próximo passo: faz git push.",
    hintAfterRun: {
        change: "Próximo passo: clica em “Simular falha em produção”.",
        fix: "Repara: as correções não planeadas e a taxa de retrabalho subiram. Faz mais git push e vê a taxa descer.",
    } as Record<Variant, string>,
    hintNoMonitor:
        "Sem Monitorização ninguém vê falhas em produção. Adiciona esse passo no Pipeline editável para simular uma falha.",
    hintNoRelease:
        "Sem um passo de Publicação, o código não chega aos utilizadores. Adiciona-o no Pipeline editável.",
    errorLabel: "Estado da pipeline",
    errorNeeds: (stepName: string) => `precisa de ${stepName}`,
    hintFixError: "Próximo passo: escolhe “Sem erro” e faz git push de novo.",
    editorReset: "Repor predefinição",
    scriptEmpty: "O pipeline não tem passos com jobs. Adiciona passos no Pipeline editável.",
    editorLegend: "Passos do pipeline",
    editorEmpty: "O pipeline está vazio. Adiciona um passo.",
    editorAdd: "Adicionar",
    moveLeft: (name: string) => `Mover ${name} para a esquerda`,
    moveRight: (name: string) => `Mover ${name} para a direita`,
    remove: (name: string) => `Remover ${name}`,
    viewGroup: "Vista do exemplo",
    scriptTrigger: "Código: um push nesta branch dispara o pipeline",
    switchTo: "Ver em",
    stepModeLabel: "Passo a passo",
    nextLabel: "Próximo passo",
    hintStepWait: (name: string, n: number, total: number) =>
        `${name} (${n}/${total}): a correr. Clica em “Próximo passo” para a concluir.`,
    tips: {
        push: "Simula o envio de código para o repositório. É isto que dispara o pipeline.",
        editorReset: "Volta à sequência predefinida do pipeline editável: todos os passos, pela ordem do catálogo.",
        stepMode: "O pipeline avança um passo de cada vez, quando clicas em “Próximo passo”, em vez de correr sozinho.",
        next: "Conclui o passo atual e avança para o seguinte.",
        nextIdle: "Faz git push para começar. Depois podes avançar um passo de cada vez.",
        simulate: "Simula um problema em produção detetado pela monitorização. A correção conta como retrabalho.",
        simulateOff: "Disponível depois de uma execução que inclua os passos Publicação e Monitorização.",
        reset: "Volta ao início: limpa o registo e as estatísticas. Mantém o preset e os passos.",
        provider: "Alterna entre a sintaxe do GitHub Actions e a do GitLab CI.",
        pushEmpty: "O pipeline está vazio. Adiciona pelo menos um passo.",
    },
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
 
const EDIT_BTN = `border-l border-line px-2 py-1 text-ink-soft transition hover:text-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-ink-soft ${FOCUS}`;
 
const SELECT = `border border-line bg-paper px-3 py-2 font-mono text-xs text-ink transition hover:border-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line ${FOCUS}`;
 
const VIEWS: { id: View; label: string; tip: string }[] = [
    { id: "log", label: "Registo", tip: "Mostra o que acontece em cada passo e quem o faz." },
    { id: "script", label: "Script", tip: "Mostra um exemplo do ficheiro de pipeline com os passos ativos." },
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
 
/** Label and tooltip of a preset, falling back to the editable mode for anything that is not a known preset. */
function presetOf(presetId: string): { label: string; tip: string } {
    return PRESET_OPTIONS.find((p) => p.id === presetId) ?? EDITABLE_PRESET;
}
 
/** Environment name used in "{preset}" texts and as the branch in the script, with "Custom" as fallback. */
function envOf(presetId: string): { label: string; branch: string } {
    const preset = PRESETS.find((p) => p.id === presetId);
    return preset
        ? { label: preset.label, branch: preset.id }
        : { label: EDITABLE_PRESET.env, branch: EDITABLE_PRESET.env.toLowerCase() };
}
 
/** Replaces the "{preset}" placeholder used in step texts. */
function fill(text: string, presetLabel: string): string {
    return text.replaceAll("{preset}", presetLabel);
}
 
/** Error kind with this id, or undefined for "no error". */
function errorOf(errorId: string): ErrorKind | undefined {
    return ERRORS.find((e) => e.id === errorId);
}
 
/** Name of a step of the catalog. */
function stepNameOf(stepId: string): string {
    return STEPS.find((st) => st.id === stepId)?.name ?? stepId;
}
 
/** Ordered step ids of a preset's pipeline. */
function sequenceFor(presetId: string): string[] {
    return [...(PRESETS.find((p) => p.id === presetId)?.steps ?? [])];
}
 
/** Turns a sequence of step ids into the steps of the catalog (unknown ids are skipped). */
function stepsFromIds(ids: string[]): PipelineStep[] {
    return ids
        .map((id) => STEPS.find((st) => st.id === id))
        .filter((st): st is PipelineStep => Boolean(st));
}
 
/** Example script for the active steps, in the syntax of the chosen provider. */
function buildScript(provider: Provider, steps: PipelineStep[], env: string): string {
    const jobs = steps.filter((st) => st.ci);
    if (jobs.length === 0) return `# ${MESSAGES.scriptTrigger}\n# ${MESSAGES.scriptEmpty}`;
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
 
interface TipProps {
    text: string;
    /** Tailwind position classes of the tooltip box, relative to the item. */
    pos?: string;
    /** Wraps the item in a block element (e.g. grid cards) instead of an inline one. */
    block?: boolean;
    className?: string;
    children: ReactNode;
}
 
/** Shows a fully opaque tooltip below the item on mouse hover and on keyboard focus. */
function Tip({ text, pos = "left-0", block = false, className = "", children }: TipProps) {
    const Wrapper = block ? "div" : "span";
    return (
        <Wrapper className={`group relative ${block ? "block" : "inline-flex"} ${className}`}>
            {children}
            <span
                role="tooltip"
                className={`pointer-events-none invisible absolute top-full z-50 mt-2 w-60 max-w-[80vw] border border-ink bg-ink px-3 py-2 font-mono text-xs font-normal normal-case leading-relaxed text-paper shadow-lg group-focus-within:visible group-hover:visible ${pos}`}
            >
                {text}
            </span>
        </Wrapper>
    );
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
                className={`mt-2 block text-5xl font-bold tracking-tight transition-colors duration-[var(--dur-slow)] motion-reduce:transition-none ${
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
            className={`flex h-full min-h-28 flex-col justify-between border border-t-4 border-line p-4 transition-colors duration-[var(--dur-base)] motion-reduce:transition-none ${st.box}`}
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
                <Tip key={v.id} text={v.tip} className={i > 0 ? "-ml-px" : ""}>
                    <button
                        type="button"
                        aria-pressed={view === v.id}
                        onClick={() => onChange(v.id)}
                        className={`border px-4 py-2 font-mono text-xs transition ${
                            view === v.id
                                ? "border-ink bg-ink text-paper"
                                : "border-line text-ink hover:border-rust hover:text-rust"
                        } ${FOCUS}`}
                    >
                        {v.label}
                    </button>
                </Tip>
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
 
interface PipelineEditorProps {
    steps: PipelineStep[];
    disabled: boolean;
    presetLabel: string;
    onMove: (index: number, direction: -1 | 1) => void;
    onRemove: (id: string) => void;
    onAdd: (id: string) => void;
    /** True when the sequence is already the default one. */
    isDefault: boolean;
    onReset: () => void;
}
 
/** Lets the user reorder, remove and add steps of the pipeline. */
function PipelineEditor({ steps, disabled, presetLabel, onMove, onRemove, onAdd, isDefault, onReset }: PipelineEditorProps) {
    const available = STEPS.filter((st) => !steps.some((a) => a.id === st.id));
    return (
        <fieldset className="mt-4 border-0 p-0">
            <legend className="sr-only">{MESSAGES.editorLegend}</legend>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p aria-hidden className="font-mono text-xs text-rust">
                    {MESSAGES.editorLegend}
                </p>
                <Tip pos="right-0" text={MESSAGES.tips.editorReset}>
                    <button type="button" className={BTN_GHOST} disabled={disabled || isDefault} onClick={onReset}>
                        {MESSAGES.editorReset}
                    </button>
                </Tip>
            </div>
 
            {steps.length === 0 ? (
                <p className="mt-2 font-mono text-xs text-ink-soft">{MESSAGES.editorEmpty}</p>
            ) : (
                <ol className="mt-2 flex flex-wrap items-center gap-2">
                    {steps.map((st, i) => (
                        <li key={st.id}>
                            <Tip text={fill(st.tip, presetLabel)}>
                                <span className="flex items-center border border-line font-mono text-xs text-ink">
                                    <span className="px-2 py-1">
                                        {String(i + 1).padStart(2, "0")} {st.name}
                                    </span>
                                    <button
                                        type="button"
                                        className={EDIT_BTN}
                                        disabled={disabled || i === 0}
                                        aria-label={MESSAGES.moveLeft(st.name)}
                                        onClick={() => onMove(i, -1)}
                                    >
                                        <span aria-hidden>←</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={EDIT_BTN}
                                        disabled={disabled || i === steps.length - 1}
                                        aria-label={MESSAGES.moveRight(st.name)}
                                        onClick={() => onMove(i, 1)}
                                    >
                                        <span aria-hidden>→</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={EDIT_BTN}
                                        disabled={disabled}
                                        aria-label={MESSAGES.remove(st.name)}
                                        onClick={() => onRemove(st.id)}
                                    >
                                        <span aria-hidden>✕</span>
                                    </button>
                                </span>
                            </Tip>
                        </li>
                    ))}
                </ol>
            )}
 
            {available.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-ink-soft">{MESSAGES.editorAdd}</span>
                    {available.map((st) => (
                        <Tip key={st.id} text={fill(st.tip, presetLabel)}>
                            <button type="button" className={BTN_GHOST} disabled={disabled} onClick={() => onAdd(st.id)}>
                                + {st.name}
                            </button>
                        </Tip>
                    ))}
                </div>
            )}
        </fieldset>
    );
}
 
/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */
 
export default function ExemploIterativo() {
    // Stage states are keyed by step id, so editing the pipeline never shifts them.
    const [stages, setStages] = useState<Record<string, StageState>>({});
    const [preset, setPreset] = useState(DEFAULT_PRESET);
    const [sequence, setSequence] = useState<string[]>(() => sequenceFor(DEFAULT_PRESET));
    const [stepMode, setStepMode] = useState(false);
    const [waiting, setWaiting] = useState(false);
    const [view, setView] = useState<View>("log");
    const [provider, setProvider] = useState<Provider>("github");
    const [log, setLog] = useState<LogEntry[]>([{ id: 0, who: "sys", text: MESSAGES.ready }]);
    const [hint, setHint] = useState(MESSAGES.hintStart);
 
    const [deploys, setDeploys] = useState(0);
    const [rework, setRework] = useState(0);
 
    const [pendingFix, setPendingFix] = useState(false);
    const [errorId, setErrorId] = useState(NO_ERROR.id);
    const [running, setRunning] = useState(false);
    const [canSimulate, setCanSimulate] = useState(false);
    const [started, setStarted] = useState(false);
 
    const alive = useRef(true);
    const runId = useRef(0);
    const nextId = useRef(1);
    // Resolver of the promise a run is waiting on in step-by-step mode.
    const advance = useRef<(() => void) | null>(null);
 
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
            advance.current?.();
        };
    }, []);
 
    const activeSteps = stepsFromIds(sequence);
    const { tip: presetTip } = presetOf(preset);
    const env = envOf(preset);
    const presetLabel = env.label;
    const canPush = activeSteps.length > 0;
    const errorTip = (errorOf(errorId) ?? NO_ERROR).tip;
    // Presets only allow errors whose step is in the pipeline; the editable mode allows all of them.
    const errorAllowed = (er: ErrorKind) =>
        preset === EDITABLE_PRESET.id || activeSteps.some((st) => st.id === er.caughtBy);
    const isDefaultSequence =
        sequence.length === EDITABLE_DEFAULT.length && sequence.every((id, i) => id === EDITABLE_DEFAULT[i]);
 
    /* ---- state helpers ---- */
 
    const mark = (id: string, s: StageState) => setStages((prev) => ({ ...prev, [id]: s }));
 
    const addLog = (lines: LogLine[] | undefined, variant: Variant = "change") =>
        lines
            ?.filter((l) => !l.requires || sequence.includes(l.requires))
            .forEach(({ who, text }) =>
                setLog((l) => [{ id: nextId.current++, who, text: resolveText(text, variant) }, ...l])
            );
 
    const moveStep = (index: number, direction: -1 | 1) =>
        setSequence((seq) => {
            const target = index + direction;
            if (target < 0 || target >= seq.length) return seq;
            const next = [...seq];
            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });
 
    const removeStep = (id: string) => setSequence((seq) => seq.filter((x) => x !== id));
 
    const addStep = (id: string) => setSequence((seq) => [...seq, id]);
 
    const resetSequence = () => setSequence([...EDITABLE_DEFAULT]);
 
    const nextStep = () => advance.current?.();
 
    const selectPreset = (id: string) => {
        setPreset(id);
        // The editable mode keeps the current sequence so the user can start editing from it.
        if (id === EDITABLE_PRESET.id) return;
 
        const next = sequenceFor(id);
        setSequence(next);
        // A chosen error that the new preset cannot catch is no longer allowed.
        const chosen = errorOf(errorId);
        if (chosen && !next.includes(chosen.caughtBy)) setErrorId(NO_ERROR.id);
    };
 
    /* ---- actions ---- */
 
    async function push() {
        if (running) return;
 
        const myRun = ++runId.current;
        const variant: Variant = pendingFix ? "fix" : "change";
        const error = errorOf(errorId);
        const steps = activeSteps; // snapshot: the flow is fixed for the whole run
 
        const stepByStep = stepMode;
 
        // Lets step i "run": a timer in automatic mode, the "Próximo passo" button in step-by-step mode.
        // Tells us whether this run is still the current one afterwards.
        const pause = async (i: number, ms: number) => {
            if (stepByStep) {
                setHint(MESSAGES.hintStepWait(steps[i].name, i + 1, steps.length));
                setWaiting(true);
                await new Promise<void>((resolve) => {
                    advance.current = resolve;
                });
                advance.current = null;
                setWaiting(false);
            } else {
                await sleep(ms);
            }
            return alive.current && runId.current === myRun;
        };
 
        setRunning(true);
        setStarted(true);
        setCanSimulate(false);
        setStages({});
        setLog([]);
 
        let releasedSoFar = false;
 
        for (let i = 0; i < steps.length; i++) {
            const step = steps[i];
            mark(step.id, "run");
            addLog(step.start, variant);
            if (!(await pause(i, step.duration))) return;
 
            // An error that only shows in production is noticed only after a release.
            if (error && error.caughtBy === step.id && (!error.afterRelease || releasedSoFar)) {
                mark(step.id, "fail");
                addLog(error.log, variant);
                if (error.afterRelease) {
                    // Same as "Simular falha em produção": the fix is the next push, and the cause is gone.
                    setPendingFix(true);
                    setErrorId(NO_ERROR.id);
                    setHint(PRODUCTION_FAILURE.hint);
                } else {
                    setHint(MESSAGES.hintFixError);
                }
                setRunning(false);
                return;
            }
 
            if (step.releases) {
                releasedSoFar = true;
                setDeploys((d) => d + 1);
                if (variant === "fix") {
                    setRework((r) => r + 1);
                    setPendingFix(false);
                }
            }
 
            mark(step.id, "ok");
            addLog(step.success, variant);
        }
 
        const released = steps.some((s) => s.releases);
        const monitored = steps.some((s) => s.id === PRODUCTION_FAILURE.stage);
 
        // Reaching the end with an error means no step caught it, so it reached the users.
        if (released && error?.missed) {
            addLog([{ who: "sys", text: error.missed }], variant);
        }
 
        if (!released) setHint(MESSAGES.hintNoRelease);
        else if (variant === "change" && !monitored) setHint(MESSAGES.hintNoMonitor);
        else setHint(MESSAGES.hintAfterRun[variant]);
 
        setRunning(false);
        setCanSimulate(released && monitored);
    }
 
    function simulateFailure() {
        setCanSimulate(false);
        setPendingFix(true);
        mark(PRODUCTION_FAILURE.stage, "fail");
        addLog(PRODUCTION_FAILURE.log);
        setHint(PRODUCTION_FAILURE.hint);
    }
 
    // The preset and the pipeline steps are configuration, so "Recomeçar" keeps them.
    function reset() {
        runId.current++;
        advance.current?.(); // releases a run that is waiting for "Próximo passo"
        setWaiting(false);
        setStages({});
        setLog([{ id: nextId.current++, who: "sys", text: MESSAGES.ready }]);
        setHint(MESSAGES.hintStart);
        setDeploys(0);
        setRework(0);
        setPendingFix(false);
        setRunning(false);
        setErrorId(NO_ERROR.id);
        setCanSimulate(false);
        setStarted(false);
    }
 
    /* ---- derived values ---- */
 
    const otherProvider: Provider = provider === "github" ? "gitlab" : "github";
    const script = buildScript(provider, activeSteps, env.branch);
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
                        <Tip text={presetTip}>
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
                        </Tip>
                    </label>
                    <Tip text={canPush ? MESSAGES.tips.push : MESSAGES.tips.pushEmpty}>
                        <button type="button" className={BTN_PRIMARY} onClick={push} disabled={running || !canPush}>
                            <span aria-hidden>$ </span>git push
                        </button>
                    </Tip>
                    {stepMode && (
                        <Tip text={waiting ? MESSAGES.tips.next : MESSAGES.tips.nextIdle}>
                            <button type="button" className={BTN_GHOST} onClick={nextStep} disabled={!waiting}>
                                {MESSAGES.nextLabel}
                            </button>
                        </Tip>
                    )}
                    <label className="flex items-center gap-2 font-mono text-xs text-ink-soft">
                        {MESSAGES.errorLabel}
                        <Tip text={errorTip}>
                            <select
                                className={SELECT}
                                value={errorId}
                                disabled={running}
                                onChange={(e) => setErrorId(e.target.value)}
                            >
                                {ERROR_OPTIONS.map((er) => {
                                    const kind = errorOf(er.id);
                                    const allowed = !kind || errorAllowed(kind);
                                    return (
                                        <option key={er.id} value={er.id} disabled={!allowed}>
                                            {allowed
                                                ? er.label
                                                : `${er.label} (${MESSAGES.errorNeeds(stepNameOf(kind.caughtBy))})`}
                                        </option>
                                    );
                                })}
                            </select>
                        </Tip>
                    </label>
                    <Tip text={MESSAGES.tips.stepMode}>
                        <label className="flex items-center gap-2 px-1 font-mono text-xs text-ink-soft">
                            <input
                                type="checkbox"
                                className={`h-4 w-4 accent-rust ${FOCUS}`}
                                checked={stepMode}
                                disabled={running}
                                onChange={(e) => setStepMode(e.target.checked)}
                            />
                            {MESSAGES.stepModeLabel}
                        </label>
                    </Tip>
                    <span className="flex-1" />
                    <Tip pos="right-0" text={canSimulate ? MESSAGES.tips.simulate : MESSAGES.tips.simulateOff}>
                        <button type="button" className={BTN_GHOST} onClick={simulateFailure} disabled={!canSimulate}>
                            Simular falha em produção
                        </button>
                    </Tip>
                    <Tip pos="right-0" text={MESSAGES.tips.reset}>
                        <button type="button" className={BTN_GHOST} onClick={reset}>
                            Recomeçar
                        </button>
                    </Tip>
                </div>
 
                {preset === EDITABLE_PRESET.id && (
                    <PipelineEditor
                        steps={activeSteps}
                        disabled={running}
                        presetLabel={presetLabel}
                        onMove={moveStep}
                        onRemove={removeStep}
                        onAdd={addStep}
                        isDefault={isDefaultSequence}
                        onReset={resetSequence}
                    />
                )}
 
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Fases do pipeline">
                    {activeSteps.map((step, i) => (
                        <Tip
                            key={step.id}
                            block
                            className="h-full"
                            text={fill(step.tip, presetLabel)}
                            // Keeps the tooltip inside the grid: 2 columns on mobile, 4 from "sm" up.
                            pos={`${i % 2 === 1 ? "right-0" : "left-0"} ${
                                i % 4 >= 2 ? "sm:left-auto sm:right-0" : "sm:left-0 sm:right-auto"
                            }`}
                        >
                            <StageCard
                                index={i}
                                name={step.name}
                                sub={fill(step.sub, presetLabel)}
                                state={stages[step.id] ?? "idle"}
                            />
                        </Tip>
                    ))}
                </div>
 
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <ViewTabs view={view} onChange={setView} />
                    {view === "script" && (
                        <>
                            <span className="flex-1" />
                            <Tip pos="right-0" text={MESSAGES.tips.provider}>
                                <button
                                    type="button"
                                    className={BTN_GHOST}
                                    onClick={() => setProvider(otherProvider)}
                                >
                                    {MESSAGES.switchTo} {PROVIDERS[otherProvider].label}
                                </button>
                            </Tip>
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
 