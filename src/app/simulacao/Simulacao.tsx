import { useEffect, useRef, useState, type ReactNode } from "react";
import DoraCard, { type DoraMetric } from "./DoraCard";
import Options from "./Options";
import PipelineTrack from "./PipelineTrack";
import { average, formatClock, formatLong, formatShort, levelFor, type Incident, type StageStatus } from "./metrics";
import { exitFade, exitLeft, exitUp, shake, useMotion, type Step } from "./motion";
import { pickScenarios, stages } from "./cenarios";
import { calcularPontuacao, formatarPontos, pontuacaoMaxima, REGRAS, type PontosFase, type RegistoFase } from "./pontuacao";
import { submitScore } from "./supabase";

type Phase = "start" | "question" | "incident" | "report";

type Run = {
  commit: string;
  number: number;
  startedAt: number;
  /** Quando começou a fase atual (para a duração de cada fase). */
  stageStartedAt: number;
  finishedAt?: number;
};

// Só se animam opacity e scale (no Tailwind v4, active:scale-* usa a propriedade `scale`);
// as mudanças de cor (hover) são imediatas. O press só reage em botões ativos.
const primary =
    "rounded-md bg-ink px-5 py-3 font-mono text-sm text-paper transition-[opacity,scale] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-rust enabled:active:scale-[0.97] motion-reduce:transition-none motion-reduce:enabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink";
// A área de toque (~44 px de altura) é um pseudo-elemento, para o anel de foco ficar junto ao texto.
const textLink =
    "group relative inline-flex items-center gap-2 rounded-sm font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 before:absolute before:inset-x-0 before:-inset-y-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust";
const linkArrow = "transition-transform duration-[var(--dur-fast)] ease-[ease] group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";
const eyebrowCls = "font-mono text-xs uppercase tracking-widest text-ink-soft";

