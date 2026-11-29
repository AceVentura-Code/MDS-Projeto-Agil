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
          "Antes de cada release, quando o código já está estabilizado",
          "Manualmente, pela equipa de QA, quando o sprint está a acabar",
          "A cada alteração, na pipeline, antes do merge no ramo principal",
          "Em produção, com uma percentagem pequena de utilizadores",
        ],
        answer: 2,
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
          "Pedir aos utilizadores que reportem os erros que forem encontrando",
          "Aumentar o intervalo entre releases, para haver mais tempo de teste",
          "Marcar como pendentes os testes que falham, para não bloquear",
          "Escrever um teste que apanhe este bug e pô-lo a correr na pipeline",
        ],
        answer: 3,
        explanation: "Cada bug encontrado deve dar origem a um teste automático, para nunca mais passar despercebido.",
      },
    },
    {
      question: {
        prompt: "O que quer dizer «shift-left»?",
        options: [
          "Mover os testes e a segurança para o início do ciclo de entrega",
          "Deixar testes e segurança para o fim, com o produto já completo",
          "Lançar primeiro a poucos utilizadores e testar sobre o uso real",
          "Entregar os testes e a segurança a uma equipa externa e independente",
        ],
        answer: 0,
        explanation: "Quanto mais cedo um problema é encontrado, mais barato é de corrigir. Por isso os testes e a segurança vêm para o início.",
      },
      incident: {
        title: "Uma falha de segurança só foi encontrada na véspera do lançamento.",
        detail: "A verificação de segurança estava no fim do processo. Corrigir agora obriga a refazer semanas de trabalho.",
      },
      recovery: {
        prompt: "O que mudas no pipeline?",
        options: [
          "Retirar a verificação do pipeline para não atrasar o lançamento",
          "Contratar uma auditoria externa uma vez por ano",
          "Correr verificações de segurança a cada alteração, com os testes",
          "Fazer uma verificação de segurança manual na véspera de cada release",
        ],
        answer: 2,
        explanation: "Com as verificações na pipeline, cada alteração é analisada logo, enquanto ainda é pequena e fácil de corrigir.",
      },
    },
    {
      question: {
        prompt: "Para que servem os testes de regressão automáticos?",
        options: [
          "Para medir a rapidez com que cada programador entrega",
          "Para substituir a revisão de código por verificações automáticas",
          "Para gerar documentação do comportamento esperado do sistema",
          "Para confirmar que uma alteração não partiu o que já funcionava",
        ],
        answer: 3,
        explanation: "Os testes automáticos confirmam que a alteração funciona e que não partiu o que já existia.",
      },
      incident: {
        title: "Uma correção nova estragou o login.",
        detail: "A alteração resolvia um problema, mas ninguém verificou o resto da aplicação: o login deixou de funcionar.",
      },
      recovery: {
        prompt: "Qual é a correção certa?",
        options: [
          "Corrigir só o login e seguir em frente com o sprint",
          "Corrigir o login e juntar um teste que o verifique a cada alteração",
          "Pedir aos utilizadores para usarem outro browser até haver correção",
          "Desligar o login e voltar a ligá-lo no próximo sprint",
        ],
        answer: 1,
        explanation: "Com um teste para o login, este erro nunca mais passa sem ser visto.",
      },
    },
    {
      question: {
        prompt: "Um teste automático falhou na pipeline. O que deve acontecer?",
        options: [
          "A alteração avança, e o teste é corrigido no sprint seguinte",
          "A alteração fica parada até o teste passar, e o erro é corrigido",
          "O teste é marcado como instável e a pipeline é corrida de novo",
          "Um responsável aprova a exceção e a alteração avança na mesma",
        ],
        answer: 1,
        explanation: "A pipeline vermelha é um travão: nada segue para a fase seguinte com testes a falhar.",
      },
      incident: {
        title: "Alguém desativou um teste que falhava para conseguir fazer merge.",
        detail: "O teste tinha razão: o erro que ele apanhava chegou a staging e partiu a página de pagamento.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Reativar o teste, corrigir o código e exigir pipeline verde no merge",
          "Deixar o teste desativado e corrigir só a página de pagamento",
          "Apagar os testes que falharam este mês, para a pipeline ser fiável",
          "Retirar a permissão de merge a quem desativou o teste",
        ],
        answer: 0,
        explanation: "O teste volta a proteger o código, e a regra do ramo impede que alguém o contorne de novo.",
      },
    },
    {
      question: {
        prompt: "Um teste falha às vezes, sem razão aparente. O que fazes?",
        options: [
          "Correr a pipeline outra vez até passar, e seguir em frente",
          "Ignorar: com tantos testes é normal que alguns falhem às vezes",
          "Investigar e corrigir o teste, ou isolá-lo até ficar corrigido",
          "Aumentar o tempo limite dos testes e esperar que estabilize",
        ],
        answer: 2,
        explanation: "Testes instáveis fazem a equipa deixar de acreditar na pipeline. Um teste que falha sem razão tem de ser corrigido.",
      },
      incident: {
        title: "A equipa habituou-se a ignorar a pipeline vermelha.",
        detail: "Com tantos falsos alarmes, um erro verdadeiro passou porque todos pensaram que era «mais um teste instável».",
      },
      recovery: {
        prompt: "Como recuperas a confiança na pipeline?",
        options: [
          "Corrigir os testes instáveis e voltar a respeitar a pipeline vermelha",
          "Correr os testes só à noite, para não incomodar a equipa",
          "Desligar a pipeline durante um mês e reescrever os testes",
          "Passar a repetir automaticamente cada teste que falhe, até conseguir passar",
        ],
        answer: 0,
        explanation: "Só uma pipeline em que se confia faz parar quando algo está mesmo mal.",
      },
    },
    {
      question: {
        prompt: "Numa equipa DevOps, quem é responsável pela qualidade do software?",
        options: [
          "Só a equipa de QA, que valida tudo no fim de cada sprint",
          "O responsável do projeto, que aprova cada lançamento",
          "Os utilizadores, cujo feedback mostra o que falta corrigir",
          "Toda a equipa: quem escreve o código escreve também os testes",
        ],
        answer: 3,
        explanation: "No DevOps a responsabilidade é partilhada: a qualidade faz-se ao escrever o código, não só no fim.",
      },
      incident: {
        title: "Os programadores deixaram os testes todos para a equipa de QA.",
        detail: "A QA só recebe o trabalho no fim do sprint, e os erros voltam para trás semanas depois de o código ser escrito.",
      },
      recovery: {
        prompt: "O que muda na equipa?",
        options: [
          "Contratar mais pessoas para a equipa de QA, para acelerar a validação",
          "Alargar o sprint em dois dias, para a QA ter mais tempo de testar",
          "Programadores testam com o código, e a QA orienta o que testar",
          "Cortar nos testes para entregar mais depressa e ganhar tempo",
        ],
        answer: 2,
        explanation: "Com testes escritos ao mesmo tempo que o código, os erros aparecem logo, e a QA concentra-se no que é difícil de automatizar.",
      },
    },
  ],
};