import {
  calcularIndicadores,
  decisoes,
  incidenteResolvido,
  incidentes,
  vereditoDaEscolha,
  type IndicadorId,
  type RespostaIncidente,
} from "./conteudo";

// Camada de apresentação da "Sala da Plataforma". Tudo aqui é derivado do estado do jogo
// (escolhas e respostas) com as funções de conteudo.ts: não há regras, valores ou ramos novos.

export type Passo = { tipo: "decisao"; i: number } | { tipo: "incidente"; i: number };

/** Ordem do jogo: decisão 1, incidente 1, decisão 2, …, decisão final. */
export const passos: Passo[] = decisoes.flatMap((_, i): Passo[] =>
  i < incidentes.length ? [{ tipo: "decisao", i }, { tipo: "incidente", i }] : [{ tipo: "decisao", i }],
);

export const idDoPasso = (p: Passo) => (p.tipo === "decisao" ? decisoes[p.i].id : incidentes[p.i].id);

export const passoFeito = (p: Passo, escolhas: number[][], respostas: RespostaIncidente[]) =>
  p.tipo === "decisao" ? escolhas[p.i] !== undefined : respostas[p.i] !== undefined;

/** Quantos passos já foram jogados (são sempre os primeiros, pela ordem do jogo). */
export const passosJogados = (escolhas: number[][], respostas: RespostaIncidente[]) => {
  let n = 0;
  while (n < passos.length && passoFeito(passos[n], escolhas, respostas)) n++;
  return n;
};

export type Desfecho = "boa" | "custos" | "arriscada" | "resolvido" | "falhou";
export type Tom = "ok" | "atencao" | "falha";

export function desfechoDoPasso(p: Passo, escolhas: number[][], respostas: RespostaIncidente[]): Desfecho | null {
  if (!passoFeito(p, escolhas, respostas)) return null;
  if (p.tipo === "decisao") return vereditoDaEscolha(decisoes[p.i], escolhas[p.i]);
  return incidenteResolvido(incidentes[p.i], respostas[p.i]) ? "resolvido" : "falhou";
}

/** Como cada desfecho aparece: texto, versão curta (diário), símbolo e tom. A cor nunca aparece sozinha. */
export const desfechos: Record<Desfecho, { texto: string; curto: string; simbolo: string; tom: Tom }> = {
  boa: { texto: "Boa escolha", curto: "Boa escolha", simbolo: "✓", tom: "ok" },
  custos: { texto: "Funciona, mas com custos", curto: "Com custos", simbolo: "◆", tom: "atencao" },
  arriscada: { texto: "Escolha arriscada", curto: "Arriscada", simbolo: "✕", tom: "falha" },
  resolvido: { texto: "Incidente resolvido", curto: "Resolvido", simbolo: "✓", tom: "ok" },
  falhou: { texto: "Não resolvido", curto: "Não resolvido", simbolo: "✕", tom: "falha" },
};

/** O desfecho custou uma marca de confiança? (a mesma regra de calcularVidas) */
export const custouConfianca = (d: Desfecho | null) => d === "arriscada" || d === "falhou";

/** Indicadores depois dos primeiros `n` passos (n = 0: valores iniciais). */
export function indicadoresAte(n: number, escolhas: number[][], respostas: RespostaIncidente[]): Record<IndicadorId, number> {
  const e: number[][] = [];
  const r: RespostaIncidente[] = [];
  for (const p of passos.slice(0, n)) {
    if (p.tipo === "decisao" && escolhas[p.i] !== undefined) e[p.i] = escolhas[p.i];
    if (p.tipo === "incidente" && respostas[p.i] !== undefined) r[p.i] = respostas[p.i];
  }
  return calcularIndicadores(e, r);
}

// ---------- Mapa ----------

export type NoId =
  | "equipas"
  | "plataforma"
  | "golden"
  | "verificacoes"
  | "pipeline"
  | "autosservico"
  | "cofre"
  | "repositorio"
  | "cloud"
  | "producao";
export type EstadoNo = "neutro" | Tom;
export type Tipo = "equipa" | "capacidade" | "destino";
export type Pt = [number, number];

