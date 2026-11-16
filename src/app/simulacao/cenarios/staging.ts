import type { Stage } from "./tipos";

// Fase 4 — Staging: ambientes iguais a produção, infraestrutura como código e plataforma interna
// (golden paths, self-service, carga cognitiva, plataforma como produto).
export const staging: Stage = {
  id: "staging",
  label: "Staging",
  rollback: "staging reposto na v1.4.2 (última versão estável)",
  scenarios: [
    {
      question: {
        prompt: "Para que serve o ambiente de staging?",
        options: [
          "Validar a alteração num ambiente igual ao de produção, antes de lançar",
          "É opcional: pode-se saltar e fazer deploy direto para produção",
          "Guardar backups da base de dados",
          "Testar código que ainda não está terminado",
        ],
        answer: 0,
        explanation:
          "Staging reproduz produção (configuração, dados, migrações). É lá que aparecem os problemas que os testes não apanham.",
      },
      incident: {
        title: "A migração da base de dados falhou em staging.",
        detail: "Sem validar num ambiente igual ao de produção, a alteração partiu o esquema da base de dados.",
      },
      recovery: {
        prompt: "O que fazes a seguir?",
        options: [
          "Repetir o deploy sem mudar nada",
          "Corrigir a migração, validar em staging e escrever um post-mortem sem culpa",
          "Desligar os alertas da monitorização",
          "Descobrir quem fez o commit e culpá-lo",
        ],
        answer: 1,
        explanation: "Corrige-se a causa, valida-se outra vez e aprende-se com o incidente, sem procurar culpados.",
      },
    },
    {
      question: {
        prompt: "O que é infraestrutura como código?",
        options: [
          "Escrever o código da aplicação diretamente no servidor",
          "Configurar os servidores à mão, com muito cuidado",
          "Descrever servidores e ambientes em ficheiros versionados, fáceis de automatizar e de repetir",
          "Usar só servidores físicos dentro da empresa",
        ],
        answer: 2,
        explanation: "Com a infraestrutura descrita em ficheiros, criar um ambiente igual ao outro é correr os mesmos ficheiros.",
      },
      incident: {
        title: "Em staging funcionou, em produção não.",
        detail: "Os servidores foram configurados à mão, um a um, e staging ficou com uma configuração diferente da de produção.",
      },
      recovery: {
        prompt: "Como garantes que os ambientes são iguais?",
        options: [
          "Copiar as definições à mão, com mais atenção",
          "Descrever os ambientes em código (Terraform, por exemplo) e criá-los sempre da mesma forma",
          "Deixar de usar staging",
          "Testar só em produção",
        ],
        answer: 1,
        explanation: "Ambientes criados a partir dos mesmos ficheiros ficam iguais, e qualquer diferença aparece numa revisão.",
      },
    },
    {
      question: {
        prompt: "Precisas de um ambiente de staging para um serviço novo. Numa empresa com plataforma interna, o que fazes?",
        options: [
          "Abro um ticket e espero alguns dias pela equipa de operações",
          "Monto o servidor à mão no meu portátil",
          "Salto o staging e vou direto para produção",
          "Uso o golden path da plataforma: o template cria o serviço com pipeline, staging e monitorização",
        ],
        answer: 3,
        explanation:
          "Com uma plataforma interna, um serviço novo cria-se a partir de um template em minutos, já com pipeline, staging e alertas.",
      },
      incident: {
        title: "O serviço novo foi para produção sem staging nem alertas.",
        detail: "Montado fora do caminho recomendado, ficou sem ambiente de testes nem monitorização, e o primeiro erro chegou aos utilizadores.",
      },
      recovery: {
        prompt: "O que fazes agora?",
        options: [
          "Recriar o serviço a partir do template da plataforma, que já traz staging e alertas",
          "Continuar assim e ver se volta a acontecer",
          "Pedir à equipa de plataforma que vigie o serviço à mão",
          "Desligar o serviço até ao fim do sprint",
        ],
        answer: 0,
        explanation: "O golden path é o caminho mais fácil e o certo: traz o que faltava sem cada equipa ter de o montar sozinha.",
      },
    },
    {
      question: {
        prompt: "O que é uma IDP (Internal Developer Platform)?",
        options: [
          "Um programa que escreve o código pelos programadores",
          "A plataforma interna, em self-service, que junta as ferramentas para as equipas construírem, testarem e publicarem",
          "Um documento com as regras de programação da empresa",
          "A equipa de operações com outro nome",
        ],
        answer: 1,
        explanation:
          "Uma IDP liga várias ferramentas (portal, templates, CI/CD, infraestrutura) e mostra-as de forma simples a quem programa.",
      },
      incident: {
        title: "Para ter um ambiente de testes é preciso abrir um ticket e esperar uma semana.",
        detail: "Cada pedido passa à mão pela equipa de operações, e as equipas de produto ficam paradas à espera.",
      },
      recovery: {
        prompt: "O que resolve o problema?",
        options: [
          "Mudar o nome da equipa de operações para «equipa de plataforma» e manter os tickets",
          "Pedir às equipas que abram os tickets com mais antecedência",
          "Dar às equipas self-service: um template na plataforma que cria o ambiente em minutos",
          "Deixar cada equipa montar os ambientes como quiser",
        ],
        answer: 2,
        explanation:
          "Self-service tira a espera do caminho. Só mudar o nome à equipa e manter a fila de tickets é um erro comum.",
      },
    },
    {
      question: {
        prompt: "O que é a carga cognitiva de uma equipa?",
        options: [
          "A quantidade de coisas que a equipa tem de ter na cabeça para fazer o seu trabalho",
          "O número de horas que a equipa trabalha por semana",
          "O tamanho do código do projeto",
          "A quantidade de reuniões por sprint",
        ],
        answer: 0,
        explanation:
          "Quando uma equipa tem de saber de contentores, Kubernetes, pipelines, segredos e alertas, sobra pouco para o produto. A plataforma serve para baixar essa carga.",
      },
      incident: {
        title: "A equipa passou o sprint a configurar infraestrutura em vez de fazer o produto.",
        detail: "Para pôr o staging a funcionar teve de aprender Kubernetes, gestão de segredos e alertas ao mesmo tempo.",
      },
      recovery: {
        prompt: "Como baixas a carga da equipa?",
        options: [
          "Pedir à equipa que estude Kubernetes ao fim de semana",
          "Contratar uma pessoa de infraestrutura para cada equipa",
          "Deixar de usar staging",
          "Usar os serviços da plataforma interna para o que não é o foco da equipa",
        ],
        answer: 3,
        explanation: "Uma equipa de plataforma oferece serviços prontos, e as equipas de produto concentram-se no produto.",
      },
    },
    {
      question: {
        prompt: "Como sabe a equipa de plataforma se a plataforma está a ser útil?",
        options: [
          "Pelo número de funcionalidades que a plataforma tem",
          "Medindo a adoção, o tempo até ao primeiro deploy de quem chega e a satisfação de quem a usa",
          "Pelo orçamento gasto na plataforma",
          "Não é preciso saber: se existe, é útil",
        ],
        answer: 1,
        explanation:
          "A plataforma é um produto: tem utilizadores (os programadores) e tem de lhes resolver problemas reais.",
      },
      incident: {
        title: "Ninguém usa o novo ambiente de staging da plataforma.",
        detail: "Foi construído sem ouvir as equipas e não resolvia o problema delas, por isso continuaram a montar staging à mão.",
      },
      recovery: {
        prompt: "O que faz a equipa de plataforma?",
        options: [
          "Obrigar todas as equipas a usá-lo",
          "Acrescentar mais funcionalidades sem perguntar a ninguém",
          "Falar com as equipas, resolver a dor mais frequente e medir a adoção",
          "Desistir da plataforma",
        ],
        answer: 2,
        explanation: "Ouvir quem usa, começar pela dor mais comum e medir a adoção é tratar a plataforma como produto. Impô-la é o erro.",
      },
    },
  ],
};
