// Conteúdo da simulação "Decisões de plataforma".
//
// O visitante faz de equipa de plataforma e toma uma decisão de cada vez. Não há respostas
// "certas" e "erradas" como no quiz: cada opção tem vantagens e compromissos, e mexe em três
// indicadores. O conteúdo segue a página de Platform Engineering (src/app/platform/platform.tsx).
//
// Para acrescentar uma decisão: copiar uma entrada de `decisoes` e mudar os textos.

export type IndicadorId = "devex" | "consistencia" | "capacidade";

export const indicadores: { id: IndicadorId; nome: string; descricao: string }[] = [
  {
    id: "devex",
    nome: "Experiência do developer",
    descricao: "Quão fácil e rápido é para as equipas criar, testar e publicar o seu software.",
  },
  {
    id: "consistencia",
    nome: "Segurança e consistência",
    descricao: "Quanto os serviços seguem as mesmas práticas de segurança, documentação e monitorização.",
  },
  {
    id: "capacidade",
    nome: "Capacidade da equipa de plataforma",
    descricao: "Quanto tempo sobra à tua equipa para melhorar a plataforma, em vez de apagar fogos.",
  },
];

/** Valor de partida de cada indicador (de 0 a 100). */
export const VALOR_INICIAL = 40;

export type Efeito = Partial<Record<IndicadorId, number>>;

/** Como a simulação classifica uma opção. Nunca aparece só pela cor: tem sempre símbolo e texto. */
export type Veredito = "boa" | "custos" | "arriscada";

export type Opcao = {
  titulo: string;
  descricao: string;
  veredito: Veredito;
  /** Explicação mostrada depois de confirmar. */
  feedback: string;
  /** Só nas decisões de escolha única. */
  vantagens?: string[];
  compromissos?: string[];
  efeito: Efeito;
  /** Só na escolha múltipla: foi pedida pelas equipas no inquérito. */
  pedida?: boolean;
};

export type Decisao = {
  id: string;
  /** Nome curto, para a lista de decisões e o resumo. */
  etiqueta: string;
  titulo: string;
  contexto: string[];
  pergunta: string;
  /** Quantas opções se escolhem (1 = escolha única). */
  escolher: number;
  opcoes: Opcao[];
  /** Só na escolha múltipla: texto para o conjunto escolhido. */
  conjunto?: Record<Veredito, string>;
  /** Conceito de Platform Engineering ligado à decisão, com link para a página do tema. */
  conceito: { nome: string; texto: string; href: string };
  /** A lição da decisão, mostrada no resumo final. */
  licao: string;
};

export const cenario = {
  empresa: "Lume",
  resumo:
    "A Lume é uma empresa de software com 8 equipas de desenvolvimento. Cada equipa monta a sua infraestrutura e os seus pipelines, à sua maneira. Criar um serviço novo demora semanas, e o conhecimento está preso em poucas pessoas.",
  papel:
    "Tu fazes parte da nova equipa de plataforma: 4 pessoas cuja missão é dar às outras equipas uma plataforma interna que lhes facilite o trabalho.",
};