/** Componentes do mapa. Nomes e descrições vêm do cenário, das decisões e dos incidentes. */
export const nos: Record<NoId, { nome: string; tipo: Tipo; descricao: string; liga: NoId[] }> = {
  equipas: {
    nome: "Equipas de desenvolvimento",
    tipo: "equipa",
    descricao: "As 8 equipas da Lume, incluindo a equipa de Pagamentos. São os utilizadores da plataforma.",
    liga: ["golden", "autosservico", "plataforma"],
  },
  plataforma: {
    nome: "Equipa de plataforma",
    tipo: "equipa",
    descricao: "A tua equipa: 4 pessoas que constroem e mantêm a plataforma interna.",
    liga: ["equipas"],
  },
  golden: {
    nome: "Golden path",
    tipo: "capacidade",
    descricao: "O caminho para criar um serviço novo: repositório, pipeline e ambientes.",
    liga: ["repositorio", "verificacoes"],
  },
  verificacoes: {
    nome: "Boas práticas",
    tipo: "capacidade",
    descricao: "Segurança, documentação e monitorização dos serviços.",
    liga: ["pipeline"],
  },
  pipeline: {
    nome: "Pipeline partilhado",
    tipo: "capacidade",
    descricao: "O pipeline de CI/CD feito a partir do template, usado pelas equipas para fazer deploy.",
    liga: ["cloud"],
  },
  autosservico: {
    nome: "Autosserviço",
    tipo: "capacidade",
    descricao: "O que as equipas conseguem fazer sozinhas na plataforma.",
    liga: [],
  },
  cofre: {
    nome: "Cofre de segredos",
    tipo: "capacidade",
    descricao: "Onde ficam passwords e chaves, fora do código.",
    liga: ["cloud"],
  },
  repositorio: {
    nome: "Repositórios",
    tipo: "destino",
    descricao: "O código das equipas, incluindo o repositório da equipa de Pagamentos.",
    liga: [],
  },
  cloud: {
    nome: "Cloud",
    tipo: "destino",
    descricao: "A cloud onde os serviços correm.",
    liga: ["producao"],
  },
  producao: {
    nome: "Produção",
    tipo: "destino",
    descricao: "O ambiente de produção, onde corre o serviço de Pagamentos.",
    liga: [],
  },
};

/** As 8 equipas do cenário. Só a de Pagamentos tem nome; as outras ficam neutras. */
export const equipas = Array.from({ length: 8 }, (_, k) =>
  k === 7 ? { curto: "Pagamentos", completo: "Equipa de Pagamentos" } : { curto: `Equipa ${k + 1}`, completo: `Equipa de desenvolvimento ${k + 1}` },
);

/** Zona do mapa de cada passo: os componentes em foco e onde fica a marca do passo. */
export const zonas: Record<string, { nos: NoId[]; marca: NoId }> = {
  "nova-aplicacao": { nos: ["equipas", "golden"], marca: "golden" },
  "pipeline-partilhado": { nos: ["equipas", "pipeline", "cloud"], marca: "pipeline" },
  autosservico: { nos: ["equipas", "autosservico"], marca: "autosservico" },
  "chave-exposta": { nos: ["repositorio", "cloud", "cofre"], marca: "repositorio" },
  "boas-praticas": { nos: ["golden", "verificacoes"], marca: "verificacoes" },
  "deploy-partido": { nos: ["golden", "verificacoes", "pipeline", "cloud", "producao"], marca: "producao" },
  adocao: { nos: ["equipas", "plataforma"], marca: "equipas" },
};

/** Alcance de cada incidente, tirado do contexto do próprio incidente. */
export const alcance: Record<string, string> = {
  "pipeline-partilhado": "5 equipas sem conseguir fazer deploy",
  "chave-exposta": "Repositório de Pagamentos, visível para toda a empresa",
  "deploy-partido": "Pagamentos em produção: os clientes não conseguem pagar",
};

/** Nomes curtos das opções, para caberem no mapa e no diário (resumem o título da opção). */
const curtos: Record<string, string[]> = {
  "nova-aplicacao": ["Por ticket, feito à mão", "Template em autosserviço", "Acesso à cloud e guia"],
  autosservico: [
    "Ambientes de teste",
    "Portal e catálogo",
    "Bases de dados e filas",
    "Cofre de segredos",
    "Orquestrador próprio",
    "Formulário de pedidos",
  ],
  "boas-praticas": ["Checklist e aprovação manual", "Incluídas por defeito", "Guia opcional"],
  adocao: ["Tornar obrigatória", "Ouvir as equipas", "Mais funcionalidades"],
};

export const curto = (decisaoId: string, opcao: number) => curtos[decisaoId]?.[opcao] ?? "";

// ---------- Pedidos (tickets) ----------

/**
 * Pedidos que chegam à plataforma, um ou dois por passo, tirados do texto do cenário.
 * São uma representação narrativa: não contam para nada.
 */
