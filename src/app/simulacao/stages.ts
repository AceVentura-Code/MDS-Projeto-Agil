export type Question = {
  prompt: string;
  options: string[];
  /** Índice da opção correta dentro de `options`. */
  answer: number;
  /** Mostrada depois de a resposta ser confirmada. */
  explanation: string;
};

export type Stage = {
  id: string;
  label: string;
  question: Question;
  /** O que corre mal quando a resposta da fase está errada. */
  incident: { title: string; detail: string; rollback: string };
  recovery: Question;
};

export const stages: Stage[] = [
  {
    id: "commit",
    label: "Commit",
    question: {
      prompt: "Antes de uma alteração entrar no ramo principal, o que deve acontecer?",
      options: [
        "Nada: a pipeline trata de tudo depois",
        "Ser uma alteração pequena, revista por outra pessoa num pull request",
        "Juntar o trabalho de duas semanas num único commit grande",
        "Desativar os testes para o push ser mais rápido",
      ],
      answer: 1,
      explanation:
        "Alterações pequenas e revistas por pares integram-se depressa e partem menos coisas. É a base da integração contínua.",
    },
    incident: {
      title: "Entrou no main um commit enorme que ninguém reviu.",
      detail: "Sem revisão e com semanas de trabalho de uma vez, o ramo principal deixou de compilar para toda a equipa.",
      rollback: "commit revertido · ramo main reposto",
    },
    recovery: {
      prompt: "Como evitas que isto se repita?",
      options: [
        "Fazer commits só no fim do sprint",
        "Exigir pull requests pequenos, com revisão e pipeline verde antes do merge",
        "Dar permissão de push direto a toda a gente",
        "Apagar o histórico do Git",
      ],
      answer: 1,
      explanation: "Regras de proteção do ramo principal (revisão + pipeline verde) impedem que o erro volte a entrar.",
    },
  },
  {
    id: "build",
    label: "Build",
    question: {
      prompt: "O que deve sair da fase de build?",
      options: [
        "Um artefacto diferente em cada máquina, conforme o que lá estiver instalado",
        "Um artefacto reprodutível e versionado, gerado pela pipeline",
        "Um .zip enviado por email à equipa de operações",
        "Nada: compila-se diretamente no servidor de produção",
      ],
      answer: 1,
      explanation:
        "Se compila na pipeline, compila em qualquer lado: o mesmo artefacto passa por todas as fases até produção.",
    },
    incident: {
      title: "O build falhou: «na minha máquina funciona».",
      detail: "O artefacto dependia de bibliotecas instaladas só no portátil de quem fez o commit.",
      rollback: "pipeline parado · artefacto rejeitado",
    },
    recovery: {
      prompt: "O que corriges primeiro?",
      options: [
        "Copiar o portátil para o servidor",
        "Ignorar o erro e correr o build outra vez",
        "Fixar as versões das dependências e compilar sempre na pipeline",
        "Desligar o build automático",
      ],
      answer: 2,
      explanation: "Dependências fixas e builds feitos sempre no mesmo sítio tornam o resultado previsível.",
    },
  },
  {
    id: "test",
    label: "Test",
    question: {
      prompt: "Quando devem correr os testes automáticos?",
      options: [
        "Só antes de cada release, para poupar tempo",
        "A cada alteração, na pipeline, antes de juntar ao ramo principal",
        "Manualmente, por uma equipa de QA, no fim do sprint",
        "Só em produção, com utilizadores reais",
      ],
      answer: 1,
      explanation:
        "Testes a cada alteração dão feedback em minutos, quando o erro ainda é barato de corrigir (shift-left).",
    },
    incident: {
      title: "Um bug passou para a fase seguinte sem ser testado.",
      detail: "Sem testes na pipeline, um erro no cálculo do carrinho de compras só foi descoberto mais tarde.",
      rollback: "pipeline parado · merge bloqueado",
    },
    recovery: {
      prompt: "Qual é a correção certa?",
      options: [
        "Escrever um teste que apanhe o bug e pô-lo a correr na pipeline",
        "Pedir aos utilizadores para reportarem erros",
        "Aumentar o tempo entre releases",
        "Comentar os testes que falham",
      ],
      answer: 0,
      explanation: "Cada bug encontrado deve dar origem a um teste automático, para nunca mais passar despercebido.",
    },
  },
  {
    id: "staging",
    label: "Staging",
    question: {
      prompt: "Para que serve o ambiente de staging?",
      options: [
        "Validar a alteração num ambiente igual ao de produção, antes de lançar",
        "É opcional: pode-se saltar e fazer deploy direto para produção",
        "Guardar backups da base de dados",
        "Testar código que ainda não está terminado",
      ],
      answer: 0,
      explanation:
        "Staging reproduz produção (configuração, dados, migrações). É lá que aparecem os problemas que os testes não apanham.",
    },
    incident: {
      title: "A migração da base de dados falhou em staging.",
      detail: "Sem validar num ambiente igual ao de produção, a alteração partiu o esquema da base de dados.",
      rollback: "staging reposto na v1.4.2 (última versão estável)",
    },
    recovery: {
      prompt: "O que fazes a seguir?",
      options: [
        "Repetir o deploy sem mudar nada",
        "Corrigir a migração, validar em staging e escrever um post-mortem sem culpa",
        "Desligar os alertas da monitorização",
        "Descobrir quem fez o commit e culpá-lo",
      ],
      answer: 1,
      explanation: "Corrige-se a causa, valida-se outra vez e aprende-se com o incidente, sem procurar culpados.",
    },
  },
  {
    id: "producao",
    label: "Produção",
    question: {
      prompt: "Qual é a forma mais segura de lançar em produção?",
      options: [
        "Tudo de uma vez, à sexta-feira à noite",
        "Copiar os ficheiros à mão para o servidor",
        "Juntar várias releases numa só, grande",
        "Aos poucos (canary ou feature flags), com rollback automático preparado",
      ],
      answer: 3,
      explanation:
        "Lançar aos poucos limita o impacto de um erro, e o rollback automático repõe a versão anterior em segundos.",
    },
    incident: {
      title: "O deploy deixou 30 % dos pedidos com erro.",
      detail: "Lançado de uma vez e sem forma rápida de voltar atrás, o erro chegou a todos os utilizadores.",
      rollback: "rollback → v1.4.2 (última versão estável)",
    },
    recovery: {
      prompt: "Qual é a primeira coisa a fazer?",
      options: [
        "Corrigir diretamente no servidor de produção",
        "Fazer rollback para a última versão estável e investigar depois",
        "Esperar que o tráfego baixe",
        "Desligar o site até segunda-feira",
      ],
      answer: 1,
      explanation: "Primeiro repõe-se o serviço; a causa investiga-se com calma, já sem utilizadores afetados.",
    },
  },
  {
    id: "monitorizacao",
    label: "Monitorização",
    question: {
      prompt: "Depois do deploy, como sabes que está tudo bem?",
      options: [
        "Se ninguém se queixar, está tudo bem",
        "Abrindo o site uma vez no browser",
        "Com métricas, logs e alertas ligados aos SLOs",
        "Vendo o uso de CPU uma vez por mês",
      ],
      answer: 2,
      explanation:
        "Observabilidade é saber o que se passa no sistema através de métricas, logs e traces, e ser avisado antes dos utilizadores.",
    },
    incident: {
      title: "Os utilizadores deram pela falha antes de qualquer alerta.",
      detail: "Sem alertas, um aumento de latência passou despercebido durante horas.",
      rollback: "rollback → v1.4.2 enquanto se investiga",
    },
    recovery: {
      prompt: "O que deve sair deste incidente?",
      options: [
        "Mais reuniões de ponto de situação",
        "Um servidor novo, por precaução",
        "Uma regra: deixar de fazer deploys",
        "Um alerta ligado ao SLO de latência e um post-mortem sem culpa",
      ],
      answer: 3,
      explanation: "O incidente transforma-se em melhoria: um alerta que o teria detetado e lições partilhadas pela equipa.",
    },
  },
];