const allPending = (): StageStatus[] => stages.map(() => "pending");
const randomCommit = () => Array.from({ length: 7 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
const two = (n: number) => String(n).padStart(2, "0");
const setAt = <T,>(list: T[], i: number, value: T) => {
  const copy = [...list];
  copy[i] = value;
  return copy;
};

// Formatos dos valores do relatório (também usados na contagem de 0 até ao valor).
const deploysText = (n: number) => {
  const k = Math.round(n);
  return `${k} ${k === 1 ? "deploy" : "deploys"}`;
};
const percentText = (n: number) => `${Math.round(n)} %`;

/** "1000 base · +280 rapidez · +100 sequência" ou "200 recuperação (1 tentativa errada)". */
function detalhePontos(p: PontosFase, falhada: boolean, tentativasErradas = 0) {
  if (falhada) {
    const erros = tentativasErradas === 0 ? "à primeira" : `${tentativasErradas} ${tentativasErradas === 1 ? "tentativa errada" : "tentativas erradas"}`;
    return `${formatarPontos(p.recuperacao)} recuperação (${erros})`;
  }
  const partes: string[] = [];
  if (p.base) partes.push(`${formatarPontos(p.base)} base`);
  if (p.rapidez) partes.push(`+${formatarPontos(p.rapidez)} rapidez`);
  if (p.sequencia) partes.push(`+${formatarPontos(p.sequencia)} sequência`);
  return partes.join(" · ");
}

const segundos = (ms: number) => `${ms / 1000} s`;

/** As regras da pontuação no relatório final (fechadas, para abrir se se quiser). */
function ComoPontuar() {
  return (
      <details className="group mt-6 max-w-2xl">
        <summary className="cursor-pointer font-mono text-sm text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-rust">
          Como são calculados os pontos
        </summary>
        <RegrasPontuacao className="mt-4" />
      </details>
  );
}

/** As regras da pontuação, escritas a partir dos próprios valores de REGRAS (não ficam desatualizadas). */
function RegrasPontuacao({ className = "" }: { className?: string }) {
  const r = REGRAS;
  return (
      <div className={className}>
        <ul className="space-y-2 text-sm leading-relaxed text-ink-soft">
          <li>
            <span className="text-ink">Fase certa à primeira:</span> {formatarPontos(r.base)} pontos, mais até {r.rapidezMax} de rapidez (completo
            até {segundos(r.rapidoAte)}, desce até 0 no fim do tempo).
          </li>
          <li>
            <span className="text-ink">Sequência:</span> fases certas seguidas valem +{r.sequenciaPorFase} na 2.ª, +{r.sequenciaPorFase * 2} na 3.ª, e
            assim por diante. Uma fase falhada recomeça a contagem.
          </li>
          <li>
            <span className="text-ink">Fase falhada (resposta errada ou tempo esgotado):</span> só vale a recuperação: até {r.recuperacaoMax} pontos,
            menos {Math.round(r.recuperacaoMax / r.tentativasRecuperacao)} por cada tentativa errada. Não há limite de tempo nem
            bónus de rapidez. Se só acertares na última opção, a recuperação vale 0.
          </li>
          <li>
            <span className="text-ink">Total:</span> no máximo {formatarPontos(pontuacaoMaxima(stages.length))} pontos (todas as fases certas à
            primeira e rápidas).
          </li>
        </ul>
        <p className="mt-3 font-mono text-xs text-ink-soft">Regras de pontuação v{r.versao}</p>
      </div>
  );
}

/**
 * Botão de informação (ⓘ) do ecrã inicial: abre uma janela com as regras do jogo e da pontuação.
 * Usa o <dialog> nativo: prende o foco lá dentro, fecha com Esc e devolve o foco ao botão.
 */
function ComoFunciona() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fechar = () => dialogRef.current?.close();
  const segundosLimite = REGRAS.tempoLimite / 1000;

  return (
      <>
        <button
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-2 rounded-md px-1 py-2 font-mono text-sm text-ink transition-colors hover:text-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
        >
        <span aria-hidden className="flex size-5 items-center justify-center rounded-full border border-current font-mono text-xs leading-none font-medium">
          i
        </span>
          Como funciona
        </button>

        <dialog
            ref={dialogRef}
            aria-labelledby="como-funciona-titulo"
            // Clicar fora da janela (no fundo escuro) também fecha.
            onClick={(e) => e.target === dialogRef.current && fechar()}
            className="m-auto max-h-[85vh] w-[min(40rem,calc(100%-2rem))] overflow-y-auto rounded-lg border border-line bg-paper p-0 text-ink backdrop:bg-ink/40 dark:backdrop:bg-black/60"
        >
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 id="como-funciona-titulo" className="text-2xl font-semibold tracking-tight">
                Como funciona
              </h2>
              <button
                  type="button"
                  onClick={fechar}
                  aria-label="Fechar"
                  className="-mt-1 -mr-2 rounded-md p-2 font-mono text-lg leading-none text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-rust"
              >
                ✕
              </button>
            </div>

            <ol className="mt-6 space-y-3 leading-relaxed text-ink-soft">
              <li>
                <span className="font-mono text-xs text-rust">01</span>{" "}
                O teu commit passa por {stages.length} fases: {stages.map((s) => s.label).join(", ")}. Cada fase é uma pergunta.
              </li>
              <li>
                <span className="font-mono text-xs text-rust">02</span> Tens {segundosLimite} segundos para responder a cada pergunta.
              </li>
              <li>
                <span className="font-mono text-xs text-rust">03</span> Se acertares, a fase passa a verde e o pipeline avança.
              </li>
              <li>
                <span className="font-mono text-xs text-rust">04</span> Se errares, ou se o tempo acabar, abre-se um incidente. Para continuar tens de
                acertar numa pergunta de recuperação (sem limite de tempo).
              </li>
              <li>
                <span className="font-mono text-xs text-rust">05</span> Durante o jogo não vês pontos. No fim recebes a tua pontuação e as métricas DORA
                da execução.
              </li>
            </ol>

            <h3 className="mt-8 font-mono text-xs tracking-widest text-ink-soft uppercase">Pontuação</h3>
            <RegrasPontuacao className="mt-3" />

            <button type="button" onClick={fechar} className="mt-8 rounded-md bg-ink px-5 py-3 font-mono text-sm text-paper transition-colors hover:bg-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust">
              Percebi
            </button>
          </div>
        </dialog>
      </>
  );
}

/** Contagem decrescente do tempo para responder, com uma barra que encolhe (scaleX). */
function Contagem({ inicio, now }: { inicio: number; now: number }) {
  const restante = Math.max(0, REGRAS.tempoLimite - (now - inicio));
  const urgente = restante <= 10_000;
  return (
      <div className="font-mono">
        <p className="text-xs tracking-widest text-ink-soft uppercase">Tempo para responder</p>
        <span role="timer" aria-label="Tempo para responder" className={`mt-1 block text-2xl tabular-nums ${urgente ? "text-rust" : "text-ink"}`}>
        {formatClock(restante)}
      </span>
        <span aria-hidden className="mt-2 block h-1 w-28 overflow-hidden rounded-full bg-line">
        <span
            className={`block h-full origin-left transition-transform duration-1000 ease-linear motion-reduce:transition-none ${urgente ? "bg-rust" : "bg-ink"}`}
            style={{ transform: `scaleX(${restante / REGRAS.tempoLimite})` }}
        />
      </span>
      </div>
  );
}

/** Relógio que só avança (de segundo a segundo) enquanto `active` for verdadeiro. */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

type Props = {
  /** Etiqueta da coluna da esquerda, como nas secções do guia (ex.: "03 — Simulação"). */
  index?: string;
  /** Numa página própria o título é o h1 da página e a secção não tem linha por cima. */
  standalone?: boolean;
};

// As métricas DORA estão na página /platform e as práticas na página /devops.
const doraHref = "/platform#dora";
const praticasHref = "/devops#praticas";

export default function Simulacao({ index = "Simulação", standalone = false }: Props) {
  const [nome, setNome] = useState("");
  const [envio, setEnvio] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const Heading = standalone ? "h1" : "h2";
  const [phase, setPhase] = useState<Phase>("start");
  const [current, setCurrent] = useState(0);
  const [statuses, setStatuses] = useState<StageStatus[]>(allPending);
  const [durations, setDurations] = useState<(number | undefined)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  // Resposta certa já confirmada na pergunta atual (da fase ou de recuperação).
  const [passed, setPassed] = useState(false);
  // Opções já tentadas, sem sucesso, na pergunta de recuperação.
  const [tried, setTried] = useState<number[]>([]);
  // Tentativas erradas na recuperação (é isto que conta para a pontuação; a recuperação não tem tempo limite).
  const [errosRec, setErrosRec] = useState(0);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [run, setRun] = useState<Run | null>(null);
  const [nextCommit] = useState(randomCommit);
  const [deploys, setDeploys] = useState(0);
  // Um cenário por fase, sorteado a cada deploy (ver cenarios/index.ts).
  const [picks, setPicks] = useState(() => pickScenarios());
  // O que aconteceu em cada fase deste deploy; a pontuação calcula-se só a partir daqui (pontuacao.ts).
  const [registo, setRegisto] = useState<RegistoFase[]>([]);
  // Um anúncio por evento; o id muda sempre, para repetir a mesma frase também ser lida.
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  // Só visual: a opção errada fica marcada enquanto o cartão treme, antes de o incidente aparecer.
  const [wrongPick, setWrongPick] = useState<number | null>(null);

  const now = useNow(phase === "question" || phase === "incident");
  const motion = useMotion();
  // Verdadeiro durante uma troca de ecrã: ignora cliques, toques e teclas repetidas.
  const busy = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const recoveryRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);

  // Quando o ecrã muda por ação do utilizador, o foco passa para o novo título.
  // Só há scroll se o título não estiver à vista (por baixo do cabeçalho fixo ou abaixo do ecrã).
  useEffect(() => {
    if (!interacted.current) return;
    const heading = headingRef.current;
    const section = sectionRef.current;
    if (!heading || !section) return;
    heading.focus({ preventScroll: true });
    const { top, bottom } = heading.getBoundingClientRect();
    const safeTop = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    if (top < safeTop || bottom > window.innerHeight) section.scrollIntoView({ block: "start" });
  }, [phase, current]);

  // O botão carregado desaparece: o foco passa para a explicação que o substitui
  // (o resultado em si é anunciado na região aria-live, para não ser lido duas vezes).
  useEffect(() => {
    if (passed) feedbackRef.current?.focus();
  }, [passed]);

  // Tentativa de recuperação sem efeito: o botão fica desativado, o foco passa para a próxima opção disponível.
  useEffect(() => {
    if (tried.length) recoveryRef.current?.querySelector<HTMLButtonElement>("li button:not(:disabled)")?.focus();
  }, [tried.length]);

  const stage = stages[current];
  // Cenário (pergunta, incidente e recuperação) sorteado para esta fase neste deploy.
  const scenario = stage.scenarios[picks[current]];
  const isLast = current === stages.length - 1;
  const incident = phase === "incident" ? incidents[incidents.length - 1] : undefined;
  const incidentOpen = !!incident && incident.closedAt === undefined;
  // A pontuação só se mostra no relatório final (durante o jogo não aparecem pontos).
  const pontuacao = calcularPontuacao(registo, stages.length);
  const errosRecuperacao = (i: number) => registo[i]?.recuperacao?.tentativasErradas ?? 0;

  const announce = (text: string) => setAnnouncement((a) => ({ id: a.id + 1, text }));

  /**
   * Troca de ecrã: anima a saída e só depois aplica `next`. Até lá, cliques e teclas são ignorados.
   * `next` recebe a hora do clique, para a animação não mexer nos tempos medidos.
   */
  function swap(steps: Step[], next: (clickedAt: number) => void, { completeOnCancel = false } = {}) {
    if (busy.current) return;
    const clickedAt = Date.now();
    busy.current = true;
    for (const s of steps) if (s.el) s.el.inert = true;
    motion.run(
        steps,
        () => {
          busy.current = false;
          next(clickedAt);
        },
        // Troca cancelada a meio (reinício ou desmontagem): devolve a interação ao ecrã que ficou,
        // ou conclui a troca quando o estado do jogo já mudou (resposta errada).
        () => {
          busy.current = false;
          for (const s of steps) if (s.el) s.el.inert = false;
          if (completeOnCancel) next(clickedAt);
        },
    );
  }

  function select(i: number) {
    if (!busy.current) setSelected(i);
  }

  function start(t = Date.now()) {
    setEnvio("idle");
    motion.cancelAll();
    busy.current = false;
    interacted.current = true;
    setRun({ commit: run ? randomCommit() : nextCommit, number: 400 + Math.floor(Math.random() * 600), startedAt: t, stageStartedAt: t });
    // O primeiro deploy usa o sorteio inicial; cada "Novo deploy" sorteia outros cenários.
    if (run) setPicks((prev) => pickScenarios(prev));
    setStatuses(stages.map((_, i) => (i === 0 ? "running" : "pending")));
    setDurations([]);
    setIncidents([]);
    setRegisto([]);
    setCurrent(0);
    setSelected(null);
    setPassed(false);
    setTried([]);
    setErrosRec(0);
    setWrongPick(null);
    setPhase("question");
    announce("Deploy iniciado.");
  }

  function confirmStage() {
    if (busy.current || selected === null || !run) return;
    responderFase(selected);
  }

  /** Responde à pergunta da fase. `escolha` null = o tempo acabou sem resposta (conta como errada). */
  function responderFase(escolha: number | null) {
    if (!run) return;
    const t = Date.now();
    const esgotado = escolha === null;
    const certa = !esgotado && escolha === scenario.question.answer;
    const novoRegisto = setAt(registo, current, {
      fase: stage.id,
      cenario: picks[current],
      certaAPrimeira: certa,
      tempoResposta: t - run.stageStartedAt,
      ...(esgotado ? { tempoEsgotado: true } : {}),
    });
    setRegisto(novoRegisto);
    // Durante o jogo não se mostram pontos: a pontuação só aparece no relatório final.
    if (certa) {
      setStatuses((s) => setAt(s, current, "passed"));
      setDurations((d) => setAt(d, current, t - run.stageStartedAt));
      setPassed(true);
      announce(`Certo. ${stage.label} passou.`);
      return;
    }
    interacted.current = true;
    setStatuses((s) => s.map((v, i) => (i === current ? "failed" : i > current ? "blocked" : v)));
    setIncidents((list) => [
      ...list,
      {
        id: `INC-${String(427 + list.length).padStart(4, "0")}`,
        stage: current,
        answer: esgotado ? "" : scenario.question.options[escolha],
        ...(esgotado ? { timedOut: true } : {}),
        openedAt: t,
      },
    ]);
    setSelected(null);
    setTried([]);
    setErrosRec(0);
    announce(`${esgotado ? "O tempo acabou." : "Resposta errada."} ${stage.label} falhou e foi aberto um incidente.`);
    // O incidente já está aberto (openedAt = agora); o ecrã de incidente aparece depois do tremor.
    setWrongPick(escolha);
    swap(
        [shake(cardRef.current)],
        () => {
          setWrongPick(null);
          setPhase("incident");
        },
        { completeOnCancel: true },
    );
  }

  function confirmRecovery() {
    if (busy.current || selected === null || !run) return;
    const t = Date.now();
    if (selected === scenario.recovery.answer) {
      const aberto = incidents[incidents.length - 1];
      const novoRegisto = setAt(registo, current, {
        ...registo[current],
        recuperacao: { tentativasErradas: errosRec, tempoIncidente: t - aberto.openedAt },
      });
      setRegisto(novoRegisto);
      setIncidents((list) => setAt(list, list.length - 1, { ...list[list.length - 1], closedAt: t }));
      setStatuses((s) => s.map((v, i) => (i === current ? "recovered" : v === "blocked" ? "pending" : v)));
      setDurations((d) => setAt(d, current, t - run.stageStartedAt));
      setPassed(true);
      announce(`Incidente resolvido. ${stage.label} recuperada.`);
      return;
    }
    setTried((list) => [...list, selected]);
    setErrosRec((n) => n + 1);
    setSelected(null);
    announce("Essa ação não resolve o incidente. Tenta outra.");
  }

  // Tempo limite só na pergunta da fase: quando acaba, conta como errada (a recuperação não tem tempo
  // limite). Volta a armar a cada render, para usar sempre o estado atual.
  useEffect(() => {
    if (!run || passed || phase !== "question" || wrongPick !== null) return;
    const falta = REGRAS.tempoLimite - (Date.now() - run.stageStartedAt);
    const id = setTimeout(() => {
      if (!busy.current) responderFase(null);
    }, Math.max(0, falta));
    return () => clearTimeout(id);
  });

  async function enviarPontuacao() {
    const limpo = nome.trim();
    if (!limpo || envio === "sending" || envio === "sent") return;
    setEnvio("sending");
    const ok = await submitScore(limpo, pontuacao.total);
    setEnvio(ok ? "sent" : "error");
    announce(ok ? "Pontuação enviada para o leaderboard." : "Não foi possível enviar a pontuação.");
  }

  function advance(t = Date.now()) {
    if (!run) return;
    interacted.current = true;
    setSelected(null);
    setPassed(false);
    setTried([]);
    setErrosRec(0);
    if (isLast) {
      setRun({ ...run, finishedAt: t });
      setDeploys((n) => n + 1);
      setPhase("report");
      announce("Deploy concluído. Já tens as métricas DORA desta execução.");
      return;
    }
    // A nova fase é lida pelo título, que recebe o foco.
    const next = current + 1;
    setRun({ ...run, stageStartedAt: t });
    setStatuses((s) => setAt(s, next, "running"));
    setCurrent(next);
    setPhase("question");
  }

  // ---------- Cabeçalho da secção (muda com o estado) ----------

  const progress = `${two(Math.min(current + 1, stages.length))} / ${two(stages.length)}`;
  let eyebrow: string | null = null;
  let title = "Leva um commit até produção.";
  let aside: ReactNode = null;

  // Durante o jogo não se mostram pontos (só no relatório final); o cabeçalho mostra só os tempos.
  if (phase === "question" && run) {
    eyebrow = `Deploy em curso · ${progress}`;
    title = `Fase ${current + 1}: ${stage.label}`;
    // Contagem só enquanto se pode responder (depois de acertar, o tempo já não conta).
    aside = !passed && <Contagem inicio={run.stageStartedAt} now={now} />;
  } else if (phase === "incident" && incident) {
    eyebrow = `Deploy interrompido · ${progress}`;
    title = `Incidente em ${stage.label}.`;
    // MTTR: o mesmo intervalo de sempre (openedAt → closedAt), agora em destaque.
    aside = (
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <div className="font-mono">
            <p className="text-xs tracking-widest text-ink-soft uppercase">{incidentOpen ? "Em incidente · MTTR" : "Resolvido · MTTR"}</p>
            <span role="timer" aria-label={incidentOpen ? "Tempo em incidente" : "Tempo de recuperação"} className="mt-1 block text-2xl text-ink tabular-nums">
            {incidentOpen ? (
                // key: cada tentativa sem efeito recomeça os ciclos do pulso (mais rápidos).
                <span key={errosRec} aria-hidden className="sim-live mr-2 align-middle text-sm text-rust" data-urgent={errosRec > 0}>
                ●
              </span>
            ) : (
                <span aria-hidden className="mr-2 align-middle text-base text-moss">
                ✓
              </span>
            )}
              {formatClock((incident.closedAt ?? now) - incident.openedAt)}
          </span>
          </div>
        </div>
    );
  } else if (phase === "report") {
    eyebrow = `Deploy concluído · ${progress}`;
    title = "Em produção. Eis as tuas métricas.";
  }

  // ---------- Corpo ----------

  const runMeta = run && (
      <p className="mt-6 font-mono text-xs text-ink-soft">
        pipeline #{run.number} · commit {run.commit} → main
      </p>
  );

  let body: ReactNode;

  if (phase === "start") {
    body = (
        <div key="start" ref={startRef}>
          <div className="rounded-lg border border-line bg-paper-2/40 px-4 py-10 sm:px-8 md:px-12 md:py-14">
            <div className="mx-auto max-w-3xl">
              <PipelineTrack statuses={statuses} durations={[]} ready />
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
              <button type="button" onClick={() => swap([exitFade(startRef.current)], start)} className={primary}>
                Iniciar deploy →
              </button>
              <ComoFunciona />
              <a href={doraHref} className={textLink}>
                Rever as métricas DORA{" "}
                <span aria-hidden className={linkArrow}>
                →
              </span>
              </a>
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 border-t border-line/60 pt-8 font-mono text-xs text-ink-soft">
              {[`commit ${nextCommit} → main`, `${stages.length} fases · ${REGRAS.tempoLimite / 1000} s por pergunta`, "pontuação e métricas DORA no fim"].map((t) => (
                  <span key={t} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-line" aria-hidden />
                    {t}
              </span>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 border-y border-line py-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
            {[
              { glyph: "✓", color: "text-moss", label: "Certa", text: "A fase passa a verde e o pipeline avança." },
              { glyph: "✗", color: "text-rust", label: "Errada ou sem tempo", text: "Abre-se um incidente e tens de acertar numa pergunta de recuperação para continuar." },
              { glyph: "●", color: "text-ink", label: "No fim", text: "Recebes a tua pontuação e as métricas DORA da execução." },
            ].map((r) => (
                <div key={r.label} className="md:px-6 md:first:pl-0 md:last:pr-0">
                  <p className="font-mono text-xs tracking-widest text-ink uppercase">
                    <span className={r.color}>{r.glyph}</span> {r.label}
                  </p>
                  <p className="mt-2 text-ink-soft">{r.text}</p>
                </div>
            ))}
          </div>
        </div>
    );
  } else if (phase === "question") {
    body = (
        <>
          <PipelineTrack statuses={statuses} durations={durations} />
          {runMeta}
          <div key={`q-${current}`} ref={cardRef} className="sim-card-in mt-12 max-w-3xl border-l-2 border-rust pl-6">
            <p className={eyebrowCls}>Pergunta · {stage.label}</p>
            <h3 className="mt-2 text-2xl font-semibold md:text-3xl">{scenario.question.prompt}</h3>
            <Options question={scenario.question} selected={selected} onSelect={select} revealed={passed} wrong={wrongPick} />
            {passed ? (
                <div className="sim-rise mt-6">
                  <p className="font-semibold">
                    <span className="text-moss">✓</span> Certo. {stage.label} passou.
                  </p>
                  <p ref={feedbackRef} tabIndex={-1} className="mt-2 leading-relaxed text-ink-soft outline-none">
                    {scenario.question.explanation}
                  </p>
                  <button type="button" onClick={() => swap([exitLeft(cardRef.current)], advance)} className={`${primary} mt-6`}>
                    {isLast ? "Ver o relatório →" : `Avançar para ${stages[current + 1].label} →`}
                  </button>
                </div>
            ) : (
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button type="button" onClick={confirmStage} disabled={selected === null} className={primary}>
                    Confirmar resposta
                  </button>
                  <span className="font-mono text-xs text-ink-soft">Errar ou deixar acabar o tempo abre um incidente</span>
                </div>
            )}
          </div>
        </>
    );
  } else if (phase === "incident" && incident) {
    body = (
        <>
          <PipelineTrack statuses={statuses} durations={durations} />
          {runMeta}
          <div className="mt-12 max-w-3xl space-y-10">
            <div
                key={`alert-${incident.id}`}
                ref={alertRef}
                data-resolved={!incidentOpen}
                className={`sim-alert sim-drop rounded-r-lg border-l-2 p-6 ${incidentOpen ? "border-rust" : "border-moss"}`}
            >
              {/* Contorno: dois pulsos suaves ao abrir; um pulso mais curto a cada tentativa sem efeito. */}
              <span key={errosRec} aria-hidden className={`sim-ring ${errosRec ? "sim-ring-again" : ""}`} />
              <div className="flex flex-wrap justify-between gap-2 font-mono text-xs tracking-widest text-ink uppercase">
              <span>
                {incidentOpen ? <span className="text-rust">●</span> : <span className="text-moss">✓</span>} {incident.id} · severidade alta
              </span>
                <span className="text-ink-soft">
                {incidentOpen ? `aberto há ${formatLong(now - incident.openedAt)}` : "resolvido"}
                  {incidentOpen && errosRec > 0 && ` · ${errosRec} ${errosRec === 1 ? "tentativa" : "tentativas"} sem efeito`}
              </span>
              </div>
              <h3 className="mt-3 text-2xl font-semibold">{scenario.incident.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">
                {incident.timedOut ? "Não respondeste a tempo." : `A tua resposta: «${incident.answer}».`} {scenario.incident.detail}
              </p>
              <p className="mt-2 leading-relaxed text-ink-soft">
                O certo seria: <span className="text-ink">{scenario.question.options[scenario.question.answer]}</span>.
              </p>
              <p className="mt-4 font-mono text-xs text-ink-soft">
                <span className="text-moss">↺</span> {stage.rollback} · <span className="text-moss">✓</span> concluído
              </p>
            </div>

            <div key={`rec-${incident.id}`} ref={recoveryRef} className="sim-rise sim-rise-late border-l-2 border-ink pl-6">
              <p className={eyebrowCls}>
                <span className="font-medium text-ink">Hotfix necessário</span> · pergunta de recuperação
              </p>
              <h3 className="mt-2 text-2xl font-semibold md:text-3xl">{scenario.recovery.prompt}</h3>
              <Options question={scenario.recovery} selected={selected} onSelect={select} revealed={passed} tried={tried} />
              {passed ? (
                  <div className="sim-rise mt-6">
                    <p className="font-semibold">
                      <span className="text-moss">✓</span> Incidente resolvido. {stage.label} recuperada.
                    </p>
                    <p ref={feedbackRef} tabIndex={-1} className="mt-2 leading-relaxed text-ink-soft outline-none">
                      {scenario.recovery.explanation}
                    </p>
                    <button
                        type="button"
                        onClick={() => swap([exitUp(alertRef.current), exitLeft(recoveryRef.current)], advance)}
                        className={`${primary} mt-6`}
                    >
                      {isLast ? "Ver o relatório →" : "Retomar o pipeline →"}
                    </button>
                  </div>
              ) : (
                  <>
                    {errosRec > 0 && (
                        <p key={errosRec} className="sim-rise mt-4 text-sm text-ink-soft">
                          <span className="text-rust">✗</span> Essa ação não resolve o incidente. Tenta outra.
                        </p>
                    )}
                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <button type="button" onClick={confirmRecovery} disabled={selected === null} className={primary}>
                        Recuperar e continuar →
                      </button>
                      <span className="font-mono text-xs text-ink-soft">O tempo em incidente conta para o tempo de recuperação</span>
                    </div>
                  </>
              )}
            </div>
          </div>
        </>
    );
  } else if (phase === "report" && run?.finishedAt) {
    const restore = incidents.filter((i) => i.closedAt).map((i) => (i.closedAt ?? 0) - i.openedAt);
    const failed = incidents.length;
    const leadTime = run.finishedAt - run.startedAt;
    const failRate = (failed / stages.length) * 100;
    const metrics: DoraMetric[] = [
      {
        label: "Frequência de deploy",
        value: deploysText(deploys),
        count: { to: deploys, format: deploysText },
        note: "nesta sessão · elite: várias vezes por dia",
      },
      {
        label: "Lead time de alterações",
        value: formatLong(leadTime),
        count: { to: leadTime, format: formatLong },
        note: "do commit a produção · elite: menos de 1 dia ✓",
      },
      {
        label: "Taxa de falha de alterações",
        value: percentText(failRate),
        count: { to: failRate, format: percentText },
        note: `${failed} de ${stages.length} fases · elite ≈ 5 %`,
      },
      {
        label: "Tempo de recuperação",
        value: restore.length ? formatLong(average(restore)) : "—",
        count: restore.length ? { to: average(restore), format: formatLong } : undefined,
        note: restore.length ? "média por incidente · elite: menos de 1 hora ✓" : "sem incidentes",
      },
    ];

    body = (
        <>
          <PipelineTrack statuses={statuses} durations={durations} wave />
          <div key={`report-${deploys}`} ref={reportRef}>
            {/* Pontuação total e de onde veio (a soma das categorias dá o total). */}
            <div className="mt-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 border-b border-line pb-10">
              <div>
                <p className={eyebrowCls}>Pontuação</p>
                <p className="mt-2 text-6xl leading-none font-bold tracking-tight tabular-nums md:text-7xl">{formatarPontos(pontuacao.total)}</p>
                <p className="mt-3 font-mono text-xs text-ink-soft">de {formatarPontos(pontuacao.maximo)} possíveis</p>
              </div>
              <dl className="grid grid-cols-[auto_auto] gap-x-8 gap-y-1 font-mono text-sm">
                {[
                  { label: "Base (certas à primeira)", value: pontuacao.fases.reduce((s, f) => s + f.base, 0) },
                  { label: "Rapidez", value: pontuacao.fases.reduce((s, f) => s + f.rapidez, 0) },
                  { label: "Sequência", value: pontuacao.fases.reduce((s, f) => s + f.sequencia, 0) },
                  // Pontos das fases falhadas e recuperadas (só contam as tentativas).
                  { label: "Recuperações", value: pontuacao.fases.reduce((s, f) => s + f.recuperacao, 0) },
                ].map((c) => (
                    <div key={c.label} className="contents">
                      <dt className="text-ink-soft">{c.label}</dt>
                      <dd className="text-right text-ink tabular-nums">
                        {c.value < 0 ? `−${formatarPontos(-c.value)}` : formatarPontos(c.value)}
                      </dd>
                    </div>
                ))}
              </dl>
            </div>

            <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enviarPontuacao();
                }}
                className="mt-10 max-w-xl"
            >
              <label htmlFor="nome-leaderboard" className={eyebrowCls}>
                Entrar no leaderboard
              </label>
              {envio === "sent" ? (
                  <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold">
                    <span>
                      <span className="text-moss">✓</span> Pontuação enviada.
                    </span>
                    <a href="/leaderboard" className={textLink}>Ver leaderboard{" "}
                      <span aria-hidden className={linkArrow}>→</span>
                    </a>
                  </p>
              ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <input
                        id="nome-leaderboard"
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        maxLength={20}
                        autoComplete="nickname"
                        placeholder="O teu nome"
                        className="rounded-md border border-line bg-paper px-4 py-3 font-mono text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
                    />
                    <button type="submit" disabled={!nome.trim() || envio === "sending"} className={primary}>
                      {envio === "sending" ? "A enviar…" : "Enviar"}
                    </button>
                  </div>
              )}
              {envio === "error" && (
                  <p className="mt-3 text-sm text-ink-soft">
                    <span className="text-rust">✗</span> Não foi possível enviar. Tenta outra vez.
                  </p>
              )}
            </form>

            {/* 1. Resultado geral: resumo por fase, pontuação e métricas DORA. */}
            <section aria-labelledby="report-result-title" className="mt-10">
              <h3 id="report-result-title" className="text-2xl font-semibold">Resultado geral</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">Concluíste {stages.length} fases, {failed === 0 ? "sem incidentes" : `com ${failed} ${failed === 1 ? "incidente" : "incidentes"}`}.{failed === 0 ? " Todas as perguntas foram respondidas corretamente à primeira." : " Os incidentes foram recuperados para concluir o pipeline."}</p>
              <div className="mt-6 grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
                <ol className="divide-y divide-line border-y border-line">
                  {stages.map((s, i) => {
                    const inc = incidents.find((x) => x.stage === i); const pf = pontuacao.fases[i];
                    return <li key={s.id} className="grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-4"><span className="font-mono text-sm text-ink-soft">{two(i + 1)}</span><div><p className="text-xl font-semibold">{s.label}</p>{inc && <p className="mt-1 font-mono text-xs text-ink-soft"><span className="text-rust">●</span> 1 incidente · {inc.id}</p>}{pf && <p className="mt-1 font-mono text-xs text-ink-soft"><span className="text-ink">{formatarPontos(pf.total)} pontos</span> · {detalhePontos(pf, !!inc, errosRecuperacao(i))}</p>}</div><span className="font-mono text-sm text-ink-soft">{inc ? <><span className="text-rust">✗</span> → <span className="text-moss">✓</span></> : <span className="text-moss">✓</span>} {formatShort(durations[i] ?? 0)}</span></li>;
                  })}
                </ol><DoraCard metrics={metrics} level={levelFor(failed)} />
              </div>
            </section>

            {/* 4. Revisão detalhada das perguntas falhadas. */}
            <section aria-labelledby="report-errors-title" className="mt-12 border-t border-line pt-8"><h3 id="report-errors-title" className="text-2xl font-semibold">Revisão de erros</h3>
              {incidents.length === 0 ? <p className="mt-4 text-ink-soft">Não há perguntas falhadas para rever.</p> : incidents.map((inc) => { const i = inc.stage; const s = stages[i]; const q = s.scenarios[picks[i]].question; return <article key={inc.id} className="mt-6 space-y-3 border-b border-line pb-6"><p className="font-mono text-xs tracking-widest text-ink-soft uppercase">{s.label} · {inc.id}</p><h4 className="text-lg font-semibold">{q.prompt}</h4><p><span className="font-semibold">Resposta escolhida:</span> {inc.timedOut ? "Tempo esgotado (sem resposta)" : inc.answer}</p><p><span className="font-semibold">Resposta correta:</span> {q.options[q.answer]}</p><p className="leading-relaxed text-ink-soft"><span className="font-semibold text-ink">Explicação:</span> {q.explanation}</p></article>; })}
            </section>

            <p className="mt-6 max-w-xl font-mono text-xs leading-relaxed text-ink-soft">
              Valores desta simulação: os tempos são os que demoraste a responder. No DORA real medem-se ao longo de meses.
            </p>
            <ComoPontuar />
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <button type="button" onClick={() => swap([exitFade(reportRef.current)], start)} className={primary}>
                Novo deploy ↻
              </button>
              <a href={praticasHref} className={textLink}>
                Rever as práticas{" "}
                <span aria-hidden className={linkArrow}>
                →
              </span>
              </a>
            </div>
          </div>
        </>
    );
  }

  // ---------- Secção (mesma estrutura que components/Section.tsx) ----------

  return (
      <section
          ref={sectionRef}
          id="simulacao"
          aria-labelledby="simulacao-titulo"
          className={`scroll-mt-20 py-20 md:py-28 ${standalone ? "" : "border-t border-line"}`}
      >
        <div className="grid gap-6 md:grid-cols-[10rem_1fr]">
          <p className="font-mono text-xs text-rust">{index}</p>
          <div>
            {eyebrow && <p className={eyebrowCls}>{eyebrow}</p>}
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <Heading
                  id="simulacao-titulo"
                  ref={headingRef}
                  tabIndex={-1}
                  className={`max-w-2xl text-4xl font-semibold tracking-tight outline-none md:text-5xl ${eyebrow ? "mt-2" : ""}`}
              >
                {title}
              </Heading>
              {aside}
            </div>
            {phase === "start" && (
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
                  Cada pergunta é uma fase do pipeline. Acerta e a fase passa; erra e o pipeline parte, e tens de recuperar antes de continuar.
                </p>
            )}
            <div className="mt-12">{body}</div>
            <p className="sr-only" aria-live="polite">
              <span key={announcement.id}>{announcement.text}</span>
            </p>
          </div>
        </div>
        {/* Vinheta subtil enquanto o incidente está aberto (mais marcada depois de uma tentativa sem efeito). */}
        <div aria-hidden className="sim-vignette" data-on={incidentOpen} data-level={errosRec > 0 ? 1 : 0} />
      </section>
  );
}
