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
    {
      question: {
        prompt: "O que medem as métricas DORA?",
        options: [
          "A velocidade e a estabilidade com que uma equipa entrega software",
          "A produtividade de cada programador",
          "O número de linhas de código escritas por semana",
          "Quantas horas a equipa trabalha",
        ],
        answer: 0,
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
          "Fazer um ranking das equipas todos os meses",
          "Acompanhar a evolução da mesma equipa ao longo do tempo, olhando para as cinco em conjunto",
          "Dar prémios a quem fizer mais deploys",
          "Olhar só para a frequência de deploy",
        ],
        answer: 1,
        explanation: "As métricas servem para uma equipa ver como está a evoluir, não para comparar equipas nem avaliar pessoas.",
      },
    },
    {
      question: {
        prompt: "O que mede o tempo de recuperação?",
        options: [
          "O tempo entre um commit e a produção",
          "O número de falhas por mês",
          "O tempo que a equipa demora a planear um sprint",
          "O tempo entre uma falha em produção e o serviço voltar ao normal",
        ],
        answer: 3,
        explanation: "Falhar acontece; o que conta é recuperar depressa. Um erro às 10h00 resolvido às 10h45 teve 45 minutos de recuperação.",
      },
      incident: {
        title: "Uma falha às 10h00 só foi resolvida às 16h00.",
        detail: "Sem alertas nem dashboards, a equipa só soube da falha quando os clientes começaram a ligar.",
      },
      recovery: {
        prompt: "O que encurta a recuperação da próxima vez?",
        options: [
          "Mais pessoas a ler os logs à mão",
          "Publicar menos vezes",
          "Alertas e dashboards ligados aos SLOs, e um rollback simples",
          "Desligar os alertas para não haver ruído",
        ],
        answer: 2,
        explanation: "Monitorização e rollback simples levam a uma recuperação mais rápida: sabe-se da falha cedo e volta-se atrás depressa.",
      },
    },
    {
      question: {
        prompt: "Em 10 deploys, 2 precisaram de rollback ou de correção urgente. Qual é a taxa de falha?",
        options: [
          "2 %",
          "20 %",
          "50 %",
          "80 %",
        ],
        answer: 1,
        explanation: "A taxa de falha é o número de deploys com problemas a dividir pelo total: 2 em 10 são 20 %.",
      },
      incident: {
        title: "Metade dos deploys deste mês precisou de correção urgente.",
        detail: "A equipa acelerou os lançamentos, mas os testes e as verificações não acompanharam.",
      },
      recovery: {
        prompt: "O que fazes?",
        options: [
          "Fazer menos deploys, para a taxa parecer melhor",
          "Deixar de contar os deploys que falham",
          "Reforçar os testes e as verificações no caminho até produção, e lançar alterações mais pequenas",
          "Acelerar ainda mais, para compensar",
        ],
        answer: 2,
        explanation: "Acelerar à custa de mais falhas é um erro. As métricas olham-se em conjunto: velocidade e estabilidade.",
      },
    },
    {
      question: {
        prompt: "O que mede a taxa de retrabalho, a quinta métrica DORA?",
        options: [
          "Quantas vezes o código é reescrito do zero",
          "Quantas horas extra a equipa faz",
          "Quantos programadores mudam de equipa",
          "A parte dos deploys feitos só para corrigir problemas em produção",
        ],
        answer: 3,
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
          "Perceber o que está a causar as correções e reforçar os testes e a revisão nesse ponto",
          "Juntar as correções com as funcionalidades, para não se notarem",
          "Fazer as correções diretamente em produção, sem deploy",
          "Deixar de medir o retrabalho",
        ],
        answer: 0,
        explanation: "Encontrar a origem das correções e travá-la mais cedo no pipeline baixa o retrabalho de verdade.",
      },
    },
    {
      question: {
        prompt: "O que é um SLO?",
        options: [
          "Um tipo de servidor mais lento e barato",
          "Um objetivo de nível de serviço, por exemplo 99,5 % dos pedidos abaixo de 300 ms",
          "Uma linguagem de programação para monitorização",
          "Um relatório anual de desempenho",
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
          "Ligar alertas para tudo o que se consegue medir",
          "Perguntar aos utilizadores todas as semanas",
          "Definir um SLO com a equipa de produto e ligar os alertas a esse objetivo",
          "Desligar os alertas para não haver ruído",
        ],
        answer: 2,
        explanation: "Com um SLO acordado, há um critério claro para alertar e para decidir quando agir.",
      },
    },
  ],
};
