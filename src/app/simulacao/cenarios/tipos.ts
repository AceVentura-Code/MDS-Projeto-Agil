export type Question = {
  prompt: string;
  /** Sempre 4 opções. */
  options: string[];
  /** Índice da opção correta dentro de `options` (0 = A, 1 = B, 2 = C, 3 = D). */
  answer: number;
  /** Mostrada depois de a resposta ser confirmada. */
  explanation: string;
  /** Etiquetas opcionais para organização pedagógica e relatório. */
  level?: "basico" | "intermedio" | "avancado";
  topic?: string;
};

/** Uma pergunta da fase, o incidente que a resposta errada provoca e a pergunta para recuperar. */
export type Scenario = {
  question: Question;
  /** O que corre mal quando a resposta da fase está errada. */
  incident: { title: string; detail: string };
  recovery: Question;
};

export type Stage = {
  id: string;
  label: string;
  /** Linha do rollback mostrada no incidente (igual para todos os cenários da fase). */
  rollback: string;
  /** Em cada deploy sai um destes cenários ao calhas. */
  scenarios: Scenario[];
};