export const decisoes: Decisao[] = [
  {
    id: "nova-aplicacao",
    etiqueta: "Nova aplicação",
    titulo: "Uma equipa quer começar uma aplicação nova.",
    contexto: [
      "A equipa de Pagamentos vai criar um serviço novo. Precisa de um repositório, de um pipeline de CI/CD, de um ambiente de testes e de monitorização.",
      "Da última vez que uma equipa pediu isto, esperou três semanas. Há mais quatro equipas com pedidos parecidos para os próximos meses.",
    ],
    pergunta: "Como é que a plataforma responde a este pedido?",
    escolher: 1,
    opcoes: [
      {
        titulo: "Tratamos nós de tudo, a pedido",
        descricao: "A equipa abre um ticket e a equipa de plataforma cria à mão o repositório, o pipeline e os ambientes.",
        veredito: "custos",
        feedback:
          "O serviço fica bem montado, mas a equipa de Pagamentos fica à espera e a tua equipa passa a ser uma fila de pedidos. Com mais quatro pedidos a caminho, este modelo não aguenta.",
        vantagens: ["Cada serviço é montado por quem sabe.", "A equipa de plataforma controla tudo o que é criado."],
        compromissos: [
          "As equipas esperam dias ou semanas por cada pedido.",
          "A tua equipa gasta o tempo em trabalho repetitivo.",
          "Não é autosserviço: é a equipa de operações com outro nome.",
        ],
        efeito: { devex: -10, consistencia: 8, capacidade: -18 },
      },
      {
        titulo: "Criamos um template de serviço em autosserviço",
        descricao:
          "A equipa escolhe o template no portal e, em minutos, tem o repositório, o pipeline, o ambiente de testes e os alertas a funcionar.",
        veredito: "boa",
        feedback:
          "É um golden path: a forma recomendada de criar um serviço, já com tudo o que é preciso. A equipa de Pagamentos começa hoje, e as próximas quatro equipas usam o mesmo caminho sem esperar por ninguém.",
        vantagens: [
          "Um serviço novo cria-se em minutos, sem tickets.",
          "Todos os serviços nascem com pipeline, testes e alertas.",
          "O trabalho de fazer o template serve para todos os pedidos seguintes.",
        ],
        compromissos: [
          "É preciso investir tempo a criar e a manter o template.",
          "Os casos especiais não cabem no template e precisam de apoio à parte.",
        ],
        efeito: { devex: 15, consistencia: 15, capacidade: 10 },
      },
      {
        titulo: "Damos acesso à cloud e um guia escrito",
        descricao: "Cada equipa recebe permissões na cloud e uma página na wiki com instruções, e monta o serviço à sua maneira.",
        veredito: "arriscada",
        feedback:
          "As equipas ganham liberdade, mas cada uma tem de aprender contentores, pipelines, segredos e alertas sozinha. Cada serviço fica montado de forma diferente, e a carga cognitiva das equipas dispara.",
        vantagens: ["Não há espera: cada equipa avança por si.", "Quase não dá trabalho à equipa de plataforma no início."],
        compromissos: [
          "Cada equipa tem de saber de tudo: a carga cognitiva sobe.",
          "Serviços todos diferentes são difíceis de manter e de proteger.",
          "A wiki fica desatualizada e ninguém garante que é seguida.",
        ],
        efeito: { devex: -8, consistencia: -18, capacidade: 5 },
      },
    ],
    conceito: {
      nome: "Golden path",
      texto:
        "Um golden path é a forma recomendada e suportada de fazer uma tarefa comum, como criar um serviço. É o caminho mais fácil e, ao mesmo tempo, o certo: já traz pipeline, monitorização e verificações de segurança.",
      href: "/platform#idp",
    },
    licao: "Um template em autosserviço (golden path) responde a um pedido e a todos os seguintes.",
  },
  {
    id: "autosservico",
    etiqueta: "Autosserviço",
    titulo: "O que pôr na plataforma a seguir?",
    contexto: [
      "O template de serviço já existe. A tua equipa tem capacidade para acrescentar três coisas à plataforma este trimestre.",
      "Fizeste um inquérito às 8 equipas: 6 dizem que perdem mais tempo à espera de ambientes de teste, e 5 não conseguem descobrir quem é o dono de cada serviço nem onde está a documentação.",
    ],
    pergunta: "Escolhe as três opções que a plataforma vai oferecer.",
    escolher: 3,
    opcoes: [
      {
        titulo: "Ambientes de teste a pedido",
        descricao: "Cada equipa cria e apaga ambientes de teste com um comando, sem esperar por ninguém.",
        veredito: "boa",
        pedida: true,
        feedback: "Resolve a queixa mais frequente do inquérito: a espera por ambientes de teste.",
        efeito: { devex: 8, capacidade: 5 },
      },
      {
        titulo: "Portal com catálogo de serviços",
        descricao: "Um sítio único para encontrar serviços, donos, documentação e templates (como o Backstage).",
        veredito: "boa",
        pedida: true,
        feedback: "Resolve a segunda queixa do inquérito: saber quem é dono de quê e onde está a documentação.",
        efeito: { devex: 7, consistencia: 6 },
      },
      {
        titulo: "Bases de dados e filas a pedido",
        descricao: "As equipas pedem uma base de dados ou uma fila de mensagens e recebem-na já configurada.",
        veredito: "boa",
        feedback: "É autosserviço útil, embora não tenha sido a prioridade das equipas no inquérito.",
        efeito: { devex: 6, consistencia: 3 },
      },
      {
        titulo: "Gestão de segredos no pipeline",
        descricao: "Passwords e chaves ficam num cofre e chegam ao pipeline sem passarem pelo código.",
        veredito: "boa",
        feedback: "Melhora a segurança de todos os serviços, embora as equipas não a tenham pedido.",
        efeito: { devex: 2, consistencia: 10 },
      },
      {
        titulo: "Um orquestrador de contentores feito por nós",
        descricao: "Em vez de usar uma solução existente, a equipa de plataforma constrói a sua de raiz.",
        veredito: "arriscada",
        feedback:
          "Construir de raiz o que já existe consome a equipa durante meses e não resolve nenhuma queixa das equipas. É melhor aproveitar soluções abertas e maduras.",
        efeito: { devex: -3, capacidade: -20 },
      },
      {
        titulo: "Formulário de pedidos à equipa de plataforma",
        descricao: "Um formulário mais bonito para pedir recursos, com resposta em cinco dias úteis.",
        veredito: "arriscada",
        feedback:
          "Continua a ser uma fila de tickets: as equipas esperam e a tua equipa faz o trabalho à mão. Não é autosserviço.",
        efeito: { devex: -8, capacidade: -8 },
      },
    ],
    conjunto: {
      boa: "Escolheste o que as equipas pediram no inquérito, e tudo em autosserviço. É assim que trabalha uma equipa de produto: as prioridades vêm das dores mais frequentes de quem usa a plataforma.",
      custos:
        "Tudo o que escolheste é útil e em autosserviço, mas ficou de fora pelo menos uma das duas queixas mais frequentes do inquérito. A plataforma melhora, mas não onde as equipas mais precisavam.",
      arriscada:
        "Parte da capacidade do trimestre foi para algo que não ajuda as equipas. Uma plataforma vale pelo que resolve a quem a usa, e não pelo número de coisas que tem.",
    },
    conceito: {
      nome: "Autosserviço (self-service)",
      texto:
        "Numa plataforma interna, as equipas servem-se sozinhas: criam o que precisam sem abrir tickets nem esperar. A equipa de plataforma decide o que oferecer ouvindo quem a usa.",
      href: "/platform#platform-engineering",
    },
    licao: "O autosserviço certo é o que resolve as dores mais frequentes das equipas, e não o que é mais interessante de construir.",
  },
  {
    id: "boas-praticas",
    etiqueta: "Boas práticas",
    titulo: "Segurança, documentação e monitorização para todos.",
    contexto: [
      "Uma auditoria encontrou serviços sem alertas, sem documentação e com dependências vulneráveis. A direção quer que todos os serviços cumpram as mesmas práticas.",
      "As equipas avisam: se a plataforma se tornar um obstáculo, deixam de a usar.",
    ],
    pergunta: "Como aplicas estas práticas sem tornar a plataforma difícil de usar?",
    escolher: 1,
    opcoes: [
      {
        titulo: "Checklist obrigatória e aprovação manual",
        descricao: "Antes de cada deploy, a equipa preenche uma checklist e espera pela aprovação da equipa de segurança.",
        veredito: "custos",
        feedback:
          "As práticas passam a ser cumpridas, mas cada deploy fica à espera de uma pessoa. Os deploys tornam-se mais raros e maiores, e as equipas começam a procurar formas de contornar o processo.",
        vantagens: ["Nada vai para produção sem ser verificado.", "A direção tem uma garantia fácil de explicar."],
        compromissos: [
          "Cada deploy espera por uma aprovação manual.",
          "A segurança é verificada no fim, quando corrigir é mais caro.",
          "As equipas veem a plataforma como um obstáculo.",
        ],
        efeito: { devex: -15, consistencia: 12, capacidade: -8 },
      },
      {
        titulo: "Incluir tudo por defeito no golden path",
        descricao:
          "O template já traz verificações de segurança automáticas no pipeline, alertas ligados e documentação gerada. Quem sair do caminho mantém o que escolheu.",
        veredito: "boa",
        feedback:
          "As práticas vêm incluídas no caminho mais fácil, por isso cumprir não dá trabalho a ninguém. A verificação é automática e acontece a cada alteração, em vez de ser feita por uma pessoa no fim.",
        vantagens: [
          "Segurança, documentação e alertas sem esforço extra das equipas.",
          "As verificações correm a cada alteração, cedo e de forma automática.",
          "O caminho recomendado continua a ser o mais fácil.",
        ],
        compromissos: [
          "A equipa de plataforma tem de manter as verificações atualizadas.",
          "Quem sai do golden path fica responsável pelo que montou.",
        ],
        efeito: { devex: 10, consistencia: 20, capacidade: 5 },
      },
      {
        titulo: "Um guia de boas práticas, ao critério de cada equipa",
        descricao: "Publicas um guia com recomendações, e cada equipa decide o que aplica e quando.",
        veredito: "arriscada",
        feedback:
          "Não atrapalha ninguém, mas também não muda quase nada: as equipas com prazos apertados deixam o guia para depois. A próxima auditoria vai encontrar os mesmos problemas.",
        vantagens: ["Não acrescenta nenhum passo ao trabalho das equipas.", "É rápido de fazer."],
        compromissos: [
          "Cada equipa aplica o que quer: os serviços continuam diferentes.",
          "Ninguém sabe quais os serviços que cumprem.",
          "Os problemas da auditoria ficam por resolver.",
        ],
        efeito: { devex: 4, consistencia: -18 },
      },
    ],
    conceito: {
      nome: "Segurança incluída por defeito",
      texto:
        "Com uma plataforma, a segurança deixa de ser verificada no fim e passa a vir incluída por defeito. Os testes e as verificações ficam no caminho padrão, o que leva a menos falhas e menos retrabalho.",
      href: "/platform#impacto",
    },
    licao: "As boas práticas funcionam melhor quando vêm incluídas no caminho mais fácil do que quando são uma barreira no fim.",
  },
  {
    id: "adocao",
    etiqueta: "Adoção",
    titulo: "Três meses depois, só 3 das 8 equipas usam a plataforma.",
    contexto: [
      "As outras cinco equipas continuam a montar tudo à sua maneira. Algumas dizem que a plataforma não serve para o tipo de serviços que fazem.",
      "A direção pergunta-te o que vais fazer para que o investimento compense.",
    ],
    pergunta: "O que faz a equipa de plataforma?",
    escolher: 1,
    opcoes: [
      {
        titulo: "Tornar a plataforma obrigatória",
        descricao: "A direção decide que, a partir do próximo mês, todos os serviços têm de estar na plataforma.",
        veredito: "arriscada",
        feedback:
          "A adoção sobe no papel, mas as equipas que não se sentem servidas passam a usar a plataforma contrariadas, ou a contorná-la. Impor a plataforma sem ouvir quem a vai usar é um dos erros mais comuns.",
        vantagens: ["Os números de adoção sobem depressa.", "Todos os serviços ficam no mesmo sítio."],
        compromissos: [
          "Os problemas que afastavam as equipas continuam lá.",
          "As equipas perdem a confiança na equipa de plataforma.",
          "Uma plataforma imposta deixa de precisar de ser boa.",
        ],
        efeito: { devex: -15, consistencia: 8 },
      },
      {
        titulo: "Ouvir as equipas que não a usam",
        descricao: "Falas com as cinco equipas, resolves a dor mais frequente e passas a medir a adoção e a satisfação.",
        veredito: "boa",
        feedback:
          "Os utilizadores da plataforma são os developers da própria empresa, e podem sempre contorná-la. Tratar a plataforma como um produto, com utilizadores a quem é preciso ouvir, é o que a faz ser adotada por vontade própria.",
        vantagens: [
          "Ficas a saber porque é que as equipas não usam a plataforma.",
          "A adoção cresce porque a plataforma passa a ajudar.",
          "Medir a adoção e a satisfação mostra se estás no caminho certo.",
        ],
        compromissos: ["A adoção cresce mais devagar do que com uma ordem.", "Falar com as equipas e medir leva tempo."],
        efeito: { devex: 12, consistencia: 5, capacidade: 5 },
      },
      {
        titulo: "Acrescentar mais funcionalidades",
        descricao: "A equipa de plataforma constrói mais opções e integrações, para tornar a plataforma mais atrativa.",
        veredito: "custos",
        feedback:
          "Sem saber porque é que as equipas não usam a plataforma, mais funcionalidades podem não mudar nada. É confundir entregar funcionalidades com dar valor.",
        vantagens: ["A plataforma fica com mais opções.", "Não exige conversas difíceis com as equipas."],
        compromissos: [
          "Podes estar a construir o que ninguém pediu.",
          "A tua equipa fica com mais coisas para manter.",
          "A razão da fraca adoção continua desconhecida.",
        ],
        efeito: { devex: -4, capacidade: -15 },
      },
    ],
    conceito: {
      nome: "A plataforma como produto",
      texto:
        "Se ninguém a quiser usar, a plataforma falhou, por muito boa que seja tecnicamente. Por isso a equipa de plataforma trabalha como uma equipa de produto: fala com quem a usa, começa pequeno e mede a adoção.",
      href: "/platform#produto",
    },
    licao: "Uma plataforma é um produto: adota-se por ser útil, e não por ser obrigatória.",
  },
];

