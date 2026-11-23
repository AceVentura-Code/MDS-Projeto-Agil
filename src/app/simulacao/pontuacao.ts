// Pontuação da simulação.
//
// A pontuação calcula-se só a partir do registo do deploy (o que aconteceu em cada fase), com
// uma função pura e números inteiros. Para a leaderboard, guarda-se o `registo` e a `versao`, e o
// servidor volta a calcular os pontos com esta mesma função, sem confiar no total enviado pelo browser.
// Se as regras mudarem, sobe-se a `versao`, para não misturar pontuações de regras diferentes.
//
// Ideia: acertar dá pontos (mais se for rápido e em sequência). Falhar a fase dá menos: só se ganha
// o que a recuperação valer, que baixa com cada tentativa errada (o tempo não conta). Se só se
// acertar na última opção (a única que sobra), a recuperação vale 0.

export const REGRAS = {
  versao: 3,

  /** Tempo máximo para responder à pergunta da fase (a recuperação não tem limite). Acabar o tempo conta como errar. */
  tempoLimite: 45_000,

  /** Fase certa à primeira. */
  base: 1000,
  /** Bónus de rapidez: completo até `rapidoAte`, desce a direito até 0 no fim do tempo limite. */
  rapidezMax: 500,
  rapidoAte: 5_000, // ms: tempo para ler a pergunta, sem perder bónus
  /** Fases certas à primeira seguidas: +100 na 2.ª, +200 na 3.ª, … (volta a 0 quando se falha). */
  sequenciaPorFase: 100,

  /** Fase falhada e recuperada: até `recuperacaoMax`, a baixar por igual a cada tentativa errada (a recuperação não tem tempo limite). */
  recuperacaoMax: 300,
  /** Tentativas erradas possíveis antes de sobrar só uma opção (4 opções → 3): aí a recuperação vale 0. */
  tentativasRecuperacao: 3,

  /** Tempos acima disto contam como este valor (evita números estranhos se o separador ficar aberto horas). */
  tempoMaximo: 60 * 60 * 1000,
} as const;

/** O que aconteceu numa fase. É isto que se guarda para a leaderboard. */
export type RegistoFase = {
  /** Id da fase ("commit", "build", …). */
  fase: string;
  /** Índice do cenário sorteado nessa fase. */
  cenario: number;
  /** Acertou na pergunta da fase à primeira (e dentro do tempo)? */
  certaAPrimeira: boolean;
  /** ms desde a pergunta da fase aparecer até responder (ou até acabar o tempo). */
  tempoResposta: number;
  /** A pergunta da fase ficou sem resposta porque o tempo acabou. */
  tempoEsgotado?: boolean;
  /** Só quando falhou: tentativas erradas na recuperação e ms com o incidente aberto (este só para o MTTR). */
  recuperacao?: { tentativasErradas: number; tempoIncidente: number };
};

export type PontosFase = {
  fase: string;
  /** Fase certa à primeira. */
  base: number;
  rapidez: number;
  sequencia: number;
  /** Fase falhada e recuperada (0 enquanto o incidente está aberto). */
  recuperacao: number;
  total: number;
};

export type Pontuacao = {
  versao: number;
  /** Total do deploy. */
  total: number;
  /** Máximo possível com `totalFases` fases (todas certas à primeira e rápidas). */
  maximo: number;
  fases: PontosFase[];
};

const limitar = (ms: number) => Math.min(Math.max(Number.isFinite(ms) ? ms : REGRAS.tempoMaximo, 0), REGRAS.tempoMaximo);

/** Valor que vai de `max` (até `inicio` ms) a 0 (a partir de `fim` ms), a direito. */
function descer(ms: number, max: number, inicio: number, fim: number) {
  const t = limitar(ms);
  if (t <= inicio) return max;
  if (t >= fim) return 0;
  return Math.round((max * (fim - t)) / (fim - inicio));
}

/** Pontos máximos de um deploy com `n` fases. */
export function pontuacaoMaxima(n: number) {
  let total = 0;
  for (let i = 0; i < n; i++) total += REGRAS.base + REGRAS.rapidezMax + REGRAS.sequenciaPorFase * i;
  return total;
}

/** Calcula a pontuação a partir do registo das fases (pode ser parcial, a meio do deploy). */
export function calcularPontuacao(registo: RegistoFase[], totalFases = registo.length): Pontuacao {
  let seguidas = 0;
  const fases = registo.map((r): PontosFase => {
    const zero = { fase: r.fase, base: 0, rapidez: 0, sequencia: 0, recuperacao: 0 };
    if (r.certaAPrimeira && !r.tempoEsgotado) {
      seguidas += 1;
      const base = REGRAS.base;
      const rapidez = descer(r.tempoResposta, REGRAS.rapidezMax, REGRAS.rapidoAte, REGRAS.tempoLimite);
      const sequencia = REGRAS.sequenciaPorFase * (seguidas - 1);
      return { ...zero, base, rapidez, sequencia, total: base + rapidez + sequencia };
    }

    seguidas = 0;
    // A meio do incidente (ainda sem recuperação) a fase ainda não vale nada.
    if (!r.recuperacao) return { ...zero, total: 0 };
    const n = REGRAS.tentativasRecuperacao;
    const erros = Math.min(n, Math.max(0, Math.floor(r.recuperacao.tentativasErradas)));
    // Só contam as tentativas (o tempo não dá bónus): acertar só na última opção, a única que sobra, vale 0.
    const recuperacao = Math.round((REGRAS.recuperacaoMax * (n - erros)) / n);
    return { ...zero, recuperacao, total: recuperacao };
  });

  return {
    versao: REGRAS.versao,
    total: fases.reduce((soma, f) => soma + f.total, 0),
    maximo: pontuacaoMaxima(totalFases),
    fases,
  };
}

/** 10 500 / −480 (separador de milhares e sinal à portuguesa). */
export const formatarPontos = (n: number) => (n < 0 ? `−${(-n).toLocaleString("pt-PT")}` : n.toLocaleString("pt-PT"));
