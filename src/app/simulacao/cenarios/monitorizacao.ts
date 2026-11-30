import type { Stage } from "./tipos";

// Fase 6 — Monitorização: observabilidade, SLOs e as métricas DORA (o que medem, como usar,
// tempo de recuperação, taxa de falha e retrabalho).
export const monitorizacao: Stage = {
  id: "monitorizacao",
  label: "Monitorização",
  rollback: "rollback → v1.4.2 enquanto se investiga",
  scenarios: [
    {
      question: {
        prompt: "Depois do deploy, como sabes que está tudo bem?",
        options: [
          "Se ninguém se queixar nas primeiras horas, está tudo bem",
          "Abrindo o site e verificando as páginas mais usadas à mão",
          "Vendo o CPU e a memória dos servidores uma vez por dia",
          "Com métricas, logs e alertas ligados aos SLOs do serviço",
        ],
        answer: 3,
        explanation:
            "Observabilidade é saber o que se passa no sistema através de métricas, logs e traces, e ser avisado antes dos utilizadores.",
      },
      incident: {
        title: "Os utilizadores deram pela falha antes de qualquer alerta.",
        detail: "Sem alertas, um aumento de latência passou despercebido durante horas.",
      },
      recovery: {
        prompt: "O que deve sair deste incidente?",
        options: [
          "Um alerta ligado ao SLO de latência e um post-mortem sem culpa",
          "Reuniões de ponto de situação diárias, para não falhar nenhum sinal",
          "Servidores maiores, para a latência voltar a ficar baixa",
          "Parar os deploys até haver um relatório completo da falha",
        ],
        answer: 0,
        explanation: "O incidente transforma-se em melhoria: um alerta que o teria detetado e lições partilhadas pela equipa.",
      },
    },
    {
      question: {
        prompt: "O que medem as métricas DORA?",
        options: [
          "A produtividade individual de cada programador da equipa",
          "A velocidade e a estabilidade com que a equipa entrega software",
          "O esforço da equipa, em horas, para cada funcionalidade entregue",
          "A qualidade do código, medida pelo número de linhas e de testes",
        ],
        answer: 1,
        explanation:
            "As cinco métricas DORA (frequência de deploy, lead time, taxa de falha, tempo de recuperação e retrabalho) olham para a velocidade e a estabilidade da entrega.",
      },
      incident: {
        title: "As métricas passaram a servir para comparar pessoas.",
        detail: "A frequência de deploy virou um objetivo individual, e as equipas começaram a fazer deploys vazios para subir os números.",
      },
      recovery: {
        prompt: "Como se usam bem as métricas DORA?",
        options: [
          "Fazer um ranking mensal das equipas, para promover a competição",
          "Premiar as equipas com mais deploys por semana, para as motivar",
          "Acompanhar a evolução de cada equipa, olhando para as cinco juntas",
          "Escolher a métrica que melhor mostra o resultado e acompanhar só essa",
        ],
        answer: 2,
        explanation: "As métricas servem para uma equipa ver como está a evoluir, não para comparar equipas nem avaliar pessoas.",
      },
    },
    {
      question: {
        prompt: "O que mede o tempo de recuperação?",
        options: [
          "O tempo entre uma falha em produção e o serviço voltar ao normal",
          "O tempo entre um commit e a chegada dessa alteração a produção",
          "O tempo que a equipa demora a detetar a falha, só até ao alerta",
          "O número de horas de indisponibilidade acumuladas no mês",
        ],
        answer: 0,
        explanation: "Falhar acontece; o que conta é recuperar depressa. Um erro às 10h00 resolvido às 10h45 teve 45 minutos de recuperação.",
      },
      incident: {
        title: "Uma falha às 10h00 só foi resolvida às 16h00.",
        detail: "Sem alertas nem dashboards, a equipa só soube da falha quando os clientes começaram a ligar.",
      },
      recovery: {
        prompt: "O que encurta a recuperação da próxima vez?",
        options: [
          "Mais pessoas de prevenção, a ler os logs à mão quando há falhas",
          "Fazer menos deploys, para haver menos oportunidades de falhar",
          "Desligar os alertas pouco frequentes, para reduzir o ruído",
          "Alertas e dashboards ligados aos SLOs, e um rollback simples",
        ],
        answer: 3,
        explanation: "Monitorização e rollback simples levam a uma recuperação mais rápida: sabe-se da falha cedo e volta-se atrás depressa.",
      },
    },
    {
      question: {
        prompt: "Em 10 deploys, 2 precisaram de rollback ou de correção urgente. Qual é a taxa de falha?",
        options: [
          "2 %",
          "12 %",
          "20 %",
          "25 %",
        ],
        answer: 2,
        explanation: "A taxa de falha é o número de deploys com problemas a dividir pelo total: 2 em 10 são 20 %.",
      },
      incident: {
        title: "Metade dos deploys deste mês precisou de correção urgente.",
        detail: "A equipa acelerou os lançamentos, mas os testes e as verificações não acompanharam.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Reforçar os testes e as verificações e lançar alterações mais pequenas",
          "Fazer menos deploys por mês, para a taxa parecer melhor",
          "Deixar de contar como falha os deploys que são corrigidos poucos minutos depois",
          "Acelerar ainda mais os lançamentos, para compensar as falhas",
        ],
        answer: 0,
        explanation: "Acelerar à custa de mais falhas é um erro. As métricas olham-se em conjunto: velocidade e estabilidade.",
      },
    },
    {
      question: {
        prompt: "O que mede a taxa de retrabalho, a quinta métrica DORA?",
        options: [
          "A parte dos deploys feitos só para corrigir problemas em produção",
          "O número de vezes que o código foi reescrito antes de ser aceite",
          "O tempo que a equipa gasta a corrigir bugs encontrados nos testes",
          "A percentagem de alterações revertidas por decisão da gestão",
        ],
        answer: 0,
        explanation:
            "O retrabalho conta os deploys não planeados, só para corrigir. Mostra trabalho que não acrescenta valor e que as outras métricas podem esconder.",
      },
      incident: {
        title: "3 em cada 10 deploys foram correções urgentes.",
        detail: "A equipa entrega muitas vezes, mas grande parte do tempo vai para apagar fogos em vez de acrescentar valor.",
      },
      recovery: {
        prompt: "Por onde começas?",
        options: [
          "Juntar as correções com funcionalidades novas, para não se notarem",
          "Perceber a origem das correções e reforçar testes e revisão aí",
          "Aplicar as correções diretamente em produção, sem passar pelo deploy",
          "Contar as correções como deploys normais, para a métrica baixar",
        ],
        answer: 1,
        explanation: "Encontrar a origem das correções e travá-la mais cedo no pipeline baixa o retrabalho de verdade.",
      },
    },
    {
      question: {
        prompt: "O que é um SLO?",
        options: [
          "Um tipo de servidor mais lento e barato, para cargas pequenas",
          "Um objetivo de serviço mensurável, p. ex. 99,5 % abaixo de 300 ms",
          "Um contrato com o cliente que prevê penalizações se houver falhas",
          "Um relatório mensal com o tempo de resposta e as falhas do serviço",
        ],
        answer: 1,
        explanation: "Um SLO define o que é «estar bem» de forma mensurável, e os alertas ligam-se a esse objetivo.",
      },
      incident: {
        title: "Ninguém sabe dizer se o serviço está «lento demais».",
        detail: "Sem um objetivo definido, cada pessoa tem a sua opinião, e os alertas disparam ao acaso ou nem disparam.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Ligar alertas a tudo o que se consegue medir, para não falhar nada",
          "Perguntar aos utilizadores, todas as semanas, se o serviço está lento",
          "Copiar os valores de outra empresa e ligar os alertas a esses valores",
          "Definir um SLO com o produto e ligar os alertas a esse objetivo",
        ],
        answer: 3,
        explanation: "Com um SLO acordado, há um critério claro para alertar e para decidir quando agir.",
      },
    },
  ],
};