/** Aprendizagens mostradas no resumo final, seja qual for o percurso. */
export const aprendizagens = [
  "Uma plataforma interna dá às equipas autosserviço: criam, testam e publicam sem esperar por ninguém.",
  "Um golden path é o caminho recomendado, pronto e seguro. Funciona porque é o mais fácil, e não porque é obrigatório.",
  "Segurança, documentação e monitorização resultam melhor incluídas por defeito do que como barreira no fim.",
  "A plataforma é um produto e os developers são os seus utilizadores: ouve-se primeiro, começa-se pequeno e mede-se a adoção.",
  "Todas as decisões têm compromissos. Uma boa equipa de plataforma sabe o que ganha e o que perde em cada uma.",
];

// ---------- Cálculos (funções puras) ----------

const limitar = (n: number) => Math.min(100, Math.max(0, n));

/** Soma dos efeitos das opções escolhidas numa decisão. */
export function efeitoDaEscolha(decisao: Decisao, escolha: number[]): Efeito {
  const total: Efeito = {};
  for (const i of escolha) {
    for (const [id, valor] of Object.entries(decisao.opcoes[i]?.efeito ?? {})) {
      total[id as IndicadorId] = (total[id as IndicadorId] ?? 0) + valor;
    }
  }
  return total;
}

