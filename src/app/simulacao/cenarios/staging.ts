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
          "Guardar uma cópia da base de dados de produção para testes de carga",
          "Validar a alteração num ambiente igual a produção, antes de lançar",
          "Testar código ainda incompleto, para o programador ver o resultado",
          "Dar à equipa de produto um ambiente para mostrar demos ao cliente",
        ],
        answer: 1,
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
          "Corrigir a migração, validar de novo em staging e rever o processo",
          "Repetir o deploy sem mudar nada, na esperança de ter sido pontual",
          "Aplicar a migração diretamente em produção, que tem os dados reais",
          "Descobrir quem escreveu a migração e retirar-lhe os acessos",
        ],
        answer: 0,
        explanation: "Corrige-se a causa, valida-se outra vez e aprende-se com o incidente, sem procurar culpados.",
      },
    },
    {
      question: {
        prompt: "O que é infraestrutura como código?",
        options: [
          "Escrever o código da aplicação diretamente nos servidores",
          "Configurar os servidores à mão, seguindo um guia detalhado passo a passo",
          "Usar apenas servidores físicos, geridos pela própria empresa",
          "Descrever os ambientes em ficheiros versionados, fáceis de repetir",
        ],
        answer: 3,
        explanation: "Com a infraestrutura descrita em ficheiros, criar um ambiente igual ao outro é correr os mesmos ficheiros.",
      },
      incident: {
        title: "Em staging funcionou, em produção não.",
        detail: "Os servidores foram configurados à mão, um a um, e staging ficou com uma configuração diferente da de produção.",
      },
      recovery: {
        prompt: "Como garantes que os ambientes são iguais?",
        options: [
          "Copiar as definições de produção para staging, à mão e com atenção",
          "Documentar a configuração de produção num wiki, para staging a seguir",
          "Definir os ambientes em código, como Terraform, e criá-los por ele",
          "Passar a testar só em produção, onde a configuração é a verdadeira",
        ],
        answer: 2,
        explanation: "Ambientes criados a partir dos mesmos ficheiros ficam iguais, e qualquer diferença aparece numa revisão.",
      },
    },
    {
      question: {
        prompt: "Precisas de um ambiente de staging para um serviço novo. Numa empresa com plataforma interna, o que fazes?",
        options: [
          "Uso o golden path: o template já traz pipeline, staging e alertas",
          "Abro um ticket à equipa de operações e espero que criem o ambiente",
          "Copio o staging de outra equipa e adapto-o ao meu serviço",
          "Monto o ambiente à mão, só com o que o meu serviço precisa",
        ],
        answer: 0,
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
          "Pedir à equipa de plataforma que vigie o serviço manualmente",
          "Manter o serviço como está e juntar alertas quando houver tempo",
          "Recriar o serviço pelo template da plataforma, que já inclui tudo",
          "Montar staging e alertas à mão para este serviço, só desta vez",
        ],
        answer: 2,
        explanation: "O golden path é o caminho mais fácil e o certo: traz o que faltava sem cada equipa ter de o montar sozinha.",
      },
    },
    {
      question: {
        prompt: "O que é uma IDP (Internal Developer Platform)?",
        options: [
          "Uma ferramenta que gera código por pedido das equipas de produto, em segundos",
          "Um documento com as regras e padrões de programação da empresa",
          "A equipa de operações, reorganizada para responder mais depressa",
          "Plataforma interna self-service que junta as ferramentas das equipas",
        ],
        answer: 3,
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
          "Mudar o nome à equipa de operações e manter a fila de tickets",
          "Dar self-service: um template que cria o ambiente em minutos",
          "Pedir às equipas que abram os tickets com mais antecedência",
          "Deixar cada equipa montar os ambientes como entender, sem regras",
        ],
        answer: 1,
        explanation:
            "Self-service tira a espera do caminho. Só mudar o nome à equipa e manter a fila de tickets é um erro comum.",
      },
    },
    {
      question: {
        prompt: "O que é a carga cognitiva de uma equipa?",
        options: [
          "O número de horas extra que a equipa faz para cumprir prazos",
          "Tudo o que a equipa precisa de saber para fazer o seu trabalho",
          "O tamanho e a complexidade do código que a equipa mantém",
          "A quantidade de reuniões e pedidos que interrompem o trabalho da equipa",
        ],
        answer: 1,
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
          "Pedir à equipa que estude Kubernetes e segredos fora do horário",
          "Usar os serviços prontos da plataforma no que não é o foco",
          "Contratar uma pessoa de infraestrutura para cada equipa de produto",
          "Simplificar o staging, ficando só com o que a equipa já domina",
        ],
        answer: 1,
        explanation: "Uma equipa de plataforma oferece serviços prontos, e as equipas de produto concentram-se no produto.",
      },
    },
    {
      question: {
        prompt: "Como sabe a equipa de plataforma se a plataforma está a ser útil?",
        options: [
          "Pelo número de funcionalidades que a plataforma já oferece",
          "Pelo investimento feito, que mostra o compromisso da empresa",
          "Medindo a adoção, o tempo até ao primeiro deploy e a satisfação",
          "Pelo número de tickets fechados pela equipa de plataforma",
        ],
        answer: 2,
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
          "Obrigar todas as equipas a usá-lo a partir do próximo mês",
          "Acrescentar funcionalidades novas, que o tornem mais atrativo",
          "Desistir da plataforma e deixar cada equipa tratar de si",
          "Falar com as equipas, resolver a dor mais comum e medir a adoção",
        ],
        answer: 3,
        explanation: "Ouvir quem usa, começar pela dor mais comum e medir a adoção é tratar a plataforma como produto. Impô-la é o erro.",
      },
    },
  ],
};