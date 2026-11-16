import type { Stage } from "./tipos";

// Fase 3 — Test: testes automáticos, shift-left, regressão, testes instáveis e responsabilidade pela qualidade.
export const test: Stage = {
  id: "test",
  label: "Test",
  rollback: "pipeline parado · merge bloqueado",
  scenarios: [
    {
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
      question: {
        prompt: "O que quer dizer «shift-left»?",
        options: [
          "Deixar os testes e a segurança para o fim do projeto",
          "Lançar primeiro e testar depois, em produção",
          "Mudar a equipa de testes para outra equipa",
          "Trazer os testes e a segurança para o início do ciclo",
        ],
        answer: 3,
        explanation: "Quanto mais cedo um problema é encontrado, mais barato é de corrigir. Por isso os testes e a segurança vêm para o início.",
      },
      incident: {
        title: "Uma falha de segurança só foi encontrada na véspera do lançamento.",
        detail: "A verificação de segurança estava no fim do processo. Corrigir agora obriga a refazer semanas de trabalho.",
      },
      recovery: {
        prompt: "O que mudas no pipeline?",
        options: [
          "Pôr as verificações de segurança a correr a cada alteração, junto com os testes",
          "Fazer a verificação de segurança só uma vez por ano",
          "Retirar a verificação para não atrasar o lançamento",
          "Pedir aos utilizadores que reportem as falhas de segurança",
        ],
        answer: 0,
        explanation: "Com as verificações na pipeline, cada alteração é analisada logo, enquanto ainda é pequena e fácil de corrigir.",
      },
    },
    {
      question: {
        prompt: "Para que servem os testes de regressão automáticos?",
        options: [
          "Para medir a velocidade de cada programador",
          "Para verificar que uma alteração não estragou nada que já funcionava",
          "Para substituir a revisão de código",
          "Para gerar a documentação do projeto",
        ],
        answer: 1,
        explanation: "Os testes automáticos confirmam que a alteração funciona e que não partiu o que já existia.",
      },
      incident: {
        title: "Uma correção nova estragou o login.",
        detail: "A alteração resolvia um problema, mas ninguém verificou o resto da aplicação: o login deixou de funcionar.",
      },
      recovery: {
        prompt: "Qual é a correção certa?",
        options: [
          "Corrigir só o login e seguir em frente",
          "Pedir aos utilizadores para usarem outro browser",
          "Corrigir o login e juntar um teste automático que o verifique em cada alteração",
          "Desligar o login até ao próximo sprint",
        ],
        answer: 2,
        explanation: "Com um teste para o login, este erro nunca mais passa sem ser visto.",
      },
    },
    {
      question: {
        prompt: "Um teste automático falhou na pipeline. O que deve acontecer?",
        options: [
          "A alteração avança na mesma, e corrige-se depois",
          "Apaga-se o teste para a pipeline ficar verde",
          "Espera-se que passe na próxima vez",
          "A alteração não avança até o teste passar",
        ],
        answer: 3,
        explanation: "A pipeline vermelha é um travão: nada segue para a fase seguinte com testes a falhar.",
      },
      incident: {
        title: "Alguém desativou um teste que falhava para conseguir fazer merge.",
        detail: "O teste tinha razão: o erro que ele apanhava chegou a staging e partiu a página de pagamento.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Deixar o teste desativado e corrigir só a página",
          "Reativar o teste, corrigir o código e proteger o ramo para só aceitar pipeline verde",
          "Apagar todos os testes que falharam este mês",
          "Pedir à pessoa que não volte a fazer merges",
        ],
        answer: 1,
        explanation: "O teste volta a proteger o código, e a regra do ramo impede que alguém o contorne de novo.",
      },
    },
    {
      question: {
        prompt: "Um teste falha às vezes, sem razão aparente. O que fazes?",
        options: [
          "Investigar e corrigir o teste (ou isolá-lo até estar corrigido), para a pipeline voltar a ser de confiança",
          "Correr a pipeline várias vezes até passar",
          "Ignorar: os testes falham de vez em quando",
          "Apagar todos os testes da mesma pessoa",
        ],
        answer: 0,
        explanation: "Testes instáveis fazem a equipa deixar de acreditar na pipeline. Um teste que falha sem razão tem de ser corrigido.",
      },
      incident: {
        title: "A equipa habituou-se a ignorar a pipeline vermelha.",
        detail: "Com tantos falsos alarmes, um erro verdadeiro passou porque todos pensaram que era «mais um teste instável».",
      },
      recovery: {
        prompt: "Como recuperas a confiança na pipeline?",
        options: [
          "Desligar a pipeline durante um mês",
          "Correr os testes só à noite",
          "Corrigir os testes instáveis e voltar a tratar a pipeline vermelha como uma paragem",
          "Aceitar que os testes nunca são de confiança",
        ],
        answer: 2,
        explanation: "Só uma pipeline em que se confia faz parar quando algo está mesmo mal.",
      },
    },
    {
      question: {
        prompt: "Numa equipa DevOps, quem é responsável pela qualidade do software?",
        options: [
          "Só a equipa de QA, no fim de cada sprint",
          "Toda a equipa: quem escreve o código escreve também os testes",
          "Os utilizadores, que reportam os erros",
          "O chefe de projeto",
        ],
        answer: 1,
        explanation: "No DevOps a responsabilidade é partilhada: a qualidade faz-se ao escrever o código, não só no fim.",
      },
      incident: {
        title: "Os programadores deixaram os testes todos para a equipa de QA.",
        detail: "A QA só recebe o trabalho no fim do sprint, e os erros voltam para trás semanas depois de o código ser escrito.",
      },
      recovery: {
        prompt: "O que muda na equipa?",
        options: [
          "Contratar mais pessoas para a QA",
          "Alargar o sprint para a QA ter mais tempo",
          "Deixar de testar para entregar mais depressa",
          "Os programadores escrevem testes automáticos com o código, e a QA ajuda a decidir o que testar",
        ],
        answer: 3,
        explanation: "Com testes escritos ao mesmo tempo que o código, os erros aparecem logo, e a QA concentra-se no que é difícil de automatizar.",
      },
    },
  ],
};