/**
 * Valor dos três indicadores depois das escolhas feitas (uma lista de índices por decisão)
 * e das respostas aos incidentes (índice da ação, ou "tempo" se o tempo acabou).
 */
export function calcularIndicadores(escolhas: number[][], respostas: RespostaIncidente[] = []): Record<IndicadorId, number> {
  const valores: Record<IndicadorId, number> = { devex: VALOR_INICIAL, consistencia: VALOR_INICIAL, capacidade: VALOR_INICIAL };
  const aplicar = (efeito: Efeito) => {
    for (const { id } of indicadores) valores[id] = limitar(valores[id] + (efeito[id] ?? 0));
  };
  // Pela ordem do jogo: decisão 1, incidente 1, decisão 2, … (o limite 0–100 depende da ordem).
  for (let i = 0; i < decisoes.length; i++) {
    if (escolhas[i]) aplicar(efeitoDaEscolha(decisoes[i], escolhas[i]));
    if (incidentes[i] && respostas[i] !== undefined) {
      aplicar(incidenteResolvido(incidentes[i], respostas[i]) ? incidentes[i].efeitoCerto : incidentes[i].efeitoErrado);
    }
  }
  return valores;
}

// ---------- Vidas e incidentes ----------

/** Vidas no início: a confiança das equipas na plataforma. */
export const VIDAS = 3;

