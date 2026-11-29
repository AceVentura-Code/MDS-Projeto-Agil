import type { Stage } from "./tipos";

// Fase 5 — Produção: lançamentos seguros, entregas pequenas, deploy automático, feature flags,
// lead time e post-mortem sem culpa.
export const producao: Stage = {
  id: "producao",
  label: "Produção",
  rollback: "rollback → v1.4.2 (última versão estável)",
  scenarios: [
    {
      question: {
        prompt: "Qual é a forma mais segura de lançar em produção?",
        options: [
          "Tudo de uma vez, de madrugada, quando há menos utilizadores",
          "Copiar os ficheiros para os servidores à mão, com uma lista de passos",
          "Aos poucos (canary ou feature flags), com rollback automático pronto",
          "Numa release grande e testada, com toda a equipa a acompanhar",
        ],
        answer: 2,
        explanation:
            "Lançar aos poucos limita o impacto de um erro, e o rollback automático repõe a versão anterior em segundos.",
      },
      incident: {
        title: "O deploy deixou 30 % dos pedidos com erro.",
        detail: "Lançado de uma vez e sem forma rápida de voltar atrás, o erro chegou a todos os utilizadores.",
      },
      recovery: {
        prompt: "Qual é a primeira coisa a fazer?",
        options: [
          "Fazer rollback para a última versão estável e investigar depois",
          "Corrigir diretamente no servidor, o mais depressa possível",
          "Esperar que o tráfego baixe, para o erro afetar menos pessoas",
          "Investigar a causa primeiro, mantendo o serviço no ar",
        ],
        answer: 0,
        explanation: "Primeiro repõe-se o serviço; a causa investiga-se com calma, já sem utilizadores afetados.",
      },
    },
    {
      question: {
        prompt: "Porque é que publicar muitas vezes, em pequenas alterações, costuma ser mais seguro?",
        options: [
          "Porque os utilizadores reparam menos em mudanças pequenas",
          "Porque cada alteração é pequena, fácil de testar e de reverter",
          "Porque assim se dispensa a revisão de código em cada alteração",
          "Porque os servidores aguentam melhor várias versões em simultâneo",
        ],
        answer: 1,
        explanation: "Entregas pequenas e frequentes têm menos risco: se algo falhar, sabe-se logo qual foi a alteração.",
      },
      incident: {
        title: "O lançamento trimestral trouxe 200 alterações e algo partiu.",
        detail: "Com tantas alterações juntas, ninguém consegue dizer qual delas causou o erro.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Procurar o erro nas 200 alterações, com o site ainda em baixo",
          "Adiar o próximo lançamento, para haver mais tempo de revisão",
          "Juntar ainda mais alterações no próximo, para compensar a falha",
          "Repor a versão anterior e passar a publicar alterações pequenas",
        ],
        answer: 3,
        explanation: "Primeiro repõe-se o serviço. Depois, alterações mais pequenas tornam cada erro fácil de encontrar.",
      },
    },
    {
      question: {
        prompt: "Num pipeline maduro, como é o passo de pôr em produção?",
        options: [
          "Automático, repetível e fácil de reverter se algo correr mal",
          "Manual, mas feito sempre por duas pessoas, com lista de verificação",
          "Semi-automático: a pipeline prepara e alguém corre o último passo",
          "Feito por quem tiver acesso ao servidor, no horário mais calmo",
        ],
        answer: 0,
        explanation: "A versão aprovada é instalada automaticamente, sempre da mesma forma, e pode ser revertida se algo correr mal.",
      },
      incident: {
        title: "O deploy feito à mão parou a meio.",
        detail: "Esqueceu-se um passo, e metade dos servidores ficou com a versão nova e a outra metade com a antiga.",
      },
      recovery: {
        prompt: "Qual é a primeira coisa a fazer?",
        options: [
          "Deixar os servidores como estão até haver tempo para investigar",
          "Repor os servidores na última versão estável e automatizar o deploy",
          "Terminar o deploy à mão, repetindo os passos que ficaram por fazer",
          "Pedir a quem fez o deploy que explique o que falhou e o repita",
        ],
        answer: 1,
        explanation: "Primeiro um estado consistente; depois, um deploy automático que não depende de ninguém se lembrar dos passos.",
      },
    },
    {
      question: {
        prompt: "Para que serve uma feature flag?",
        options: [
          "Para marcar no código as partes que ainda precisam de testes",
          "Para bloquear o merge de código que não tenha sido revisto",
          "Para escolher que equipa fica responsável por cada funcionalidade",
          "Para ligar ou desligar funcionalidades em produção sem novo deploy",
        ],
        answer: 3,
        explanation:
            "Com uma feature flag, o código vai para produção desligado e liga-se quando se quiser, para todos ou só para alguns utilizadores.",
      },
      incident: {
        title: "Uma funcionalidade nova está a dar erros, e desligá-la exige um deploy de uma hora.",
        detail: "A funcionalidade foi lançada sempre ligada, e a única forma de a tirar é fazer um novo deploy completo.",
      },
      recovery: {
        prompt: "O que fazes para a próxima?",
        options: [
          "Lançar as funcionalidades novas só depois de vários meses de testes em staging",
          "Passar a lançar apenas de madrugada, com a equipa de prevenção",
          "Pôr as funcionalidades novas atrás de uma flag, para as desligar logo",
          "Testar mais na máquina local, antes de cada deploy completo",
        ],
        answer: 2,
        explanation: "Com a funcionalidade atrás de uma flag, desligá-la passa a demorar segundos em vez de uma hora.",
      },
    },
    {
      question: {
        prompt: "Uma correção fica pronta na segunda às 9h e só chega a produção na sexta às 9h. Qual é o lead time?",
        options: [
          "Um dia",
          "Cinco dias",
          "Quatro dias",
          "Nove horas",
        ],
        answer: 2,
        explanation: "O lead time mede o tempo entre a alteração estar feita e estar a funcionar para os utilizadores: de segunda a sexta são quatro dias.",
      },
      incident: {
        title: "Uma correção urgente ficou quatro dias à espera do dia de lançamento.",
        detail: "Os lançamentos só acontecem à sexta, e durante esses dias o problema continuou a afetar os clientes.",
      },
      recovery: {
        prompt: "Como encurtas o lead time?",
        options: [
          "Automatizar o caminho até produção, para publicar quando estiver pronto",
          "Passar os lançamentos para um dia por mês, com mais preparação",
          "Juntar mais correções por lançamento de sexta, para compensar a espera",
          "Pedir à equipa que redobre a atenção nos testes antes de sexta",
        ],
        answer: 0,
        explanation: "Com o caminho automatizado, uma alteração pronta pode chegar a produção no próprio dia.",
      },
    },
    {
      question: {
        prompt: "Um deploy causou uma falha de uma hora, que já está resolvida. E agora?",
        options: [
          "Identificar quem fez o deploy e acompanhá-lo mais de perto",
          "Dar o assunto por encerrado, pois o serviço voltou ao normal",
          "Fazer um post-mortem sem culpa, centrado no processo e no sistema",
          "Proibir novos deploys durante um mês, para recuperar a confiança",
        ],
        answer: 2,
        explanation:
            "Num post-mortem sem culpa olha-se para os sistemas e processos, não para pessoas. Errar é informação, não castigo.",
      },
      incident: {
        title: "Depois da falha, a equipa andou à procura de um culpado.",
        detail: "Com medo de ser apontado, ninguém contou o que viu, e a causa verdadeira ficou por descobrir.",
      },
      recovery: {
        prompt: "Como recuperas a situação?",
        options: [
          "Mudar a pessoa envolvida para outra equipa, por precaução",
          "Fazer um post-mortem sem culpados, com ações concretas no processo",
          "Pedir a todos um relatório escrito e individual do que viram e fizeram",
          "Passar a exigir aprovação da gestão em todos os deploys",
        ],
        answer: 1,
        explanation: "Quando as pessoas podem contar o que aconteceu sem medo, encontra-se a causa e evita-se que volte a acontecer.",
      },
    },
  ],
};