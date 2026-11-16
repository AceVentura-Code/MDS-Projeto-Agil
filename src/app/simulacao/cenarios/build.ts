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
      question: {
        prompt: "Quando deve ser feito o build?",
        options: [
          "Automaticamente, sempre da mesma forma, a cada alteração enviada",
          "Só na véspera da entrega, para poupar tempo",
          "À mão, por quem tiver tempo nesse dia",
          "Uma vez por mês, diretamente no servidor de produção",
        ],
        answer: 0,
        explanation: "O código é compilado e empacotado de forma automática e sempre igual a cada alteração, sem passos esquecidos.",
      },
      incident: {
        title: "O build feito à mão saiu diferente do da semana passada.",
        detail: "Alguém saltou um passo e o pacote saiu sem o ficheiro de configuração de produção.",
      },
      recovery: {
        prompt: "Como evitas que volte a acontecer?",
        options: [
          "Escrever os passos num post-it ao lado do servidor",
          "Fazer o build só uma vez por trimestre, com mais cuidado",
          "Pedir a quem fez o build que preste mais atenção",
          "Pôr o build na pipeline, igual em todas as execuções",
        ],
        answer: 3,
        explanation: "Um processo automático faz sempre os mesmos passos. Culpar a pessoa não impede o erro de voltar.",
      },
    },
    {
      question: {
        prompt: "Porque se usam contentores, como o Docker, no build?",
        options: [
          "Para o código ficar mais curto",
          "Para a aplicação levar consigo as dependências e correr igual em qualquer ambiente",
          "Para deixar de ser preciso testar",
          "Para esconder o código-fonte das outras equipas",
        ],
        answer: 1,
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
          "Instalar a biblioteca à mão no servidor de produção",
          "Desligar a verificação de versões",
          "Empacotar a aplicação e as dependências num contentor criado pela pipeline",
          "Enviar a pasta de dependências por email a operações",
        ],
        answer: 2,
        explanation: "Com um contentor, o ambiente vai junto com a aplicação e deixa de depender do servidor onde corre.",
      },
    },
    {
      question: {
        prompt: "O que é «toil»?",
        options: [
          "O tempo que a pipeline demora a correr",
          "Uma ferramenta de build para projetos grandes",
          "Uma reunião diária da equipa de operações",
          "Trabalho manual e repetitivo, que se podia automatizar e não acrescenta valor duradouro",
        ],
        answer: 3,
        explanation: "Toil é o trabalho que se repete sempre igual. Automatizá-lo liberta a equipa para o que acrescenta valor.",
      },
      incident: {
        title: "A equipa passa as tardes de sexta a gerar e copiar pacotes à mão.",
        detail: "O mesmo processo de dez passos repete-se todas as semanas, e de vez em quando um passo fica esquecido.",
      },
      recovery: {
        prompt: "O que fazes com este trabalho?",
        options: [
          "Automatizá-lo na pipeline, para correr sozinho e sempre igual",
          "Dividi-lo por mais pessoas da equipa",
          "Fazê-lo só uma vez por mês",
          "Contratar alguém só para o fazer",
        ],
        answer: 0,
        explanation: "Automatizar o repetitivo é uma das ideias centrais do DevOps: menos erros e mais tempo para o produto.",
      },
    },
    {
      question: {
        prompt: "Onde devem ficar as passwords e chaves de acesso que o build usa?",
        options: [
          "Escritas no código, para estarem sempre à mão",
          "Num ficheiro de texto no repositório",
          "Num gestor de segredos, fora do código, e passadas à pipeline só quando ela corre",
          "Num email enviado a toda a equipa",
        ],
        answer: 2,
        explanation: "Segredos não vão para o repositório: ficam num gestor próprio e a pipeline recebe-os só quando precisa.",
      },
      incident: {
        title: "Uma chave de acesso à cloud foi publicada no repositório.",
        detail: "Estava escrita num ficheiro de configuração que foi para o GitHub com o resto do código.",
      },
      recovery: {
        prompt: "O que fazes primeiro?",
        options: [
          "Apagar o ficheiro no próximo commit e não dizer nada",
          "Revogar a chave, criar uma nova num gestor de segredos e tirá-la do histórico",
          "Tornar o repositório privado e manter a chave",
          "Mudar o nome do ficheiro",
        ],
        answer: 1,
        explanation: "Uma chave que foi publicada já não é segura: revoga-se, cria-se outra e guarda-se no sítio certo.",
      },
    },
    {
      question: {
        prompt: "Porque é que um build rápido é importante?",
        options: [
          "Porque o feedback chega em minutos e ninguém fica à espera para saber se a alteração funciona",
          "Porque gasta menos eletricidade, e é só isso",
          "Não é: o importante é o build ser raro",
          "Porque assim deixa de ser preciso testar",
        ],
        answer: 0,
        explanation: "Com feedback em minutos, quem fez a alteração ainda se lembra dela e corrige logo.",
      },
      incident: {
        title: "O build demora duas horas e ninguém espera por ele.",
        detail: "As pessoas começaram a juntar alterações sem ver o resultado da pipeline, e os erros foram-se acumulando.",
      },
      recovery: {
        prompt: "O que mudas?",
        options: [
          "Desligar o build e confiar em quem programa",
          "Correr o build só à noite",
          "Tornar o build mais rápido (cache, testes em paralelo) e não juntar nada sem pipeline verde",
          "Juntar várias alterações para correr o build menos vezes",
        ],
        answer: 2,
        explanation: "Um build rápido volta a ser usado, e a pipeline verde volta a ser a regra para juntar alterações.",
      },
    },
  ],
};
