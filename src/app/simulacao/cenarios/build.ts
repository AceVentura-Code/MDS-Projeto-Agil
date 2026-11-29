import type { Stage } from "./tipos";

// Fase 2 — Build: build automático e reprodutível, contentores, toil, segredos e feedback rápido.
export const build: Stage = {
  id: "build",
  label: "Build",
  rollback: "pipeline parado · artefacto rejeitado",
  scenarios: [
    {
      question: {
        prompt: "O que deve sair da fase de build?",
        options: [
          "Um artefacto por máquina, com as dependências que lá estiverem instaladas",
          "Um artefacto versionado e reprodutível, igual em todas as fases",
          "Um pacote enviado à equipa de operações, que o monta no servidor",
          "O código-fonte, que é compilado no servidor de cada ambiente",
        ],
        answer: 1,
        explanation:
            "Se compila na pipeline, compila em qualquer lado: o mesmo artefacto passa por todas as fases até produção.",
      },
      incident: {
        title: "O build falhou: «na minha máquina funciona».",
        detail: "O artefacto dependia de bibliotecas instaladas só no portátil de quem fez o commit.",
      },
      recovery: {
        prompt: "O que corriges primeiro?",
        options: [
          "Copiar as bibliotecas do portátil para o servidor de build",
          "Correr o build outra vez, até passar com a mesma máquina",
          "Fixar as versões das dependências e compilar sempre na pipeline",
          "Documentar no README as bibliotecas que cada pessoa deve instalar",
        ],
        answer: 2,
        explanation: "Dependências fixas e builds feitos sempre no mesmo sítio tornam o resultado previsível.",
      },
    },
    {
      question: {
        prompt: "Quando deve ser feito o build?",
        options: [
          "Antes de cada release, por quem estiver responsável nesse mês",
          "Sempre que alguém precisar de um pacote, seguindo a lista de passos",
          "Uma vez por dia, de noite, com tudo o que tiver sido enviado",
          "A cada alteração enviada, de forma automática e sempre igual",
        ],
        answer: 3,
        explanation: "O código é compilado e empacotado de forma automática e sempre igual a cada alteração, sem passos esquecidos.",
      },
      incident: {
        title: "O build feito à mão saiu diferente do da semana passada.",
        detail: "Alguém saltou um passo e o pacote saiu sem o ficheiro de configuração de produção.",
      },
      recovery: {
        prompt: "Como evitas que volte a acontecer?",
        options: [
          "Passar o build para a pipeline, para ser igual em todas as execuções",
          "Escrever os passos numa lista de verificação ao lado do servidor",
          "Reduzir o número de builds, para haver menos oportunidades de erro",
          "Dar o build a uma só pessoa, que já conhece todos os passos",
        ],
        answer: 0,
        explanation: "Um processo automático faz sempre os mesmos passos, sem depender da memória de ninguém.",
      },
    },
    {
      question: {
        prompt: "Porque se usam contentores, como o Docker, no build?",
        options: [
          "Para reduzir o tamanho do código e acelerar a compilação",
          "Para dar mais memória e CPU à aplicação do que num servidor normal",
          "Para levar as dependências junto e correr igual em qualquer ambiente",
          "Para esconder o código-fonte das restantes equipas da empresa",
        ],
        answer: 2,
        explanation:
            "O contentor junta a aplicação e tudo o que ela precisa: o que corre na pipeline corre igual em staging e em produção.",
      },
      incident: {
        title: "Em produção falta uma biblioteca que existia no build.",
        detail: "O artefacto contava com o que estava instalado na máquina de build, e o servidor de produção tinha outra versão.",
      },
      recovery: {
        prompt: "Como resolves de vez?",
        options: [
          "Instalar a biblioteca em falta à mão no servidor de produção",
          "Empacotar aplicação e dependências num contentor criado pela pipeline",
          "Alinhar a versão instalada no servidor de produção com a da máquina de build",
          "Compilar a aplicação diretamente no servidor de produção",
        ],
        answer: 1,
        explanation: "Com um contentor, o ambiente vai junto com a aplicação e deixa de depender do servidor onde corre.",
      },
    },
    {
      question: {
        prompt: "O que é «toil»?",
        options: [
          "Trabalho manual e repetitivo, automatizável, sem valor duradouro",
          "O tempo de espera da pipeline entre o commit e o resultado",
          "Trabalho urgente que interrompe a equipa fora do horário normal",
          "A dívida técnica acumulada em código antigo e mal documentado",
        ],
        answer: 0,
        explanation: "Toil é o trabalho que se repete sempre igual. Automatizá-lo liberta a equipa para o que acrescenta valor.",
      },
      incident: {
        title: "A equipa passa as tardes de sexta a gerar e copiar pacotes à mão.",
        detail: "O mesmo processo de dez passos repete-se todas as semanas, e de vez em quando um passo fica esquecido.",
      },
      recovery: {
        prompt: "O que fazes com este trabalho?",
        options: [
          "Dividir o processo por mais pessoas da equipa, à vez",
          "Passar o processo para uma pessoa dedicada em exclusivo",
          "Fazê-lo menos vezes, juntando várias semanas num só pacote",
          "Automatizá-lo na pipeline, para correr sozinho e sempre igual",
        ],
        answer: 3,
        explanation: "Automatizar o repetitivo é uma das ideias centrais do DevOps: menos erros e mais tempo para o produto.",
      },
    },
    {
      question: {
        prompt: "Onde devem ficar as passwords e chaves de acesso que o build usa?",
        options: [
          "Num ficheiro de configuração no repositório, com acesso restrito",
          "Num gestor de segredos, entregues à pipeline só quando ela corre",
          "Em variáveis escritas diretamente no código, mas ofuscadas",
          "Num documento partilhado com quem faz os deploys da equipa",
        ],
        answer: 1,
        explanation: "Segredos não vão para o repositório: ficam num gestor próprio e a pipeline recebe-os só quando precisa.",
      },
      incident: {
        title: "Uma chave de acesso à cloud foi publicada no repositório.",
        detail: "Estava escrita num ficheiro de configuração que foi para o GitHub com o resto do código.",
      },
      recovery: {
        prompt: "O que fazes primeiro?",
        options: [
          "Apagar o ficheiro no próximo commit e seguir em frente",
          "Tornar o repositório privado e manter a chave que lá está, por agora",
          "Revogar a chave, criar outra num gestor e limpá-la do histórico",
          "Trocar a chave só quando se perceber se alguém a usou",
        ],
        answer: 2,
        explanation: "Uma chave que foi publicada já não é segura: revoga-se, cria-se outra e guarda-se no sítio certo.",
      },
    },
    {
      question: {
        prompt: "Porque é que um build rápido é importante?",
        options: [
          "Porque gasta menos recursos de cloud, e é essa a razão principal",
          "Porque assim os testes podem ser feitos só uma vez por semana",
          "Porque permite lançar em produção sem passar por staging",
          "Porque o feedback chega em minutos, ainda com a alteração fresca",
        ],
        answer: 3,
        explanation: "Com feedback em minutos, quem fez a alteração ainda se lembra dela e corrige logo.",
      },
      incident: {
        title: "O build demora duas horas e ninguém espera por ele.",
        detail: "As pessoas começaram a juntar alterações sem ver o resultado da pipeline, e os erros foram-se acumulando.",
      },
      recovery: {
        prompt: "O que mudas?",
        options: [
          "Acelerar o build (cache, paralelismo) e só juntar com pipeline verde",
          "Passar o build para a noite, para ninguém ficar à espera",
          "Juntar mais alterações em cada build, para o correr menos vezes por dia",
          "Tornar o build opcional para quem tiver pressa de entregar",
        ],
        answer: 0,
        explanation: "Um build rápido volta a ser usado, e a pipeline verde volta a ser a regra para juntar alterações.",
      },
    },
  ],
};