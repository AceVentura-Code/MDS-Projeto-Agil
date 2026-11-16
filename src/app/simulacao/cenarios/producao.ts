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
      question: {
        prompt: "Porque é que publicar muitas vezes, em pequenas alterações, costuma ser mais seguro?",
        options: [
          "Porque cada alteração é pequena, fácil de testar e de desfazer",
          "Porque os utilizadores não reparam nas alterações",
          "Porque assim deixa de ser preciso testar",
          "Não é: é sempre mais seguro publicar raramente",
        ],
        answer: 0,
        explanation: "Entregas pequenas e frequentes têm menos risco: se algo falhar, sabe-se logo qual foi a alteração.",
      },
      incident: {
        title: "O lançamento trimestral trouxe 200 alterações e algo partiu.",
        detail: "Com tantas alterações juntas, ninguém consegue dizer qual delas causou o erro.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Procurar o erro nas 200 alterações com o site em baixo",
          "Adiar o próximo lançamento para daqui a seis meses",
          "Repor a versão anterior e passar a publicar alterações pequenas e frequentes",
          "Juntar ainda mais alterações no próximo lançamento",
        ],
        answer: 2,
        explanation: "Primeiro repõe-se o serviço. Depois, alterações mais pequenas tornam cada erro fácil de encontrar.",
      },
    },
    {
      question: {
        prompt: "Num pipeline maduro, como é o passo de pôr em produção?",
        options: [
          "Manual, feito por uma só pessoa com acesso ao servidor",
          "Automático, repetível e fácil de reverter se algo correr mal",
          "Feito uma vez por ano, com toda a equipa presente",
          "Feito diretamente no servidor, sem passar pela pipeline",
        ],
        answer: 1,
        explanation: "A versão aprovada é instalada automaticamente, sempre da mesma forma, e pode ser revertida se algo correr mal.",
      },
      incident: {
        title: "O deploy feito à mão parou a meio.",
        detail: "Esqueceu-se um passo, e metade dos servidores ficou com a versão nova e a outra metade com a antiga.",
      },
      recovery: {
        prompt: "Qual é a primeira coisa a fazer?",
        options: [
          "Deixar os servidores assim até segunda-feira",
          "Terminar o deploy à mão sem saber o que falhou",
          "Descobrir quem fez o deploy e culpá-lo",
          "Repor todos os servidores na última versão estável e automatizar o deploy na pipeline",
        ],
        answer: 3,
        explanation: "Primeiro um estado consistente; depois, um deploy automático que não depende de ninguém se lembrar dos passos.",
      },
    },
    {
      question: {
        prompt: "Para que serve uma feature flag?",
        options: [
          "Para marcar no código as funcionalidades que têm erros",
          "Para ligar ou desligar uma funcionalidade em produção sem fazer um novo deploy",
          "Para dar uma bandeira à equipa que lançou mais funcionalidades",
          "Para impedir que o código seja revisto",
        ],
        answer: 1,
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
          "Lançar as funcionalidades novas atrás de uma feature flag, para as poder desligar logo",
          "Deixar de lançar funcionalidades novas",
          "Fazer deploys só de madrugada",
          "Testar as funcionalidades só depois de lançadas",
        ],
        answer: 0,
        explanation: "Com a funcionalidade atrás de uma flag, desligá-la passa a demorar segundos em vez de uma hora.",
      },
    },
    {
      question: {
        prompt: "Uma correção feita na segunda-feira só chega a produção na sexta. Qual é o lead time?",
        options: [
          "Uma hora",
          "Um dia",
          "Quatro dias",
          "Não dá para saber",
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
          "Passar os lançamentos para uma vez por mês",
          "Pedir aos clientes que esperem até sexta",
          "Juntar mais correções em cada lançamento",
          "Automatizar o caminho até produção, para publicar quando a alteração está pronta",
        ],
        answer: 3,
        explanation: "Com o caminho automatizado, uma alteração pronta pode chegar a produção no próprio dia.",
      },
    },
    {
      question: {
        prompt: "Um deploy causou uma falha de uma hora, que já está resolvida. E agora?",
        options: [
          "Descobrir quem fez o deploy e afastá-lo dos próximos",
          "Fazer um post-mortem sem culpa: perceber o que no sistema e no processo deixou a falha acontecer",
          "Esquecer: já está resolvido",
          "Proibir deploys durante um mês",
        ],
        answer: 1,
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
          "Fazer um post-mortem focado no processo, com ações concretas e sem nomes de culpados",
          "Pedir a todos que assinem uma declaração",
          "Mudar a pessoa de equipa",
          "Não falar mais do assunto",
        ],
        answer: 0,
        explanation: "Quando as pessoas podem contar o que aconteceu sem medo, encontra-se a causa e evita-se que volte a acontecer.",
      },
    },
  ],
};