export type Ticket = { id: string; origem: string; pedido: string; passo: number };
export const tickets: Ticket[] = [
  { id: "PED-01", origem: "Pagamentos", pedido: "Criar novo serviço", passo: 0 },
  { id: "CAN-02", origem: "Canal da plataforma", pedido: "Pipeline partilhado parado", passo: 1 },
  { id: "INQ-03", origem: "Inquérito · 6 de 8 equipas", pedido: "Ambientes de teste sem esperar", passo: 2 },
  { id: "INQ-04", origem: "Inquérito · 5 de 8 equipas", pedido: "Saber o dono e a documentação de cada serviço", passo: 2 },
  { id: "SEG-05", origem: "Análise de segredos", pedido: "Chave da cloud no repositório de Pagamentos", passo: 3 },
  { id: "AUD-06", origem: "Direção, após auditoria", pedido: "As mesmas práticas em todos os serviços", passo: 4 },
  { id: "PAG-07", origem: "Pagamentos", pedido: "Erros em produção depois de um deploy", passo: 5 },
  { id: "DIR-08", origem: "Direção", pedido: "Fazer o investimento na plataforma compensar", passo: 6 },
];

// ---------- Consequências ----------

// Percursos no mapa, sobre ligações que já existem (coordenadas do SVG em Mapa.tsx).
const PAG: Pt = [138, 328];
const rotas = {
  manual: [PAG, [160, 328], [160, 430], [176, 430]] as Pt[],
  template: [PAG, [160, 328], [160, 76], [496, 76]] as Pt[],
  direto: [PAG, [160, 328], [160, 399], [486, 399], [486, 220], [496, 220]] as Pt[],
  autosservico: [[160, 160], [160, 288], [194, 288]] as Pt[],
  verificacao: [[322, 100], [322, 140]] as Pt[],
  passaVerificacao: [[322, 100], [322, 140], [322, 176]] as Pt[],
  ouvir: [[176, 430], [160, 430], [160, 160]] as Pt[],
  funcionalidades: [[466, 430], [474, 430], [474, 296], [450, 296]] as Pt[],
  ateAoPipeline: [[322, 76], [322, 206], [450, 206]] as Pt[],
  doPipelineACloud: [[450, 206], [496, 206]] as Pt[],
  ateProducao: [[322, 76], [322, 206], [594, 206], [594, 270]] as Pt[],
  rollback: [[594, 270], [594, 206], [450, 206]] as Pt[],
};

export type Consequencia = { texto: string; tom: Tom; destino: NoId; percurso: Pt[] | null; tracejado?: boolean };

/** O que o passo jogado fez, dito com o texto da própria opção ou ação. */
export function consequencia(p: Passo, escolhas: number[][], respostas: RespostaIncidente[]): Consequencia | null {
  const d = desfechoDoPasso(p, escolhas, respostas);
  if (!d) return null;
  const tom = desfechos[d].tom;
  if (p.tipo === "decisao") {
    const dec = decisoes[p.i];
    const e = escolhas[p.i];
    const c = (texto: string, destino: NoId, percurso: Pt[] | null, tracejado = false): Consequencia => ({ texto, tom, destino, percurso, tracejado });
    if (dec.id === "nova-aplicacao")
      return [
        c("Feito à mão pela equipa de plataforma", "plataforma", rotas.manual),
        c("Criado pelo template", "repositorio", rotas.template),
        c("Cada equipa à sua maneira", "cloud", rotas.direto, true),
      ][e[0]];
    if (dec.id === "autosservico") return c(`${e.length} capacidades acrescentadas`, "autosservico", rotas.autosservico);
    if (dec.id === "boas-praticas")
      return [
        c("Checklist e espera por aprovação", "verificacoes", rotas.verificacao),
        c("Incluídas por defeito", "verificacoes", rotas.passaVerificacao),
        c("Cada equipa decide o que aplica", "verificacoes", rotas.passaVerificacao, true),
      ][e[0]];
    if (dec.id === "adocao")
      return [
        c("Obrigatória a partir do próximo mês", "equipas", null),
        c("A ouvir as cinco equipas", "equipas", rotas.ouvir),
        c("Mais opções e integrações", "autosservico", rotas.funcionalidades),
      ][e[0]];
    return null;
  }
  const inc = incidentes[p.i];
  const ok = d === "resolvido";
  const semTempo = respostas[p.i] === "tempo";
  if (inc.id === "pipeline-partilhado")
    return ok
      ? { texto: "Alteração revertida", tom, destino: "pipeline", percurso: rotas.doPipelineACloud }
      : { texto: semTempo ? "Sem resposta: deploy bloqueado" : "Deploy continua bloqueado", tom, destino: "pipeline", percurso: null };
  if (inc.id === "chave-exposta")
    return ok
      ? { texto: "Chave revogada e substituída", tom, destino: "repositorio", percurso: null }
      : { texto: semTempo ? "Sem resposta: chave por revogar" : "Chave por revogar", tom, destino: "repositorio", percurso: null };
  if (inc.id === "deploy-partido")
    return ok
      ? { texto: "Rollback: versão anterior reposta", tom, destino: "producao", percurso: rotas.rollback }
      : { texto: semTempo ? "Sem resposta: Pagamentos com erros" : "Pagamentos continua com erros", tom, destino: "producao", percurso: null };
  return null;
}

