import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { exitFade, exitLeft, useMotion } from "../simulacao/motion";
import {
  aprendizagens,
  calcularIndicadores,
  calcularVidas,
  cenario,
  decisoes,
  incidenteResolvido,
  incidentes,
  indicadores,
  perfilFinal,
  TEMPO_INCIDENTE,
  VALOR_INICIAL,
  VIDAS,
  vereditoDaEscolha,
  type IndicadorId,
  type RespostaIncidente,
} from "./conteudo";
import {
  alcance,
  consequencia,
  custouConfianca,
  desfechoDoPasso,
  desfechos,
  estadoMapa,
  estadoTicket,
  idDoPasso,
  indicadoresAte,
  nos,
  passos,
  passosJogados,
  tickets,
  zonas,
  type Passo,
} from "./estadoSala";
import { MapaCompacto, MapaLegenda, MapaSvg, MapaTexto, type Inspecao } from "./Mapa";
import "./sala.css";
import {Link} from "@tanstack/react-router";

// "Sala da Plataforma": o visitante faz de equipa de plataforma durante um turno.
// O jogo alterna decisões (sem pressa) e incidentes (20 s para responder). A confiança das
// equipas (3 marcas) perde-se em decisões arriscadas e em incidentes mal resolvidos.
// As regras e os valores estão em conteudo.ts; mapa.ts só deriva a apresentação a partir delas.

type Fase = "inicio" | "jogo" | "resumo";

