// Pontuação da simulação.
//
// A pontuação calcula-se só a partir do registo do deploy (o que aconteceu em cada fase), com
// uma função pura e números inteiros. Para a leaderboard, guarda-se o `registo` e a `versao`, e o
// servidor volta a calcular os pontos com esta mesma função, sem confiar no total enviado pelo browser.
// Se as regras mudarem, sobe-se a `versao`, para não misturar pontuações de regras diferentes.
//
// Ideia: acertar dá pontos (mais se for rápido e em sequência); falhar tira SEMPRE pontos.
// Tira menos se a recuperação for certa à primeira e rápida.

export const REGRAS = {
  versao: 2,

  /** Tempo máximo para responder a cada pergunta (da fase ou de recuperação). Acabar o tempo conta como errar. */
  tempoLimite: 45_000,

  /** Fase certa à primeira. */
  base: 1000,
  /** Bónus de rapidez: completo até `rapidoAte`, desce a direito até 0 no fim do tempo limite. */
  rapidezMax: 500,
  rapidoAte: 5_000, // ms: tempo para ler a pergunta, sem perder bónus
  /** Fases certas à primeira seguidas: +100 na 2.ª, +200 na 3.ª, … (volta a 0 quando se falha). */
  sequenciaPorFase: 100,

  /** Fase falhada: perde sempre `falha`, mais o que a recuperação correr mal. */
  falha: 250,
  /** Cada tentativa errada na recuperação (inclui deixar acabar o tempo). */
  porTentativaErrada: 150,
  /** Tempo com o incidente aberto: nada até `tempoSemPerda`, depois até `tempoPerdaMax` a crescer a direito até `tempoPerdaAte`. */
  tempoSemPerda: 10_000,
  tempoPerdaMax: 250,
  tempoPerdaAte: 60_000,
  /** O máximo que uma fase falhada pode tirar. */
  perdaMaximaFase: 1000,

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
  /** Só quando falhou: tentativas erradas na recuperação (contando os tempos esgotados) e ms com o incidente aberto. */
  recuperacao?: { tentativasErradas: number; tempoIncidente: number };
};

export type PontosFase = {
  fase: string;
  /** Ganhos (fase certa). */
  base: number;
  rapidez: number;
  sequencia: number;
  /** Perdas (fase falhada), sempre ≤ 0. */
  falha: number;
  tentativas: number;
  tempo: number;
  total: number;
};

export type Pontuacao = {
  versao: number;
  /** Total do deploy (nunca abaixo de 0). */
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
    if (r.certaAPrimeira && !r.tempoEsgotado) {
      seguidas += 1;
      const base = REGRAS.base;
      const rapidez = descer(r.tempoResposta, REGRAS.rapidezMax, REGRAS.rapidoAte, REGRAS.tempoLimite);
      const sequencia = REGRAS.sequenciaPorFase * (seguidas - 1);
      return { fase: r.fase, base, rapidez, sequencia, falha: 0, tentativas: 0, tempo: 0, total: base + rapidez + sequencia };
    }

    seguidas = 0;
    const falha = -REGRAS.falha;
    // A meio do incidente (ainda sem recuperação) já conta a perda da falha.
    const erros = r.recuperacao ? Math.max(0, Math.floor(r.recuperacao.tentativasErradas)) : 0;
    const tentativas = -erros * REGRAS.porTentativaErrada;
    const tempo = r.recuperacao
      ? -(REGRAS.tempoPerdaMax - descer(r.recuperacao.tempoIncidente, REGRAS.tempoPerdaMax, REGRAS.tempoSemPerda, REGRAS.tempoPerdaAte))
      : 0;
    const total = Math.max(-REGRAS.perdaMaximaFase, falha + tentativas + tempo);
    return { fase: r.fase, base: 0, rapidez: 0, sequencia: 0, falha, tentativas, tempo, total };
  });

  return {
    versao: REGRAS.versao,
    total: Math.max(0, fases.reduce((soma, f) => soma + f.total, 0)),
    maximo: pontuacaoMaxima(totalFases),
    fases,
  };
}

/** 10 500 / −480 (separador de milhares e sinal à portuguesa). */
export const formatarPontos = (n: number) => (n < 0 ? `−${(-n).toLocaleString("pt-PT")}` : n.toLocaleString("pt-PT"));