/** Tempo para responder a um incidente. */
export const TEMPO_INCIDENTE = 20_000;

/** Índice da ação escolhida, ou "tempo" se o tempo acabou sem resposta. */
export type RespostaIncidente = number | "tempo";

export type Incidente = {
  id: string;
  titulo: string;
  /** O que está a acontecer (curto: há pouco tempo para ler). */
  contexto: string;
  severidade: "alta" | "média";
  acoes: { titulo: string; certa?: boolean; feedback: string }[];
  efeitoCerto: Efeito;
  efeitoErrado: Efeito;
  /** Lição para o resumo final. */
  licao: string;
};

// Um incidente depois de cada decisão (menos a última). Cada um tem uma ação certa.
export const incidentes: Incidente[] = [
  {
    id: "pipeline-partilhado",
    titulo: "O pipeline partilhado parou.",
    contexto:
      "Uma alteração ao template de CI/CD partiu o pipeline. Cinco equipas não conseguem fazer deploy e estão a escrever no canal da plataforma.",
    severidade: "alta",
    acoes: [
      {
        titulo: "Pedir a cada equipa que corrija o seu pipeline",
        feedback: "O problema é da plataforma, não das equipas. Pô-las a corrigir uma por uma multiplica o trabalho e a frustração.",
      },
      {
        titulo: "Reverter a alteração ao template e avisar no canal",
        certa: true,
        feedback:
          "Primeiro repõe-se o que funcionava; depois investiga-se. Avisar no canal mostra às equipas que a plataforma é tratada como um produto, com responsáveis.",
      },
      {
        titulo: "Esperar uma hora, para ver se volta sozinho",
        feedback: "Uma hora com cinco equipas paradas é muito tempo. Quem gere a plataforma tem de agir quando ela falha.",
      },
    ],
    efeitoCerto: { devex: 5 },
    efeitoErrado: { devex: -10, capacidade: -5 },
    licao: "Quando a plataforma falha, a equipa de plataforma repõe o serviço primeiro e comunica com quem a usa.",
  },
  {
    id: "chave-exposta",
    titulo: "Uma chave de acesso foi publicada.",
    contexto:
      "A ferramenta de análise de segredos encontrou uma chave da cloud num repositório da equipa de Pagamentos. O repositório é visível para toda a empresa.",
    severidade: "alta",
    acoes: [
      {
        titulo: "Bloquear todos os deploys da empresa durante uma semana",
        feedback: "Parar todas as equipas não resolve a chave exposta e faz da plataforma um obstáculo.",
      },
      {
        titulo: "Apagar o ficheiro no próximo commit",
        feedback: "A chave continua no histórico do Git e continua válida. Uma chave publicada já não é segura: tem de ser revogada.",
      },
      {
        titulo: "Revogar a chave, criar uma nova no cofre de segredos e avisar a equipa",
        certa: true,
        feedback:
          "A chave antiga deixa de funcionar e a nova fica fora do código. Com a gestão de segredos na plataforma, isto passa a ser o caminho normal.",
      },
    ],
    efeitoCerto: { consistencia: 8 },
    efeitoErrado: { consistencia: -12, devex: -5 },
    licao: "Segredos não vão para o código: uma chave publicada revoga-se e substitui-se, e a plataforma deve dar um cofre para as guardar.",
  },
  {
    id: "deploy-partido",
    titulo: "Um deploy partiu os Pagamentos.",
    contexto:
      "Um deploy feito pelo golden path deixou o serviço de Pagamentos com erros em produção. Os clientes não conseguem pagar.",
    severidade: "alta",
    acoes: [
      {
        titulo: "Fazer rollback e, depois, um post-mortem sem culpa",
        certa: true,
        feedback:
          "Primeiro repõe-se a versão anterior; depois percebe-se o que no sistema deixou a falha acontecer, sem procurar culpados. É assim que a recuperação fica rápida.",
      },
      {
        titulo: "Descobrir quem fez o deploy",
        feedback: "Procurar culpados não repõe o serviço e faz as pessoas esconderem problemas. O foco deve estar no sistema, não nas pessoas.",
      },
      {
        titulo: "Desligar o golden path para todas as equipas",
        feedback: "Um erro num deploy não justifica tirar o caminho seguro a todas as equipas. Elas iam voltar a montar tudo à mão.",
      },
    ],
    efeitoCerto: { devex: 5, consistencia: 5 },
    efeitoErrado: { devex: -10, consistencia: -5 },
    licao: "Um rollback simples e um post-mortem sem culpa encurtam o tempo de recuperação, uma das métricas DORA.",
  },
];

