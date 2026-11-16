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
      question: {
        prompt: "Para que serve o controlo de versões?",
        options: [
          "Para guardar uma cópia de segurança no fim do projeto",
          "Para impedir que duas pessoas mexam no mesmo projeto",
          "Para registar todas as alterações ao código, de forma a ver o histórico, rever e desfazer",
          "Para substituir os testes automáticos",
        ],
        answer: 2,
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
          "Reverter o commit que partiu o main e corrigir num ramo à parte, com revisão",
          "Reescrever o ficheiro de memória, como estava antes",
          "Pedir a todos que parem de trabalhar até alguém descobrir o erro",
          "Apagar o repositório e começar de novo",
        ],
        answer: 0,
        explanation: "Com o histórico no Git, desfazer é um comando (git revert). A correção segue depois pelo caminho normal.",
      },
    },
    {
      question: {
        prompt: "O que é integração contínua?",
        options: [
          "Juntar o trabalho de todos uma vez por mês",
          "Ter uma pessoa a testar tudo à mão antes de cada lançamento",
          "Publicar em produção sem passar por testes",
          "Integrar cada alteração no ramo principal e testá-la automaticamente, para detetar erros cedo",
        ],
        answer: 3,
        explanation: "Na integração contínua cada alteração é testada automaticamente assim que é enviada, e os erros aparecem cedo.",
      },
      incident: {
        title: "Duas semanas de trabalho não encaixam umas nas outras.",
        detail: "Cada pessoa trabalhou no seu ramo durante semanas. Ao juntar tudo surgiram dezenas de conflitos e o build parou.",
      },
      recovery: {
        prompt: "Como evitas uma nova integração destas?",
        options: [
          "Proibir os ramos no repositório",
          "Integrar alterações pequenas no ramo principal com frequência, com testes a cada push",
          "Deixar a integração para o fim do projeto, com mais tempo",
          "Escolher uma pessoa para resolver sempre os conflitos",
        ],
        answer: 1,
        explanation: "Quanto mais vezes se integra, menores são as diferenças e mais fáceis os conflitos de resolver.",
      },
    },
    {
      question: {
        prompt: "Além de apanhar erros, para que serve a revisão de código num pull request?",
        options: [
          "Para espalhar o conhecimento do código pela equipa",
          "Para atrasar as alterações de propósito",
          "Para decidir quem é o melhor programador",
          "Para substituir os testes automáticos",
        ],
        answer: 0,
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
          "Esperar que a pessoa volte de férias",
          "Proibir alterações ao módulo de pagamentos",
          "Pedir a essa pessoa que deixe tudo escrito num documento e continue sozinha",
          "Passar a rever todas as alterações em pull requests, para várias pessoas conhecerem o módulo",
        ],
        answer: 3,
        explanation: "Com revisão por pares o conhecimento circula, e a equipa deixa de depender de uma só pessoa.",
      },
    },
    {
      question: {
        prompt: "No GitOps, onde está o estado desejado do sistema?",
        options: [
          "Na cabeça de quem gere os servidores",
          "No Git: um agente compara o sistema real com o que está no repositório e acerta as diferenças",
          "Numa folha de cálculo partilhada pela equipa",
          "Em cada servidor, configurado à mão",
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
          "Repor a configuração a partir do Git e passar a fazer qualquer mudança por pull request",
          "Proibir os deploys até ao fim do mês",
          "Anotar as mudanças manuais num caderno",
          "Dar acesso ao servidor a menos pessoas e continuar a mudar à mão",
        ],
        answer: 0,
        explanation: "Se a única forma de mudar o sistema é um commit, tudo fica registado, revisto e reversível.",
      },
    },
    {
      question: {
        prompt: "No ciclo DevOps, de onde vem a informação para planear o trabalho seguinte?",
        options: [
          "Só da opinião do chefe de projeto",
          "De um plano feito no início do ano, que não muda",
          "Do que se aprendeu em produção: dados de utilização, erros e feedback",
          "Do que a concorrência anunciou na semana anterior",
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
          "Fazer sprints mais longos",
          "Definir as prioridades com os dados de utilização e o feedback de quem usa o produto",
          "Pedir à equipa que trabalhe mais horas",
          "Deixar de fazer planeamento",
        ],
        answer: 1,
        explanation: "Com dados reais, a equipa trabalha no que mais importa a quem usa o produto.",
      },
    },
  ],
};
