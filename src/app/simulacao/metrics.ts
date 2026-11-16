export type StageStatus = "pending" | "running" | "passed" | "failed" | "recovered" | "blocked";

export type Incident = {
  id: string;
  stage: number;
  /** A resposta errada que abriu o incidente ("" se o tempo acabou sem resposta). */
  answer: string;
  /** O incidente abriu porque o tempo para responder acabou. */
  timedOut?: boolean;
  openedAt: number;
  closedAt?: number;
};

export type Level = "Elite" | "Alto" | "Médio" | "Baixo";

const seconds = (ms: number) => Math.max(0, Math.round(ms / 1000));

/** 00:42 — relógio do cabeçalho. */
export function formatClock(ms: number) {
  const s = seconds(ms);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** 0:42 — duração de uma fase. */
export function formatShort(ms: number) {
  const s = seconds(ms);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** 2 min 41 s — valores do relatório. */
export function formatLong(ms: number) {
  const s = seconds(ms);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m} min ${s % 60} s` : `${s} s`;
}

/**
 * Nível desta execução, pela taxa de falha (fases falhadas em 6).
 * É uma simplificação para a simulação: o DORA real usa as quatro métricas
 * medidas ao longo de meses.
 */
export function levelFor(failedStages: number): Level {
  if (failedStages === 0) return "Elite";
  if (failedStages === 1) return "Alto";
  if (failedStages <= 3) return "Médio";
  return "Baixo";
}

export function average(values: number[]) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}