/** O incidente foi resolvido? (ação certa dentro do tempo) */
export function incidenteResolvido(incidente: Incidente, resposta: RespostaIncidente) {
  return resposta !== "tempo" && incidente.acoes[resposta]?.certa === true;
}

/**
 * Vidas que restam: perde-se uma em cada decisão arriscada e em cada incidente mal resolvido
 * (ação errada ou tempo esgotado). Nunca abaixo de 0.
 */
export function calcularVidas(escolhas: number[][], respostas: RespostaIncidente[]) {
  let perdidas = 0;
  escolhas.forEach((e, d) => {
    if (e && decisoes[d] && vereditoDaEscolha(decisoes[d], e) === "arriscada") perdidas++;
  });
  respostas.forEach((r, i) => {
    if (r !== undefined && incidentes[i] && !incidenteResolvido(incidentes[i], r)) perdidas++;
  });
  return Math.max(0, VIDAS - perdidas);
}

/** Veredito de uma decisão: o da opção escolhida, ou o do conjunto na escolha múltipla. */
export function vereditoDaEscolha(decisao: Decisao, escolha: number[]): Veredito {
  if (decisao.escolher === 1) return decisao.opcoes[escolha[0]].veredito;
  if (escolha.some((i) => decisao.opcoes[i].veredito === "arriscada")) return "arriscada";
  const pedidas = decisao.opcoes.map((o, i) => (o.pedida ? i : -1)).filter((i) => i >= 0);
  return pedidas.every((i) => escolha.includes(i)) ? "boa" : "custos";
}

