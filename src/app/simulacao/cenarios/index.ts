// Perguntas da simulação (quiz), organizadas por fase do pipeline: um ficheiro por fase.
//
// Cada fase tem vários cenários. Um cenário é: a pergunta da fase, o incidente que uma resposta
// errada abre e a pergunta de recuperação. Em cada deploy sai um cenário ao calhas por fase.
//
// Para acrescentar uma pergunta: copiar um cenário no ficheiro da fase e mudar o texto.
// - 4 opções; `answer` é a posição da certa (0 = A, 1 = B, 2 = C, 3 = D). Variar a posição.
// - O conteúdo deve vir das páginas do site (DevOps, Platform Engineering, glossário).
// Ao correr `npm run dev`, a consola avisa se alguma pergunta estiver mal formada.

import { build } from "./build";
import { commit } from "./commit";
import { monitorizacao } from "./monitorizacao";
import { producao } from "./producao";
import { staging } from "./staging";
import { test } from "./test";
import type { Question, Stage } from "./tipos";

export type { Question, Scenario, Stage } from "./tipos";

/** As fases, pela ordem do pipeline. */
export const stages: Stage[] = [commit, build, test, staging, producao, monitorizacao];

/**
 * Escolhe um cenário por fase para um novo deploy. Sempre que possível evita repetir o cenário
 * que saiu na mesma fase no deploy anterior.
 */
export function pickScenarios(previous?: number[]) {
  return stages.map((stage, i) => {
    const options = stage.scenarios.map((_, j) => j).filter((j) => stage.scenarios.length === 1 || j !== previous?.[i]);
    return options[Math.floor(Math.random() * options.length)];
  });
}

/** Problemas nas perguntas (opções em falta, resposta fora do sítio, perguntas repetidas…). */
export function checkScenarios(list: Stage[] = stages) {
  const problems: string[] = [];
  const prompts = new Map<string, string>();

  const checkQuestion = (q: Question, where: string) => {
    if (!q.prompt.trim()) problems.push(`${where}: pergunta vazia`);
    if (q.options.length !== 4) problems.push(`${where}: tem ${q.options.length} opções (devem ser 4)`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) problems.push(`${where}: "answer" fora das opções`);
    if (new Set(q.options).size !== q.options.length) problems.push(`${where}: opções repetidas`);
    if (q.options.some((o) => !o.trim())) problems.push(`${where}: opção vazia`);
    if (!q.explanation.trim()) problems.push(`${where}: falta a explicação`);
    const seen = prompts.get(q.prompt);
    if (seen && !where.endsWith("recuperação")) problems.push(`${where}: pergunta repetida (igual a ${seen})`);
    if (!where.endsWith("recuperação")) prompts.set(q.prompt, where);
  };

  for (const stage of list) {
    if (!stage.scenarios.length) problems.push(`${stage.id}: sem cenários`);
    stage.scenarios.forEach((s, i) => {
      const where = `${stage.id} #${i + 1}`;
      checkQuestion(s.question, `${where} pergunta`);
      checkQuestion(s.recovery, `${where} recuperação`);
      if (!s.incident.title.trim() || !s.incident.detail.trim()) problems.push(`${where}: incidente incompleto`);
    });
  }
  return problems;
}

if (import.meta.env.DEV) {
  const problems = checkScenarios();
  if (problems.length) console.warn(`Simulação: ${problems.length} problema(s) nas perguntas:\n- ${problems.join("\n- ")}`);
}