/** Estado textual de um pedido: novo (ou em curso) até o passo ser jogado; depois, a consequência. */
export function estadoTicket(t: Ticket, escolhas: number[][], respostas: RespostaIncidente[]): { texto: string; tom: Tom | "novo" } {
  const c = consequencia(passos[t.passo], escolhas, respostas);
  if (c) return { texto: c.texto, tom: c.tom };
  return { texto: passos[t.passo].tipo === "incidente" ? "Em curso" : "Novo", tom: "novo" };
}

// ---------- Estado do mapa ----------

export type Chave = "exposta" | "revogada" | "ativa";

export type Marcador = { chave: string; pontos: Pt[]; tom: "info" | Tom; tracejado: boolean };

export type Mapa = {
  sub: Record<NoId, string[]>;
  estado: Record<NoId, EstadoNo>;
  /** Capacidades escolhidas na decisão de autosserviço (null antes da escolha). */
  prateleira: { nome: string; arriscada: boolean }[] | null;
  cofre: boolean;
  /** Ligação repositório → chave → cloud, só no incidente da chave. */
  chave: Chave | null;
  novaChave: boolean;
  bloqueio: boolean;
  /** Etiqueta no grupo das equipas (bloqueio, adoção). */
  notaEquipas: { texto: string; tom: EstadoNo } | null;
  /** Percurso de entrega destacado (incidente do deploy). */
  percurso: boolean;
  /** Pequeno marcador que segue o percurso do pedido no passo em foco. */
  marcador: Marcador | null;
  marcas: { n: number; no: NoId; desfecho: Desfecho }[];
  foco: Set<NoId> | null;
};

/**
 * Estado do mapa depois dos primeiros `ate` passos. `atual` é o passo em foco (o que está a
 * ser jogado, ou o que se está a consultar no fim): só esse mostra o percurso e a consequência.
 */