export type Perfil = { titulo: string; texto: string };

/** Retrato final da plataforma, conforme o número de boas escolhas (ou o fim por falta de vidas). */
export function perfilFinal(escolhas: number[][], semVidas = false): Perfil {
  if (semVidas) {
    return {
      titulo: "As equipas deixaram de confiar na plataforma",
      texto:
        "Decisões arriscadas e incidentes mal resolvidos gastaram a confiança das equipas. Sem confiança, as equipas voltam a montar tudo à sua maneira e a plataforma fica sem utilizadores.",
    };
  }
  const vereditos = escolhas.map((e, d) => vereditoDaEscolha(decisoes[d], e));
  const boas = vereditos.filter((v) => v === "boa").length;
  const arriscadas = vereditos.filter((v) => v === "arriscada").length;
  if (boas >= decisoes.length - 1 && arriscadas === 0) {
    return {
      titulo: "Uma plataforma tratada como produto",
      texto:
        "As equipas servem-se sozinhas, as boas práticas vêm incluídas e as prioridades vêm de quem usa a plataforma. É este o objetivo do Platform Engineering.",
    };
  }
  if (arriscadas >= 2) {
    return {
      titulo: "Uma plataforma que ainda atrapalha",
      texto:
        "Várias decisões deixaram as equipas à espera, sozinhas ou contrariadas. A plataforma existe, mas ainda não resolve os problemas de quem a devia usar.",
    };
  }
  return {
    titulo: "Uma plataforma em construção",
    texto:
      "Há boas bases, mas algumas decisões custaram tempo às equipas ou à equipa de plataforma. Com mais autosserviço e mais conversa com quem a usa, a plataforma fica no bom caminho.",
  };
}