const letras = ["A", "B", "C", "D", "E", "F"];
const dois = (n: number) => String(n).padStart(2, "0");
const comSinal = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n)}`;
const segundos = (ms: number) => Math.ceil(Math.max(0, ms) / 1000);
const curtoInd = (nome: string) => nome.split(" ")[0];
const restam = (n: number) => (n === 0 ? "Não resta nenhuma." : n === 1 ? "Resta 1." : `Restam ${n}.`);
const definirEm = <T,>(lista: T[], i: number, valor: T) => {
  const copia = [...lista];
  copia[i] = valor;
  return copia;
};

/** Relógio que só avança (a cada 250 ms) enquanto `ativo` for verdadeiro. */
function useAgora(ativo: boolean) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (!ativo) return;
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [ativo]);
  return agora;
}

/** Ecrã largo (desktop): mapa completo ao lado do dossier. */
function useLargo() {
  const consulta = "(min-width: 1024px)";
  const [largo, setLargo] = useState(() => typeof window !== "undefined" && window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const mudar = () => setLargo(mq.matches);
    mudar();
    mq.addEventListener("change", mudar);
    return () => mq.removeEventListener("change", mudar);
  }, []);
  return largo;
}

// ---------- Peças pequenas ----------

function Selo({ tom, children }: { tom: string; children: ReactNode }) {
  return (
    <span className="sala-selo" data-tom={tom}>
      {children}
    </span>
  );
}

function Confianca({ vidas, perdas }: { vidas: number; perdas: number }) {
  return (
    <div className="sala-confianca">
      <span>Confiança das equipas</span>
      <span className="sala-marcas" role="img" aria-label={`${vidas} de ${VIDAS} marcas de confiança`}>
        {Array.from({ length: VIDAS }, (_, i) => {
          const perdida = i >= vidas;
          return (
            <span key={i} className="sala-vida" data-perdida={perdida} aria-hidden>
              {perdida && i === vidas && perdas > 0 && <span key={perdas} className="sala-vida-perdida" />}
              {perdida && <span className="sala-vida-risco" data-agora={i === vidas && perdas > 0} />}
            </span>
          );
        })}
      </span>
      <span className="sala-mono" aria-hidden>
        {vidas}/{VIDAS}
      </span>
    </div>
  );
}

function Indicadores({ valores, depois }: { valores: Record<IndicadorId, number>; depois: boolean }) {
  return (
    <div className="sala-indic" data-depois={depois}>
      <h2 className="sala-eyebrow">Indicadores da plataforma</h2>
      <dl className="mt-2">
        {indicadores.map((ind) => (
          <div key={ind.id} className="sala-ind">
            <dt>{ind.nome}</dt>
            <dd>
              <span key={valores[ind.id]} className={depois ? "sala-valor" : undefined}>
                {valores[ind.id]}
              </span>
              <small> / 100</small>
            </dd>
            <span aria-hidden className="sala-barra">
              <span style={{ transform: `scaleX(${valores[ind.id] / 100})` }} />
            </span>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Contagem do incidente: número e barra (scaleX). Não é anunciada a cada segundo. */
function Contagem({ falta }: { falta: number }) {
  const urgente = falta <= 5_000;
  return (
    <div className="sala-tempo-box">
      <span role="timer" aria-label="Tempo para responder" className="sala-tempo" data-urgente={urgente}>
        {segundos(falta)} s
      </span>
      <span aria-hidden className="sala-barra" data-tempo data-urgente={urgente}>
        <span style={{ transform: `scaleX(${Math.max(0, falta) / TEMPO_INCIDENTE})` }} />
      </span>
      {urgente && <span className="sala-tempo-nota">últimos segundos</span>}
    </div>
  );
}

/** Só os indicadores que mudaram neste passo. */
function Mudou({ antes, depois }: { antes: Record<IndicadorId, number>; depois: Record<IndicadorId, number> }) {
  const mud = indicadores.filter((ind) => depois[ind.id] !== antes[ind.id]);
  if (!mud.length) return null;
  return (
    <div className="mt-5">
      <h4 className="sala-eyebrow">O que mudou</h4>
      <ul className="sala-mudou">
        {mud.map((ind) => (
          <li key={ind.id}>
            <span>{ind.nome}</span>
            <span className="sala-mono">
              {antes[ind.id]} → <strong>{depois[ind.id]}</strong> ({comSinal(depois[ind.id] - antes[ind.id])})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AvisoConfianca({ vidas }: { vidas: number }) {
  return (
    <p className="sala-aviso">
      <span aria-hidden className="text-[var(--s-red)]">
        ✕
      </span>
      <span>
        Perdeste uma marca de confiança: as equipas confiam menos na plataforma.{" "}
        <strong>{vidas === 0 ? "Ficaste sem marcas de confiança." : restam(vidas)}</strong>
      </span>
    </p>
  );
}

function Lista({ titulo, simbolo, itens }: { titulo: string; simbolo: string; itens: string[] }) {
  if (!itens.length) return null;
  return (
    <div>
      <h4 className="sala-eyebrow">{titulo}</h4>
      <ul className="sala-lista">
        {itens.map((t) => (
          <li key={t}>
            <span aria-hidden className="sala-mono text-[var(--s-ink-2)]">
              {simbolo}
            </span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Diário ----------

type Registo = {
  n: number;
  passo: Passo;
  acontecimento: string;
  escolha: string;
  consequencia: string;
  desfecho: NonNullable<ReturnType<typeof desfechoDoPasso>>;
  deltas: { nome: string; valor: number }[];
  explicacao: string[];
  licao: string;
};

function registos(escolhas: number[][], respostas: RespostaIncidente[], jogados: number): Registo[] {
  return passos.slice(0, jogados).map((p, n) => {
    const desfecho = desfechoDoPasso(p, escolhas, respostas)!;
    const a = indicadoresAte(n, escolhas, respostas);
    const b = indicadoresAte(n + 1, escolhas, respostas);
    const deltas = indicadores.map((ind) => ({ nome: curtoInd(ind.nome), valor: b[ind.id] - a[ind.id] })).filter((d) => d.valor !== 0);
    const cons = consequencia(p, escolhas, respostas)?.texto ?? "";
    if (p.tipo === "decisao") {
      const d = decisoes[p.i];
      const e = escolhas[p.i];
      const v = vereditoDaEscolha(d, e);
      return {
        n,
        passo: p,
        acontecimento: `Decisão · ${d.etiqueta}`,
        escolha: e.map((j) => d.opcoes[j].titulo).join("; "),
        consequencia: cons,
        desfecho,
        deltas,
        explicacao: [d.escolher > 1 ? (d.conjunto?.[v] ?? "") : d.opcoes[e[0]].feedback],
        licao: d.licao,
      };
    }
    const inc = incidentes[p.i];
    const r = respostas[p.i];
    const certa = inc.acoes.find((x) => x.certa)!;
    const ok = incidenteResolvido(inc, r);
    return {
      n,
      passo: p,
      acontecimento: `Incidente · ${inc.titulo}`,
      escolha: r === "tempo" ? "Sem resposta: o tempo acabou" : inc.acoes[r].titulo,
      consequencia: cons,
      desfecho,
      deltas,
      explicacao: [
        r === "tempo" ? "Ninguém respondeu a tempo e as equipas ficaram paradas." : inc.acoes[r].feedback,
        ...(ok ? [] : [`O certo seria: ${certa.titulo}.`]),
      ],
      licao: inc.licao,
    };
  });
}

function Diario({
  lista,
  novo,
  largo,
  fim,
  consulta,
  consultar,
}: {
  lista: Registo[];
  novo: number | null;
  largo: boolean;
  fim: boolean;
  consulta: number | null;
  consultar: (n: number | null) => void;
}) {
  const corpo = (
    <>
      {lista.length === 0 ? (
        <p className="sala-vazio-txt">O diário começa com o primeiro passo do turno.</p>
      ) : (
        <ol className="sala-registos">
          {lista.map((r) => {
            const df = desfechos[r.desfecho];
            const acabado = r.n + 1 === novo;
            const cab = (
              <>
                <span className="sala-registo-n">{dois(r.n + 1)}</span>
                <span className="sala-registo-corpo">
                  <span className="sala-registo-topo">
                    <span className="sala-registo-tit">{r.acontecimento}</span>
                    <span className={acabado ? "sala-selo-chega" : undefined}>
                      <Selo tom={df.tom}>
                        <span aria-hidden>{df.simbolo}</span> {df.curto}
                      </Selo>
                    </span>
                  </span>
                  <span className="sala-registo-campo">
                    <span className="sala-registo-rot">Escolha</span>
                    <span>{r.escolha}</span>
                  </span>
                  <span className="sala-registo-campo">
                    <span className="sala-registo-rot">Consequência</span>
                    <span data-tom={df.tom} className="sala-registo-cons">
                      {r.consequencia}
                    </span>
                  </span>
                  {(r.deltas.length > 0 || custouConfianca(r.desfecho)) && (
                    <span className="sala-registo-delta">
                      {[...r.deltas.map((d) => `${d.nome} ${comSinal(d.valor)}`), ...(custouConfianca(r.desfecho) ? ["Confiança −1"] : [])].join(" · ")}
                    </span>
                  )}
                </span>
              </>
            );
            return (
              <li key={r.n} className={`sala-registo ${acabado ? "sala-registo-novo" : ""}`}>
                {fim ? (
                  <button type="button" className="sala-registo-cab" aria-pressed={consulta === r.n} onClick={() => consultar(consulta === r.n ? null : r.n)}>
                    {cab}
                  </button>
                ) : (
                  <div className="sala-registo-cab">{cab}</div>
                )}
                <details className="sala-detalhes">
                  <summary>Porquê</summary>
                  {r.explicacao.map((t) => (
                    <p key={t} className="mt-1">
                      {t}
                    </p>
                  ))}
                  {fim && (
                    <p className="mt-2">
                      <strong className="text-[var(--s-ink)]">Lição:</strong> {r.licao}
                    </p>
                  )}
                </details>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
  const titulo = (
    <>
      Diário do turno <span className="sala-mono text-[var(--s-ink-2)]">· {lista.length} {lista.length === 1 ? "registo" : "registos"}</span>
    </>
  );
  if (largo) {
    return (
      <section className="sala-diario sala-painel" aria-labelledby="sala-diario-tit">
        <h2 id="sala-diario-tit" className="sala-h3">
          {titulo}
        </h2>
        {fim && lista.length > 0 && <p className="sala-vazio-txt">Seleciona um passo para o rever no mapa.</p>}
        {corpo}
      </section>
    );
  }
  return (
    <details className="sala-diario sala-painel" open={fim || undefined} key={fim ? "fim" : "jogo"}>
      <summary>
        <h2 className="sala-h3">{titulo}</h2>
      </summary>
      {fim && lista.length > 0 && <p className="sala-vazio-txt">Seleciona um passo para o rever no mapa.</p>}
      {corpo}
    </details>
  );
}

// ---------- Pedidos das equipas ----------

/**
 * Pilha discreta com até três pedidos: o do passo em foco em cima, os anteriores por baixo,
 * cada um com o estado textual real. O pedido novo desce para a pilha ao chegar.
 */
function Pedidos({
  foco,
  escolhas,
  respostas,
  chegada,
}: {
  /** Índice do passo em foco (null antes do turno). */
  foco: number | null;
  escolhas: number[][];
  respostas: RespostaIncidente[];
  /** Anima a chegada dos pedidos do passo em foco. */
  chegada: boolean;
}) {
  const visiveis = foco === null ? [] : tickets.filter((t) => t.passo <= foco).slice(-3).reverse();
  return (
    <section className="sala-pedidos" aria-labelledby="sala-pedidos-tit">
      <h3 id="sala-pedidos-tit" className="sala-eyebrow">
        Pedidos das equipas
      </h3>
      {visiveis.length === 0 ? (
        <p className="sala-vazio-txt">Os pedidos chegam aqui quando o turno começa.</p>
      ) : (
        <ol className="sala-pilha">
          {visiveis.map((t, k) => {
            const atual = t.passo === foco;
            const est = estadoTicket(t, escolhas, respostas);
            return (
              <li key={t.id} className={`sala-ticket ${atual && chegada ? "sala-ticket-chega" : ""}`} data-atual={atual} style={{ "--i": k } as CSSProperties}>
                <span className="sala-ticket-id">{t.id}</span>
                <span className="sala-ticket-origem">{t.origem}</span>
                <span className="sala-ticket-pedido">{t.pedido}</span>
                <span
                  key={est.texto}
                  className={`sala-ticket-estado ${est.tom !== "novo" && atual && chegada ? "sala-surge-html sala-depois" : ""}`}
                  data-tom={est.tom}
                >
                  <span aria-hidden>{est.tom === "novo" ? "●" : est.tom === "ok" ? "✓" : est.tom === "atencao" ? "◆" : "✕"}</span> {est.texto}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

// ---------- Simulação ----------

export default function SimulacaoPlataforma() {
  const [fase, setFase] = useState<Fase>("inicio");
  const [passo, setPasso] = useState(0);
  // Opções confirmadas em cada decisão (índices). A decisão atual só entra aqui depois de confirmada.
  const [escolhas, setEscolhas] = useState<number[][]>([]);
  // Resposta a cada incidente: índice da ação, ou "tempo".
  const [respostas, setRespostas] = useState<RespostaIncidente[]>([]);
  // Opções marcadas na decisão atual, ainda por confirmar.
  const [selecao, setSelecao] = useState<number[]>([]);
  // Quando apareceu o incidente atual (o tempo conta a partir daqui).
  const [incInicio, setIncInicio] = useState(0);
  // Conta as marcas perdidas, para a animação recomeçar a cada perda.
  const [perdas, setPerdas] = useState(0);
  const [anuncio, setAnuncio] = useState({ id: 0, texto: "" });
  // Só no fim: passo jogado escolhido para rever (consulta histórica, sem replay).
  const [consulta, setConsulta] = useState<number | null>(null);
  const [inspecionado, setInspecionado] = useState<Inspecao | null>(null);

  const motion = useMotion();
  const largo = useLargo();
  const ocupado = useRef(false);
  // Passos já respondidos: a primeira resposta conta e as seguintes são ignoradas,
  // mesmo que o clique e o fim do tempo aconteçam antes de o React voltar a desenhar.
  const respondidos = useRef(new Set<number>());
  const avisoTempo = useRef(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const dossierRef = useRef<HTMLElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const interagiu = useRef(false);

  const atual = passos[passo];
  const decisao = atual.tipo === "decisao" ? decisoes[atual.i] : null;
  const incidente = atual.tipo === "incidente" ? incidentes[atual.i] : null;
  const escolha = decisao ? escolhas[atual.i] : undefined;
  const resposta = incidente ? respostas[atual.i] : undefined;
  const respondido = fase === "jogo" && (decisao ? escolha !== undefined : resposta !== undefined);
  const incidenteAberto = fase === "jogo" && !!incidente && resposta === undefined;

  const vidas = calcularVidas(escolhas, respostas);
  const semVidas = vidas === 0;
  const ultimo = passo === passos.length - 1;
  const valores = calcularIndicadores(escolhas, respostas);
  // Os passos jogados são sempre os primeiros: os indicadores antes do passo atual são os dos `passo` primeiros.
  const antes = indicadoresAte(passo, escolhas, respostas);
  const jogados = passosJogados(escolhas, respostas);

  const agora = useAgora(incidenteAberto);
  const falta = TEMPO_INCIDENTE - (agora - incInicio);

  const anunciar = (texto: string) => setAnuncio((a) => ({ id: a.id + 1, texto }));

  // Quando o passo muda por ação do utilizador, o foco passa para o título do passo novo.
  // Só há scroll se o título não estiver à vista.
  useEffect(() => {
    if (!interagiu.current) return;
    const titulo = tituloRef.current;
    if (!titulo) return;
    titulo.focus({ preventScroll: true });
    const { top, bottom } = titulo.getBoundingClientRect();
    const margem = parseFloat(getComputedStyle(titulo).scrollMarginTop) || 0;
    if (top < margem || bottom > window.innerHeight) titulo.scrollIntoView({ block: "start" });
  }, [fase, passo]);

  // Depois de responder, o foco passa para o resultado (os botões ficam desativados).
  useEffect(() => {
    if (respondido) feedbackRef.current?.focus({ preventScroll: true });
  }, [respondido]);

  // Tempo do incidente: quando acaba sem resposta, conta como incidente mal resolvido.
  // Volta a armar a cada render, para usar sempre o estado atual. É o único temporizador das regras.
  useEffect(() => {
    if (!incidenteAberto || ocupado.current) return;
    const id = setTimeout(() => responderIncidente("tempo"), Math.max(0, TEMPO_INCIDENTE - (Date.now() - incInicio)));
    return () => clearTimeout(id);
  });

  // Um único aviso para leitores de ecrã quando faltam 5 segundos (sem anunciar cada segundo).
  useEffect(() => {
    if (incidenteAberto && falta <= 5_000 && !avisoTempo.current) {
      avisoTempo.current = true;
      anunciar("Faltam 5 segundos.");
    }
  }, [incidenteAberto, falta]);

  function comecar() {
    motion.cancelAll();
    ocupado.current = false;
    interagiu.current = true;
    respondidos.current = new Set();
    avisoTempo.current = false;
    setEscolhas([]);
    setRespostas([]);
    setSelecao([]);
    setPerdas(0);
    setConsulta(null);
    setInspecionado(null);
    setPasso(0);
    setFase("jogo");
    anunciar(`Turno iniciado. Tens ${VIDAS} marcas de confiança.`);
  }

  function alternar(i: number) {
    if (!decisao || respondido) return;
    if (decisao.escolher === 1) return setSelecao([i]);
    if (selecao.includes(i)) return setSelecao(selecao.filter((x) => x !== i));
    if (selecao.length < decisao.escolher) setSelecao([...selecao, i]);
  }

  function confirmarDecisao() {
    if (!decisao || respondido || selecao.length !== decisao.escolher || respondidos.current.has(passo)) return;
    respondidos.current.add(passo);
    const nova = [...selecao].sort((a, b) => a - b);
    const novasEscolhas = definirEm(escolhas, atual.i, nova);
    setEscolhas(novasEscolhas);
    const veredito = vereditoDaEscolha(decisao, nova);
    let texto = `Decisão registada: ${desfechos[veredito].texto}.`;
    if (veredito === "arriscada") {
      setPerdas((n) => n + 1);
      texto += ` Perdeste uma marca de confiança. ${restam(calcularVidas(novasEscolhas, respostas))}`;
    }
    anunciar(texto);
  }

  function responderIncidente(r: RespostaIncidente) {
    if (!incidente || resposta !== undefined || respondidos.current.has(passo)) return;
    respondidos.current.add(passo);
    const novas = definirEm(respostas, atual.i, r);
    setRespostas(novas);
    if (incidenteResolvido(incidente, r)) {
      anunciar("Incidente resolvido.");
      return;
    }
    setPerdas((n) => n + 1);
    anunciar(
      `${r === "tempo" ? "O tempo acabou." : "Essa ação não resolve o incidente."} Perdeste uma marca de confiança. ${restam(calcularVidas(escolhas, novas))}`,
    );
  }

  /** Anima a saída do dossier e só depois muda de passo. Até lá, cliques repetidos são ignorados. */
  function seguinte() {
    if (ocupado.current) return;
    ocupado.current = true;
    motion.run(
      [exitLeft(dossierRef.current)],
      () => {
        ocupado.current = false;
        interagiu.current = true;
        setSelecao([]);
        setInspecionado(null);
        if (semVidas || ultimo) {
          setFase("resumo");
          anunciar(semVidas ? "Fim do turno: as equipas deixaram de confiar na plataforma." : "Turno concluído.");
          return;
        }
        const proximo = passo + 1;
        if (passos[proximo].tipo === "incidente") {
          avisoTempo.current = false;
          setIncInicio(Date.now());
        }
        setPasso(proximo);
      },
      () => {
        ocupado.current = false;
      },
    );
  }

  function recomecar() {
    if (ocupado.current) return;
    ocupado.current = true;
    motion.run([exitFade(dossierRef.current)], comecar, () => {
      ocupado.current = false;
    });
  }

  // ---------- Mapa (derivado) ----------

  const passoEmFoco: Passo | null = fase === "jogo" ? atual : fase === "resumo" && consulta !== null ? passos[consulta] : null;
  const ate = fase === "resumo" && consulta !== null ? consulta + 1 : fase === "inicio" ? 0 : jogados;
  const mapa = estadoMapa(escolhas, respostas, ate, passoEmFoco);
  const zona = passoEmFoco ? idDoPasso(passoEmFoco) : null;
  const novo = fase === "jogo" && respondido ? passo + 1 : null;
  // Só se anima durante o jogo: a consulta do histórico mostra o registo sem replay.
  const animar = interagiu.current && fase === "jogo";

  const mapaProps = { mapa, inspecionado, inspecionar: setInspecionado, animar, novo };

  // ---------- Dossier ----------

  let dossier: ReactNode;
  let passoTxt: string;

  if (fase === "inicio") {
    passoTxt = `Antes do turno · ${passos.length} passos`;
    dossier = (
      <>
        <div className="sala-tipo">
          <span className="sala-eyebrow">Briefing do turno</span>
        </div>
        <h2 ref={tituloRef} tabIndex={-1} className="sala-h2 mt-2">
          Faz de equipa de plataforma.
        </h2>
        <p className="sala-texto mt-4">{cenario.resumo}</p>
        <p className="mt-3 leading-relaxed">{cenario.papel}</p>
        <h3 className="sala-eyebrow mt-6">Como funciona o turno</h3>
        <ul className="sala-lista mt-2">
          <li>
            <span aria-hidden className="sala-mono">
              1
            </span>
            <span>
              <strong>{decisoes.length} decisões</strong>, sem pressa. Cada opção tem vantagens e compromissos, e mexe nos três indicadores.
            </span>
          </li>
          <li>
            <span aria-hidden className="sala-mono">
              2
            </span>
            <span>
              <strong>{incidentes.length} incidentes</strong> entre as decisões. Tens {TEMPO_INCIDENTE / 1000} segundos para escolher o que fazer.
            </span>
          </li>
          <li>
            <span aria-hidden className="sala-mono">
              3
            </span>
            <span>
              <strong>{VIDAS} marcas de confiança das equipas.</strong> Perdes uma numa decisão arriscada ou num incidente mal resolvido. Sem
              confiança, o turno acaba.
            </span>
          </li>
        </ul>
        <details className="sala-detalhes">
          <summary>O que medem os indicadores</summary>
          <dl className="sala-lista mt-2">
            {indicadores.map((ind) => (
              <div key={ind.id}>
                <dt className="font-semibold">{ind.nome}</dt>
                <dd className="sala-texto">{ind.descricao}</dd>
              </div>
            ))}
          </dl>
        </details>
        <div className="sala-acoes">
          <button type="button" onClick={comecar} className="sala-btn">
            Começar o turno <span aria-hidden>→</span>
          </button>
          <Link to="/platform" className="sala-link">
            Rever Platform Engineering
          </Link>
        </div>
      </>
    );
  } else if (fase === "jogo" && decisao) {
    const multipla = decisao.escolher > 1;
    const completa = selecao.length === decisao.escolher;
    const v = respondido && escolha ? vereditoDaEscolha(decisao, escolha) : null;
    const escolhidas = escolha ? escolha.map((i) => decisao.opcoes[i]) : [];
    const outras = escolha ? decisao.opcoes.filter((_, i) => !escolha.includes(i)) : [];
    passoTxt = `Passo ${dois(passo + 1)} / ${dois(passos.length)} · Decisão de plataforma`;

    dossier = (
      <>
        <div className="sala-tipo">
          <Selo tom="info">Decisão de plataforma</Selo>
          <span className="sala-eyebrow">
            {dois(atual.i + 1)} / {dois(decisoes.length)} · {decisao.etiqueta}
          </span>
        </div>
        <h2 ref={tituloRef} tabIndex={-1} className="sala-h2 mt-3">
          {decisao.titulo}
        </h2>
        <div className="sala-texto mt-3 space-y-3">
          {decisao.contexto.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <h3 className="sala-h3 mt-6">{decisao.pergunta}</h3>
        {multipla && !respondido && (
          <p className="sala-mono mt-2 text-sm text-[var(--s-ink-2)]" aria-live="polite">
            {selecao.length} de {decisao.escolher} escolhidas
            {completa && ". Para trocar, tira primeiro uma das escolhidas."}
          </p>
        )}

        <ul className="sala-ops">
          {decisao.opcoes.map((op, i) => {
            const marcada = respondido ? !!escolha?.includes(i) : selecao.includes(i);
            const cheia = multipla && completa && !marcada && !respondido;
            const tom = respondido && marcada ? desfechos[op.veredito].tom : undefined;
            return (
              <li key={op.titulo} className="sala-op-li" style={{ "--i": i } as CSSProperties}>
                <button
                  type="button"
                  onClick={() => alternar(i)}
                  disabled={respondido}
                  aria-disabled={cheia || undefined}
                  {...(multipla ? { role: "checkbox", "aria-checked": marcada } : { "aria-pressed": marcada })}
                  className="sala-op"
                  data-marcada={!respondido && marcada}
                  data-fora={(respondido && !marcada) || cheia}
                  data-tom={tom}
                >
                  <span className="sala-op-id" aria-hidden>
                    {multipla ? (marcada ? "✓" : "") : letras[i]}
                  </span>
                  <span>
                    <span className="sala-op-titulo">{op.titulo}</span>
                    <span className="sala-op-desc">{op.descricao}</span>
                    {tom && (
                      <span className="sala-op-tag" data-tom={tom}>
                        <span aria-hidden>{desfechos[op.veredito].simbolo}</span> A tua escolha · {desfechos[op.veredito].texto}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {!respondido && (
          <div className="sala-acoes mt-5">
            <button type="button" onClick={confirmarDecisao} disabled={!completa} className="sala-btn">
              Confirmar decisão
            </button>
            <span className="text-sm text-[var(--s-ink-2)]">
              {multipla ? `Escolhe ${decisao.escolher} opções.` : "Uma escolha arriscada custa uma marca de confiança."}
            </span>
          </div>
        )}

        {v && (
          <div ref={feedbackRef} tabIndex={-1} className="sala-resultado">
            <Selo tom={desfechos[v].tom}>
              <span aria-hidden>{desfechos[v].simbolo}</span> {desfechos[v].texto}
            </Selo>
            <h3 className="sala-h3 mt-3">{multipla ? "As tuas escolhas" : escolhidas[0].titulo}</h3>
            <p className="mt-2 leading-relaxed">{multipla ? decisao.conjunto?.[v] : escolhidas[0].feedback}</p>
            {v === "arriscada" && <AvisoConfianca vidas={vidas} />}

            {multipla ? (
              <ul className="mt-4 divide-y divide-[var(--s-line-2)] border-t border-[var(--s-line-2)]">
                {escolhidas.map((op) => (
                  <li key={op.titulo} className="py-3">
                    <p className="font-semibold">
                      <span aria-hidden className="sala-mono">
                        {desfechos[op.veredito].simbolo}
                      </span>{" "}
                      {op.titulo}
                    </p>
                    <p className="sala-texto mt-1 text-sm">{op.feedback}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Lista titulo="Vantagens" simbolo="+" itens={escolhidas[0].vantagens ?? []} />
                <Lista titulo="Compromissos" simbolo="−" itens={escolhidas[0].compromissos ?? []} />
              </div>
            )}

            <Mudou antes={antes} depois={valores} />

            <div className="sala-conceito">
              <p className="sala-eyebrow">
                Conceito · <span className="text-[var(--s-ink)]">{decisao.conceito.nome}</span>
              </p>
              <p className="mt-2 leading-relaxed">{decisao.conceito.texto}</p>
              <p className="mt-1 text-sm text-[var(--s-ink-2)]">No mapa: {zonas[decisao.id].nos.map((n) => nos[n].nome).join(", ")}.</p>
              <Link to={decisao.conceito.href.split("#")[0]} hash={decisao.conceito.href.split("#")[1]} className="sala-link">
                Ler na página de Platform Engineering
              </Link>
            </div>

            <details className="sala-detalhes">
              <summary>{multipla ? "Ver as opções que ficaram de fora" : "Ver as outras opções"}</summary>
              <ul className="divide-y divide-[var(--s-line-2)]">
                {outras.map((op) => (
                  <li key={op.titulo} className="py-3">
                    <p className="font-semibold">{op.titulo}</p>
                    <p className="mt-1">
                      <Selo tom={desfechos[op.veredito].tom}>
                        <span aria-hidden>{desfechos[op.veredito].simbolo}</span> {desfechos[op.veredito].texto}
                      </Selo>
                    </p>
                    <p className="sala-texto mt-2 text-sm">{op.feedback}</p>
                  </li>
                ))}
              </ul>
            </details>

            <div className="sala-acoes">
              <button type="button" onClick={seguinte} className="sala-btn">
                {semVidas ? "Ver o postmortem" : ultimo ? "Fechar o turno" : "Passo seguinte"} <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        )}
      </>
    );
  } else if (fase === "jogo" && incidente) {
    const resolvido = resposta !== undefined && incidenteResolvido(incidente, resposta);
    const certa = incidente.acoes.findIndex((a) => a.certa);
    passoTxt = `Passo ${dois(passo + 1)} / ${dois(passos.length)} · Incidente`;

    dossier = (
      <>
        <div className="sala-tipo">
          <Selo tom="falha">
            <span aria-hidden>!</span> Incidente
          </Selo>
          <span className="sala-eyebrow">
            {dois(atual.i + 1)} / {dois(incidentes.length)} · severidade {incidente.severidade}
          </span>
        </div>
        <h2 ref={tituloRef} tabIndex={-1} className="sala-h2 mt-3">
          {incidente.titulo}
        </h2>

        <div className="sala-alerta" data-estado={resolvido ? "ok" : "falha"}>
          <dl>
            <div className="sala-alerta-prob">
              <dt>Problema</dt>
              <dd>{incidente.contexto}</dd>
            </div>
            <div>
              <dt>Alcance</dt>
              <dd>{alcance[incidente.id]}</dd>
            </div>
            <div>
              <dt>Tempo</dt>
              <dd>
                {resposta === undefined ? (
                  <Contagem falta={falta} />
                ) : (
                  <span className="sala-mono">{resposta === "tempo" ? "Esgotado" : "Respondido"}</span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <h3 className="sala-h3 mt-6">O que fazes?</h3>
        <ul className="sala-ops">
          {incidente.acoes.map((a, i) => {
            const escolhida = resposta === i;
            const tom = resposta === undefined ? undefined : a.certa ? "ok" : escolhida ? "falha" : undefined;
            return (
              <li key={a.titulo} className="sala-op-li" style={{ "--i": i } as CSSProperties}>
                <button
                  type="button"
                  onClick={() => responderIncidente(i)}
                  disabled={resposta !== undefined}
                  className="sala-op"
                  data-tom={tom}
                  data-fora={resposta !== undefined && !tom}
                >
                  <span className="sala-op-id" aria-hidden>
                    {letras[i]}
                  </span>
                  <span>
                    <span className="sala-op-titulo">{a.titulo}</span>
                    {tom === "ok" && (
                      <span className="sala-op-tag" data-tom="ok">
                        <span aria-hidden>✓</span> Ação certa{escolhida ? " · a tua resposta" : ""}
                      </span>
                    )}
                    {tom === "falha" && (
                      <span className="sala-op-tag" data-tom="falha">
                        <span aria-hidden>✕</span> A tua resposta
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {resposta === undefined && (
          <p className="mt-3 text-sm text-[var(--s-ink-2)]">Um clique responde. Se o tempo acabar, o incidente fica por resolver e perdes uma marca de confiança.</p>
        )}

        {resposta !== undefined && (
          <div ref={feedbackRef} tabIndex={-1} className="sala-resultado">
            <Selo tom={resolvido ? "ok" : "falha"}>
              <span aria-hidden>{resolvido ? "✓" : "✕"}</span> {resolvido ? "Incidente resolvido" : resposta === "tempo" ? "O tempo acabou" : "Ação errada"}
            </Selo>
            <p className="mt-3 leading-relaxed">
              {resposta === "tempo" ? "Ninguém respondeu a tempo e as equipas ficaram paradas." : incidente.acoes[resposta].feedback}
            </p>
            {!resolvido && (
              <p className="sala-texto mt-3">
                O certo seria: <span className="sala-forte">{incidente.acoes[certa].titulo}</span>. {incidente.acoes[certa].feedback}
              </p>
            )}
            {!resolvido && <AvisoConfianca vidas={vidas} />}
            <Mudou antes={antes} depois={valores} />
            <div className="sala-acoes">
              <button type="button" onClick={seguinte} className="sala-btn">
                {semVidas ? "Ver o postmortem" : "Passo seguinte"} <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        )}
      </>
    );
  } else {
    const perfil = perfilFinal(escolhas, semVidas);
    const inicial: Record<IndicadorId, number> = { devex: VALOR_INICIAL, consistencia: VALOR_INICIAL, capacidade: VALOR_INICIAL };
    const lista = registos(escolhas, respostas, jogados);
    const contribuiram = lista.filter((r) => custouConfianca(r.desfecho));
    passoTxt = `Turno terminado · ${jogados} de ${passos.length} passos jogados`;

    dossier = (
      <>
        <div className="sala-tipo">
          <span className="sala-eyebrow">{semVidas ? "Passagem de turno · postmortem" : "Passagem de turno"}</span>
        </div>
        <h2 ref={tituloRef} tabIndex={-1} className="sala-h2 mt-2">
          {semVidas ? "A plataforma perdeu as equipas." : "Turno concluído."}
        </h2>
        {!semVidas && (
          <p className="mt-4">
            <span className="sala-carimbo">
              <span aria-hidden>✓</span> {jogados} de {passos.length} passos registados
            </span>
          </p>
        )}

        <div className="sala-perfil">
          <p className="sala-eyebrow">A tua plataforma</p>
          <h3 className="sala-h3 mt-1">{perfil.titulo}</h3>
          <p className="sala-texto mt-2">{perfil.texto}</p>
        </div>

        {semVidas && (
          <div className="mt-6">
            <h3 className="sala-h3">O que contribuiu</h3>
            <p className="sala-texto mt-1 text-sm">
              Este postmortem cobre só os {jogados} passos jogados. Serve para perceber o que gastou a confiança, sem procurar culpados.
            </p>
            <ol className="mt-3 divide-y divide-[var(--s-line-2)] border-y border-[var(--s-line-2)]">
              {contribuiram.map((r) => (
                <li key={r.n} className="py-3">
                  <p className="font-semibold">
                    <span className="sala-mono text-[var(--s-ink-2)]">{dois(r.n + 1)}</span> {r.acontecimento}
                  </p>
                  <p className="sala-texto mt-1 text-sm">
                    {r.passo.tipo === "decisao" ? "Escolha" : "Resposta"}: {r.escolha}. Consequência: {r.consequencia}.
                  </p>
                  {r.explicacao.map((t) => (
                    <p key={t} className="sala-texto mt-1 text-sm">
                      {t}
                    </p>
                  ))}
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-6 grid gap-6">
          <div>
            <h3 className="sala-eyebrow">Indicadores finais</h3>
            <ul className="sala-final-ind">
              {indicadores.map((ind) => (
                <li key={ind.id}>
                  <span>{ind.nome}</span>
                  <span className="sala-mono">
                    {inicial[ind.id]} → <strong>{valores[ind.id]}</strong>
                    {valores[ind.id] !== inicial[ind.id] && ` (${comSinal(valores[ind.id] - inicial[ind.id])})`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="sala-eyebrow">Confiança restante</h3>
            <div className="mt-2">
              <Confianca vidas={vidas} perdas={0} />
            </div>
            <p className="sala-texto mt-3 text-sm">
              Os indicadores começaram em {VALOR_INICIAL}. São ilustrativos: servem para comparar decisões, e não medem uma plataforma real.
            </p>
          </div>
        </div>

        <h3 className="sala-h3 mt-8">Lições das tuas escolhas</h3>
        <ol className="sala-lista mt-2">
          {lista.map((r) => (
            <li key={r.n}>
              <span aria-hidden className="sala-mono text-[var(--s-ink-2)]">
                {r.n + 1}
              </span>
              <span>{r.licao}</span>
            </li>
          ))}
        </ol>

        <details className="sala-detalhes">
          <summary>O que fica desta simulação</summary>
          <ol className="sala-lista mt-2">
            {aprendizagens.map((a, i) => (
              <li key={a}>
                <span aria-hidden className="sala-mono text-[var(--s-ink-2)]">
                  {i + 1}
                </span>
                <span>{a}</span>
              </li>
            ))}
          </ol>
        </details>

        <div className="sala-acoes">
          <button type="button" onClick={recomecar} className="sala-btn">
            {semVidas ? "Tentar outra vez" : "Recomeçar o turno"} <span aria-hidden>↻</span>
          </button>
          <Link to="/quiz" className="sala-link">
            Fazer o quiz
          </Link>
          <a href="/platform" className="sala-link">
            Rever Platform Engineering
          </a>
        </div>
      </>
    );
  }

  const lista = fase === "inicio" ? [] : registos(escolhas, respostas, jogados);
  const nomeZona = zona ? zonas[zona].nos.filter((n) => n !== "cofre" || mapa.cofre).map((n) => nos[n].nome).join(" · ") : null;

  return (
    <section id="decisoes" className="sala" aria-labelledby="decisoes-titulo">
      <div className="sala-wrap">
        <div className="sala-layout">
          <header className="sala-topo">
            <p className="sala-eyebrow">Simulação · Platform Engineering</p>
            <h1 id="decisoes-titulo" className="sala-h1 mt-1">
              Sala da Plataforma
            </h1>
            <div className="sala-topo-linha">
              <p className="sala-passo-txt">{passoTxt}</p>
              <Confianca vidas={fase === "inicio" ? VIDAS : vidas} perdas={perdas} />
            </div>
          </header>

          <Indicadores valores={fase === "inicio" ? calcularIndicadores([]) : valores} depois={animar && respondido} />

          <article
            ref={dossierRef}
            key={`${fase}-${passo}`}
            className={`sala-dossier sala-painel ${interagiu.current ? "sala-passo" : ""}`}
            aria-label="Dossier do passo"
          >
            {dossier}
          </article>

          <section className="sala-mapa sala-painel" aria-labelledby="sala-mapa-tit">
            <div className="sala-mapa-cab">
              <h2 id="sala-mapa-tit" className="sala-eyebrow">
                Mapa da plataforma
              </h2>
              {nomeZona && <span className="text-sm text-[var(--s-ink-2)]">Em foco: {nomeZona}</span>}
            </div>
            {fase === "resumo" && consulta !== null && (
              <p className="sala-consulta">
                <span>
                  A rever o passo {dois(consulta + 1)} a partir do registo guardado.
                </span>
                <button type="button" className="sala-link" onClick={() => setConsulta(null)}>
                  Voltar ao estado final
                </button>
              </p>
            )}
            <Pedidos
              foco={fase === "jogo" ? passo : fase === "resumo" ? (consulta ?? jogados - 1) : null}
              escolhas={escolhas}
              respostas={respostas}
              chegada={animar}
            />
            {largo ? (
              <>
                <MapaSvg {...mapaProps} />
                <MapaLegenda mapa={mapa} inspecionado={inspecionado} />
              </>
            ) : (
              <>
                {zona && <MapaCompacto mapa={mapa} zona={zona} />}
                <details className="sala-detalhes">
                  <summary>Ver o mapa completo</summary>
                  {/* No telemóvel o mapa completo desliza dentro do próprio painel, para o texto não ficar minúsculo. */}
                  <div className="sala-mapa-rolo" tabIndex={0} role="region" aria-label="Mapa completo (desliza na horizontal)">
                    <MapaSvg {...mapaProps} />
                  </div>
                  <MapaLegenda mapa={mapa} inspecionado={inspecionado} />
                </details>
              </>
            )}
            <MapaTexto mapa={mapa} />
          </section>

          <Diario lista={lista} novo={novo} largo={largo} fim={fase === "resumo"} consulta={consulta} consultar={setConsulta} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        <span key={anuncio.id}>{anuncio.texto}</span>
      </p>
    </section>
  );
}