export function estadoMapa(escolhas: number[][], respostas: RespostaIncidente[], ate: number, atual: Passo | null): Mapa {
  const indice = (p: Passo) => passos.findIndex((q) => q.tipo === p.tipo && q.i === p.i);
  const escolhaDe = (id: string) => {
    const i = decisoes.findIndex((d) => d.id === id);
    return indice({ tipo: "decisao", i }) < ate ? escolhas[i] : undefined;
  };
  const respostaDe = (id: string) => {
    const i = incidentes.findIndex((x) => x.id === id);
    return indice({ tipo: "incidente", i }) < ate ? respostas[i] : undefined;
  };

  const sub: Record<NoId, string[]> = {
    equipas: [],
    plataforma: ["4 pessoas"],
    golden: ["Criação de serviços: por decidir"],
    verificacoes: ["Por decidir"],
    pipeline: ["CI/CD a partir do template"],
    autosservico: [],
    cofre: ["Segredos fora do código"],
    repositorio: ["Código das equipas"],
    cloud: ["Onde os serviços correm"],
    producao: ["Serviço de Pagamentos"],
  };
  const estado = Object.fromEntries(Object.keys(sub).map((k) => [k, "neutro"])) as Record<NoId, EstadoNo>;

  const d1 = escolhaDe("nova-aplicacao");
  if (d1) sub.golden = [`Criação: ${curto("nova-aplicacao", d1[0])}`];
  const d2 = escolhaDe("autosservico");
  const dAuto = decisoes.find((d) => d.id === "autosservico")!;
  const prateleira = d2 ? d2.map((i) => ({ nome: curto("autosservico", i), arriscada: dAuto.opcoes[i].veredito === "arriscada" })) : null;
  const d3 = escolhaDe("boas-praticas");
  if (d3) sub.verificacoes = [curto("boas-praticas", d3[0])];
  const d4 = escolhaDe("adocao");

  const incChave = incidentes.find((x) => x.id === "chave-exposta")!;
  const rChave = respostaDe("chave-exposta");
  const chaveResolvida = rChave !== undefined && incidenteResolvido(incChave, rChave);
  // O cofre existe se foi escolhido no autosserviço, ou se a resposta à chave o criou.
  const cofre = !!d2?.includes(3) || chaveResolvida;
  if (chaveResolvida) sub.cofre = ["Guarda a nova chave"];

  const atualId = atual ? idDoPasso(atual) : null;
  const jogado = atual ? indice(atual) < ate : false;
  let chave: Chave | null = null;
  let bloqueio = false;
  let percurso = false;
  let marcador: Marcador | null = null;
  let notaEquipas: Mapa["notaEquipas"] = d4 ? { texto: `Adoção: ${curto("adocao", d4[0])}`, tom: "neutro" } : null;
  if (atualId === "adocao" && !jogado) notaEquipas = { texto: "3 de 8 usam a plataforma", tom: "neutro" };

  const foco = atualId ? new Set(zonas[atualId].nos) : null;

  if (atual?.tipo === "incidente") {
    const inc = incidentes[atual.i];
    const r = respostaDe(inc.id);
    const ok = r !== undefined && incidenteResolvido(inc, r);
    const aberto = r === undefined;
    if (inc.id === "pipeline-partilhado") {
      bloqueio = !ok;
      estado.pipeline = ok ? "ok" : "falha";
      sub.pipeline = aberto ? ["Parado", "5 equipas sem deploy"] : ok ? ["Alteração revertida", "deploys repostos"] : ["Não resolvido", "5 equipas sem deploy"];
      if (!ok) notaEquipas = { texto: "■ Bloqueado · 5 equipas", tom: "falha" };
      // O pedido pára junto do pipeline; só segue para a cloud se a alteração for revertida.
      marcador = ok
        ? { chave: "pipeline-segue", pontos: rotas.doPipelineACloud, tom: "ok", tracejado: false }
        : { chave: "pipeline-chega", pontos: rotas.ateAoPipeline, tom: "falha", tracejado: false };
    } else if (inc.id === "chave-exposta") {
      chave = aberto ? "exposta" : ok ? "revogada" : "ativa";
      estado.repositorio = ok ? "ok" : "falha";
      sub.repositorio = aberto ? ["Chave publicada", "visível a toda a empresa"] : ok ? ["Chave revogada"] : ["Chave por revogar"];
      if (ok) estado.cofre = "ok";
    } else if (inc.id === "deploy-partido") {
      percurso = true;
      estado.producao = ok ? "ok" : "falha";
      sub.producao = aberto
        ? ["Pagamentos com erros", "clientes não conseguem pagar"]
        : ok
          ? ["Rollback feito", "versão anterior reposta"]
          : ["Pagamentos com erros", "não resolvido"];
      // A entrega chega a Pagamentos; com rollback, o marcador volta pelo mesmo percurso.
      marcador = ok
        ? { chave: "deploy-volta", pontos: rotas.rollback, tom: "ok", tracejado: false }
        : { chave: "deploy-chega", pontos: rotas.ateProducao, tom: "falha", tracejado: false };
    }
  } else if (atual?.tipo === "decisao" && jogado) {
    // Decisão confirmada: o pedido segue o percurso da opção e o componente afetado mostra a consequência.
    const c = consequencia(atual, escolhas, respostas)!;
    foco?.add(c.destino);
    estado[c.destino] = c.tom;
    if (c.destino === "equipas") notaEquipas = { texto: c.texto, tom: c.tom };
    else sub[c.destino] = [c.texto];
    if (c.percurso) marcador = { chave: `${atualId}-${escolhas[atual.i].join("-")}`, pontos: c.percurso, tom: "info", tracejado: !!c.tracejado };
  }

  const marcas = passos.slice(0, ate).flatMap((p, n) => {
    const d = desfechoDoPasso(p, escolhas, respostas);
    return d ? [{ n: n + 1, no: zonas[idDoPasso(p)].marca, desfecho: d }] : [];
  });

  return {
    sub,
    estado,
    prateleira,
    cofre,
    chave,
    // A resposta certa criou uma chave nova no cofre (a ligação cofre → cloud fica no mapa).
    novaChave: chaveResolvida,
    bloqueio,
    notaEquipas,
    percurso,
    marcador,
    marcas,
    foco,
  };
}
