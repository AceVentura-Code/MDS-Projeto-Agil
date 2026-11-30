import type { Stage } from "./tipos";

// Fase 1 — Commit: controlo de versões, revisão, integração contínua, GitOps e planeamento.
export const commit: Stage = {
  id: "commit",
  label: "Commit",
  rollback: "commit revertido · ramo main reposto",
  scenarios: [
    {
      question: {
        prompt: "Antes de uma alteração entrar no ramo principal, o que deve acontecer?",
        options: [
          "Ser integrada logo, porque a pipeline apanha qualquer problema depois",
          "Ser agrupada com outras alterações do sprint num único merge",
          "Ser pequena e revista por outra pessoa num pull request",
          "Ser aprovada pelo responsável da equipa, que faz o merge à mão",
        ],
        answer: 2,
        explanation:
            "Alterações pequenas e revistas por pares integram-se depressa e partem menos coisas. É a base da integração contínua.",
      },
      incident: {
        title: "Entrou no main um commit enorme que ninguém reviu.",
        detail: "Sem revisão e com semanas de trabalho de uma vez, o ramo principal deixou de compilar para toda a equipa.",
      },
      recovery: {
        prompt: "Como evitas que isto se repita?",
        options: [
          "Proteger o main: pull requests pequenos, revisão e pipeline verde",
          "Dar push direto só aos programadores mais experientes da equipa",
          "Fazer commits maiores e menos frequentes, para haver menos merges",
          "Rever o main depois de cada merge e reverter o que estiver mal",
        ],
        answer: 0,
        explanation: "Regras de proteção do ramo principal (revisão + pipeline verde) impedem que o erro volte a entrar.",
      },
    },
    {
      question: {
        prompt: "Para que serve o controlo de versões?",
        options: [
          "Para guardar uma cópia de segurança do código no fim de cada sprint",
          "Para garantir que só uma pessoa de cada vez mexe em cada ficheiro",
          "Para compilar e testar automaticamente o código a cada alteração enviada",
          "Para registar cada alteração, com autor, histórico e forma de a desfazer",
        ],
        answer: 3,
        explanation:
            "Com controlo de versões todo o código fica registado: vê-se quem mudou o quê e qualquer alteração pode ser desfeita.",
      },
      incident: {
        title: "Uma alteração partiu o main e ninguém sabe o que mudou.",
        detail: "Sem histórico das alterações, não há forma rápida de ver o que mudou nem de voltar à versão anterior.",
      },
      recovery: {
        prompt: "O que fazes primeiro?",
        options: [
          "Pedir a todos que parem e procurar o erro ficheiro a ficheiro",
          "Reverter o commit que partiu o main e corrigir num ramo à parte",
          "Corrigir diretamente no main, o mais depressa possível, sem revisão",
          "Voltar à última cópia local de quem tiver o código mais antigo",
        ],
        answer: 1,
        explanation: "Com o histórico no Git, desfazer é um comando (git revert). A correção segue depois pelo caminho normal.",
      },
    },
    {
      question: {
        prompt: "O que é integração contínua?",
        options: [
          "Integrar cada alteração no main e testá-la logo, de forma automática",
          "Juntar o trabalho de cada ramo numa integração feita uma vez por semana",
          "Ter uma pessoa a validar à mão cada alteração antes de ser integrada",
          "Testar tudo num ambiente à parte antes de cada lançamento",
        ],
        answer: 0,
        explanation: "Na integração contínua cada alteração é testada automaticamente assim que é enviada, e os erros aparecem cedo.",
      },
      incident: {
        title: "Duas semanas de trabalho não encaixam umas nas outras.",
        detail: "Cada pessoa trabalhou no seu ramo durante semanas. Ao juntar tudo surgiram dezenas de conflitos e o build parou.",
      },
      recovery: {
        prompt: "Como evitas uma nova integração destas?",
        options: [
          "Deixar a integração para o fim do projeto, quando houver mais tempo",
          "Escolher uma pessoa que resolva sempre os conflitos das integrações",
          "Manter um ramo por funcionalidade até estar tudo pronto e testado",
          "Integrar alterações pequenas todos os dias, com testes a cada push",
        ],
        answer: 3,
        explanation: "Quanto mais vezes se integra, menores são as diferenças e mais fáceis os conflitos de resolver.",
      },
    },
    {
      question: {
        prompt: "Além de apanhar erros, para que serve a revisão de código num pull request?",
        options: [
          "Para garantir que nenhum erro chega ao main, o que dispensa os testes",
          "Para medir o desempenho de cada programador ao longo do sprint",
          "Para partilhar o conhecimento do código por toda a equipa",
          "Para dar a uma pessoa o controlo final sobre o que entra no código",
        ],
        answer: 2,
        explanation:
            "Quem revê fica a conhecer aquela parte do código. Assim o conhecimento não fica preso numa só pessoa.",
      },
      incident: {
        title: "Só uma pessoa sabe mexer no módulo de pagamentos, e está de férias.",
        detail: "As alterações a esse módulo nunca foram revistas por mais ninguém. Agora há um erro e ninguém sabe por onde começar.",
      },
      recovery: {
        prompt: "O que mudas na forma de trabalhar?",
        options: [
          "Passar a rever as alterações em pull requests, para o módulo ter mais donos",
          "Esperar que a pessoa volte de férias e pedir-lhe que explique tudo",
          "Pedir a essa pessoa que escreva um documento e continue a fazer tudo sozinha",
          "Proibir alterações ao módulo até ele estar completamente documentado",
        ],
        answer: 0,
        explanation: "Com revisão por pares o conhecimento circula, e a equipa deixa de depender de uma só pessoa.",
      },
    },
    {
      question: {
        prompt: "No GitOps, onde está o estado desejado do sistema?",
        options: [
          "Na cabeça de quem gere os servidores, que aplica as mudanças à mão",
          "No Git, com um agente a acertar o sistema pelo que lá está escrito",
          "Numa ferramenta de monitorização que guarda a configuração atual",
          "Em cada servidor, num ficheiro editado por quem tem acesso à máquina",
        ],
        answer: 1,
        explanation:
            "No GitOps a configuração vive no Git. Qualquer mudança é um commit revisto, e um agente põe o sistema igual ao repositório.",
      },
      incident: {
        title: "Alguém mudou a configuração à mão no servidor.",
        detail: "A alteração não ficou registada em lado nenhum, e o próximo deploy apagou-a sem ninguém perceber porquê.",
      },
      recovery: {
        prompt: "Como evitas que volte a acontecer?",
        options: [
          "Anotar as mudanças manuais num caderno partilhado pela equipa",
          "Dar acesso ao servidor a menos pessoas, mantendo as mudanças à mão",
          "Fazer deploys mais raros, para haver menos configuração a perder",
          "Repor a configuração a partir do Git e mudar tudo por pull request",
        ],
        answer: 3,
        explanation: "Se a única forma de mudar o sistema é um commit, tudo fica registado, revisto e reversível.",
      },
    },
    {
      question: {
        prompt: "No ciclo DevOps, de onde vem a informação para planear o trabalho seguinte?",
        options: [
          "Do plano definido no início do ano, para manter o rumo da equipa",
          "Das funcionalidades que a concorrência acabou de lançar no mercado",
          "Dos dados de produção: utilização, erros e feedback de quem usa",
          "Da prioridade que o chefe de projeto atribuir a cada tarefa",
        ],
        answer: 2,
        explanation:
            "O ciclo fecha-se: a monitorização e o feedback de produção voltam ao planeamento e decidem as prioridades.",
      },
      incident: {
        title: "A equipa passou um sprint a fazer uma funcionalidade que quase ninguém usa.",
        detail: "Planeou-se sem olhar para os dados de produção, e o problema que mais afetava os utilizadores ficou por resolver.",
      },
      recovery: {
        prompt: "O que muda no próximo planeamento?",
        options: [
          "Fazer sprints mais longos, para ter tempo de acertar no que se planeia",
          "Escolher as funcionalidades pelo que a concorrência acabou de lançar",
          "Pedir à equipa que planeie com mais detalhe, para evitar surpresas",
          "Priorizar com dados de utilização e o feedback de quem usa o produto",
        ],
        answer: 3,
        explanation: "Com dados reais, a equipa trabalha no que mais importa a quem usa o produto.",
      },
    },
  ],
};