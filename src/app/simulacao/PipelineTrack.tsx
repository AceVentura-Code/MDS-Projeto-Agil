import type { CSSProperties } from "react";
import { formatShort, type StageStatus } from "./metrics";
import { stages } from "./cenarios";

type Props = {
  statuses: StageStatus[];
  durations: (number | undefined)[];
  /** No ecrã inicial a primeira fase aparece como "pronta". */
  ready?: boolean;
  /** No relatório: uma onda verde breve percorre os nós. */
  wave?: boolean;
};

const statusText: Record<StageStatus, string> = {
  pending: "em espera",
  running: "a correr",
  passed: "passou",
  failed: "falhou",
  recovered: "recuperada",
  blocked: "bloqueada",
};

const glyph: Partial<Record<StageStatus, { char: string; color: string }>> = {
  running: { char: "●", color: "text-ink" },
  passed: { char: "✓", color: "text-moss" },
  failed: { char: "✗", color: "text-rust" },
  recovered: { char: "↺", color: "text-rust" },
};

const done = (s: StageStatus | undefined) => s === "passed" || s === "recovered";

// Centro de cada coluna da grelha de 6, em percentagem da largura.
const center = (i: number) => `${((i + 0.5) / stages.length) * 100}%`;
const segmentWidth = `${100 / stages.length}%`;

function Node({ status, ready, index, wave }: { status: StageStatus; ready: boolean; index: number; wave: boolean }) {
  let dot;
  if (done(status)) {
    // O ✓ aparece depois de a ligação chegar ao nó (sim-glyph-late).
    dot = (
      <div
        className={`relative flex size-6 items-center justify-center rounded-full bg-moss text-sm leading-none font-bold text-paper ${status === "recovered" ? "outline-2 outline-offset-2 outline-rust" : ""}`}
      >
        <span key={status} className="sim-glyph sim-glyph-late">
          ✓
        </span>
      </div>
    );
  } else if (status === "failed") {
    dot = (
      <div className="relative flex size-6 items-center justify-center rounded-full bg-rust text-sm leading-none font-bold text-paper">
        <span key={status} className="sim-glyph">
          ✗
        </span>
      </div>
    );
  } else if (status === "running" || ready) {
    dot = (
      <div
        className={`relative flex size-6 items-center justify-center rounded-full border-[1.5px] border-ink bg-paper ${status === "running" ? "outline-2 outline-offset-[3px] outline-rust" : ""}`}
      >
        <div className="size-2 rounded-full bg-ink" />
      </div>
    );
  } else {
    dot = <div className="relative size-6 rounded-full border-[1.5px] border-line bg-paper" />;
  }

  // Fase bloqueada: só o nó fica esbatido; os textos ficam legíveis (ink-soft).
  return (
    <span className={`sim-dim relative grid place-items-center ${status === "blocked" ? "opacity-40" : ""}`}>
      {done(status) && (
        <span aria-hidden className={`sim-halo ${wave ? "sim-halo-wave" : "sim-halo-glow"}`} style={{ "--i": index } as CSSProperties} />
      )}
      {dot}
    </span>
  );
}

export default function PipelineTrack({ statuses, durations, ready = false, wave = false }: Props) {
  const current = statuses.findIndex((s) => s === "running" || s === "failed");

  return (
    <div>
      <div className="relative">
        {/* Linhas entre as fases, ao nível do centro dos nós (35px = etiqueta + espaço + meio nó).
            A base é cinzenta; a ligação para a fase a correr é tracejada e em movimento. */}
        <svg className="pointer-events-none absolute top-[35px] left-0 h-[2px] w-full overflow-visible" aria-hidden>
          {stages.slice(1).map((s, i) => {
            const flow = statuses[i + 1] === "running";
            return (
              <line
                key={s.id}
                x1={center(i)}
                x2={center(i + 1)}
                y1={1}
                y2={1}
                stroke={flow ? "var(--color-ink-soft)" : "var(--color-line)"}
                strokeWidth={2}
                className={flow ? "flow sim-flow-brief" : undefined}
              />
            );
          })}
        </svg>

        {/* Preenchimentos por cima da base: verde enche da esquerda para a direita quando a fase seguinte passa;
            cor de ferrugem aparece de uma vez, com uma breve variação de opacidade, quando falha. */}
        <div className="pointer-events-none absolute top-[35px] left-0 h-[2px] w-full" aria-hidden>
          {stages.slice(1).map((s, i) => {
            const next = statuses[i + 1];
            return (
              <span key={s.id} className="absolute inset-y-0" style={{ left: center(i), width: segmentWidth }}>
                <span
                  data-on={next === "failed" || next === "recovered"}
                  className={`sim-fill sim-fill-instant bg-rust ${next === "failed" ? "sim-falter" : ""}`}
                />
                <span data-on={done(next)} className="sim-fill bg-moss" />
              </span>
            );
          })}
        </div>

        <ol className="relative grid grid-cols-6" aria-label="Fases do pipeline">
          {stages.map((s, i) => {
            const status = statuses[i];
            const isReady = ready && i === 0;
            const g = isReady ? { char: "●", color: "text-ink" } : glyph[status];
            const text = isReady ? "pronta" : statusText[status];
            const duration = durations[i];
            const strong = isReady || (status !== "pending" && status !== "blocked");

            return (
              <li key={s.id} className="flex flex-col items-center gap-2">
                <span className="sr-only">
                  {s.label}: {text}
                  {duration !== undefined ? `, ${formatShort(duration)}` : ""}
                </span>
                <span className="font-mono text-[10px] text-ink-soft" aria-hidden>
                  {duration !== undefined ? formatShort(duration) : String(i + 1).padStart(2, "0")}
                </span>
                <Node status={status} ready={isReady} index={i} wave={wave} />
                <span className={`hidden font-mono text-[10px] tracking-widest uppercase sm:block ${strong ? "font-medium text-ink" : "text-ink-soft"}`} aria-hidden>
                  {s.label}
                </span>
                <span className="hidden font-mono text-[10px] text-ink-soft sm:block" aria-hidden>
                  {g && <span className={g.color}>{g.char} </span>}
                  {text}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Em ecrãs estreitos os nomes não cabem: mostra-se só a fase atual. */}
      {current >= 0 && (
        <p className="mt-4 text-center font-mono text-xs text-ink-soft sm:hidden" aria-hidden>
          Fase {current + 1} de {stages.length} · <span className="text-ink">{stages[current].label}</span> · {statusText[statuses[current]]}
        </p>
      )}
    </div>
  );
}
