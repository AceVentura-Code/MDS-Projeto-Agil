import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ms, prefersReducedMotion, read } from "../simulacao/motion";
import { desfechos, equipas, nos, zonas, type EstadoNo, type Mapa, type Marcador, type NoId } from "./estadoSala";

// Mapa da plataforma (SVG original). As posições são fixas: um passo destaca a sua zona, mas
// nunca reorganiza o mapa. Tudo o que aparece vem de estadoMapa(); o marcador só segue
// ligações que já existem.

const L = 700;
const A = 470;

type Caixa = { x: number; y: number; w: number; h: number };
const caixas: Record<NoId, Caixa> = {
  equipas: { x: 10, y: 32, w: 146, h: 362 },
  plataforma: { x: 176, y: 404, w: 290, h: 52 },
  golden: { x: 194, y: 52, w: 256, h: 48 },
  verificacoes: { x: 194, y: 118, w: 256, h: 44 },
  pipeline: { x: 194, y: 176, w: 256, h: 60 },
  autosservico: { x: 194, y: 256, w: 256, h: 80 },
  cofre: { x: 194, y: 344, w: 256, h: 44 },
  repositorio: { x: 496, y: 44, w: 196, h: 58 },
  cloud: { x: 496, y: 176, w: 196, h: 58 },
  producao: { x: 496, y: 270, w: 196, h: 64 },
};

/** Ligações: [de, para, caminho]. */
const arestas: [NoId, NoId, string][] = [
  ["equipas", "golden", "M160 76 H194"],
  ["equipas", "autosservico", "M160 288 H194"],
  ["equipas", "plataforma", "M160 328 V430 H176"],
  ["golden", "repositorio", "M450 76 H496"],
  ["golden", "verificacoes", "M322 100 V118"],
  ["verificacoes", "pipeline", "M322 162 V176"],
  ["pipeline", "cloud", "M450 206 H496"],
  ["cloud", "producao", "M594 234 V270"],
];

const yEquipa = (k: number) => 42 + k * 39;

const estadoTexto = { neutro: "", falha: "com problema", ok: "resolvido", atencao: "com custos" } as const;
const prefixo = { neutro: "", falha: "✕ ", ok: "✓ ", atencao: "◆ " } as const;

export type Inspecao = NoId | `equipa-${number}`;

type Props = {
  mapa: Mapa;
  inspecionado: Inspecao | null;
  inspecionar: (id: Inspecao) => void;
  /** Anima o que muda (não no primeiro carregamento nem na consulta do histórico). */
  animar: boolean;
  /** Número do passo cuja marca acabou de aparecer (só essa anima). */
  novo: number | null;
};

const subDe = (mapa: Mapa, id: NoId) =>
  id === "autosservico"
    ? [mapa.prateleira ? mapa.prateleira.map((p) => p.nome).join(", ") : "por escolher", ...mapa.sub.autosservico].join(" · ")
    : id === "equipas"
      ? (mapa.notaEquipas?.texto ?? "8 equipas, incluindo Pagamentos")
      : mapa.sub[id].join(", ");

function rotulo(mapa: Mapa, id: NoId) {
  const estado = estadoTexto[mapa.estado[id]];
  return `${nos[id].nome}${estado ? ` (${estado})` : ""}: ${subDe(mapa, id)}`;
}

const teclaAtiva = (e: KeyboardEvent, fazer: () => void) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fazer();
  }
};

/** Glifo do tipo: quadrado = equipa, quadrado arredondado = capacidade, círculo = serviço ou ambiente. */
function Glifo({ tipo, x, y }: { tipo: "equipa" | "capacidade" | "destino"; x: number; y: number }) {
  if (tipo === "destino") return <circle className="sala-no-glifo" cx={x + 4.5} cy={y + 4.5} r={4.5} />;
  return <rect className="sala-no-glifo" x={x} y={y} width={9} height={9} rx={tipo === "capacidade" ? 3 : 0} />;
}

function No({ id, props, children, sem = false }: { id: NoId; props: Props; children?: ReactNode; sem?: boolean }) {
  const { mapa, inspecionado, inspecionar, animar } = props;
  const c = caixas[id];
  const tipo = nos[id].tipo;
  const estado = mapa.estado[id];
  const foco = mapa.foco?.has(id) ?? false;
  const apagado = !!mapa.foco && !foco;
  // A consequência só aparece depois de o marcador chegar (ou logo, sem percurso).
  const depois = animar && !!mapa.marcador ? "sala-surge sala-depois" : animar ? "sala-surge" : undefined;
  const subChave = `${mapa.sub[id].join("|")}:${estado}`;
  // Enquanto o marcador percorre o mapa, o texto anterior fica visível; só dá lugar à
  // consequência quando o marcador chega (assim o componente nunca fica sem texto).
  const historia = useRef<{ chave: string; linhas: string[]; estado: EstadoNo; anterior: { chave: string; linhas: string[]; estado: EstadoNo } | null } | null>(
    null,
  );
  if (!historia.current || historia.current.chave !== subChave) {
    const antes = historia.current;
    historia.current = { chave: subChave, linhas: mapa.sub[id], estado, anterior: antes ? { chave: antes.chave, linhas: antes.linhas, estado: antes.estado } : null };
  }
  const anterior = animar && mapa.marcador ? historia.current.anterior : null;
  return (
    <g
      className="sala-no"
      data-tipo={tipo}
      data-foco={foco}
      data-apagado={apagado}
      role="button"
      tabIndex={0}
      aria-pressed={inspecionado === id}
      aria-label={rotulo(mapa, id)}
      onClick={() => inspecionar(id)}
      onFocus={() => inspecionar(id)}
      onMouseEnter={() => inspecionar(id)}
      onKeyDown={(e) => teclaAtiva(e, () => inspecionar(id))}
    >
      <rect className="sala-no-anel" x={c.x - 4} y={c.y - 4} width={c.w + 8} height={c.h + 8} rx={tipo === "destino" ? 5 : 11} />
      <rect className="sala-no-caixa" x={c.x} y={c.y} width={c.w} height={c.h} rx={tipo === "destino" ? 2 : tipo === "capacidade" ? 8 : 0} />
      {estado !== "neutro" && (
        <rect
          key={`tom-${subChave}`}
          className={`sala-no-tom ${depois ?? ""}`}
          data-estado={estado}
          x={c.x}
          y={c.y}
          width={c.w}
          height={c.h}
          rx={tipo === "destino" ? 2 : tipo === "capacidade" ? 8 : 0}
        />
      )}
      {tipo === "destino" && <rect className="sala-no-faixa" x={c.x} y={c.y} width={4} height={c.h} />}
      {id !== "equipas" && (
        <>
          <Glifo tipo={tipo} x={c.x + 12} y={c.y + 13} />
          <text className="sala-no-nome" x={c.x + 28} y={c.y + 22}>
            {nos[id].nome}
          </text>
        </>
      )}
      {!sem && anterior && (
        <g key={`antes-${anterior.chave}-${subChave}`} className="sala-antes" aria-hidden>
          {anterior.linhas.map((linha, i) => (
            <text key={linha} className="sala-no-sub" data-estado={i === 0 ? anterior.estado : undefined} x={c.x + 28} y={c.y + 39 + i * 15}>
              {i === 0 ? prefixo[anterior.estado] : ""}
              {linha}
            </text>
          ))}
        </g>
      )}
      {!sem && (
        <g key={`sub-${subChave}`} className={depois}>
          {mapa.sub[id].map((linha, i) => (
            <text key={linha} className="sala-no-sub" data-estado={i === 0 ? estado : undefined} x={c.x + 28} y={c.y + 39 + i * 15}>
              {i === 0 ? prefixo[estado] : ""}
              {linha}
            </text>
          ))}
        </g>
      )}
      {children}
    </g>
  );
}

/** Uma equipa: foco com setas (tabindex móvel), rato ou toque mostra o nome completo e as ligações. */
function Equipas({ props }: { props: Props }) {
  const { mapa, inspecionado, inspecionar, animar } = props;
  const ativa = typeof inspecionado === "string" && inspecionado.startsWith("equipa-") ? Number(inspecionado.slice(7)) : -1;
  const foco = mapa.foco?.has("equipas") ?? false;
  const apagado = !!mapa.foco && !foco;
  const refs = useRef<(SVGGElement | null)[]>([]);
  const mover = (e: KeyboardEvent, k: number) => {
    const alvo = e.key === "ArrowDown" ? k + 1 : e.key === "ArrowUp" ? k - 1 : e.key === "Home" ? 0 : e.key === "End" ? 7 : null;
    if (alvo === null) return teclaAtiva(e, () => inspecionar(`equipa-${k}`));
    e.preventDefault();
    refs.current[Math.max(0, Math.min(7, alvo))]?.focus();
  };
  const z = caixas.equipas;
  const nota = mapa.notaEquipas;
  return (
    <g className="sala-no sala-equipas" data-tipo="equipa" data-foco={foco} data-apagado={apagado}>
      <rect className="sala-no-caixa sala-coluna" x={z.x} y={z.y} width={z.w} height={z.h} rx={0} />
      <path className="sala-aresta sala-barramento" d="M160 55 V328" data-ligacao={ativa >= 0} />
      {equipas.map((eq, k) => {
        const y = yEquipa(k);
        return (
          <g
            key={eq.curto}
            ref={(el) => {
              refs.current[k] = el;
            }}
            className="sala-equipa"
            role="button"
            tabIndex={k === Math.max(0, ativa) ? 0 : -1}
            aria-pressed={ativa === k}
            aria-label={`${eq.completo}. Liga ao golden path, ao autosserviço e à equipa de plataforma. Setas para mudar de equipa.`}
            onClick={() => inspecionar(`equipa-${k}`)}
            onFocus={() => inspecionar(`equipa-${k}`)}
            onMouseEnter={() => inspecionar(`equipa-${k}`)}
            onKeyDown={(e) => mover(e, k)}
            data-ativa={ativa === k}
          >
            <path className="sala-aresta sala-barramento" d={`M138 ${y + 13} H160`} data-ligacao={ativa === k} />
            {/* Alvo invisível com a altura da linha toda (39 unidades), sem sobrepor as vizinhas. */}
            <rect className="sala-equipa-alvo" x={14} y={y - 6.5} width={146} height={39} />
            <rect className="sala-equipa-caixa" x={20} y={y} width={118} height={26} />
            <rect className="sala-no-glifo" x={28} y={y + 9} width={8} height={8} />
            <text className="sala-equipa-nome" x={44} y={y + 17.5}>
              {eq.curto}
            </text>
          </g>
        );
      })}
      {nota && (
        <g key={nota.texto} className={animar ? (mapa.marcador ? "sala-surge sala-depois" : "sala-surge") : undefined} data-estado={nota.tom}>
          <rect className="sala-nota-caixa" x={16} y={350} width={134} height={26} rx={4} />
          <text className="sala-nota" x={83} y={367} textAnchor="middle">
            {nota.texto}
          </text>
        </g>
      )}
    </g>
  );
}

const marcaPos: Partial<Record<NoId, [number, number]>> = {
  equipas: [156, 32],
  golden: [450, 52],
  verificacoes: [450, 118],
  pipeline: [450, 176],
  autosservico: [450, 256],
  repositorio: [692, 44],
  producao: [692, 270],
};

function Marca({ n, tom, anima }: { n: number; tom: "ok" | "atencao" | "falha"; anima: boolean }) {
  return (
    <g className={`sala-marca ${anima ? "sala-surge sala-depois" : ""}`} data-tom={tom}>
      {tom === "ok" && <circle r={10} />}
      {tom === "atencao" && <rect x={-8.5} y={-8.5} width={17} height={17} rx={2} transform="rotate(45)" />}
      {tom === "falha" && <rect x={-9} y={-9} width={18} height={18} rx={2} />}
      <text y={3.8} textAnchor="middle">
        {n}
      </text>
    </g>
  );
}

const pontosTxt = (m: Marcador) => m.pontos.map((p) => p.join(",")).join(" ");

/**
 * O pedido a seguir o percurso: um pequeno marcador que se desloca com transform pelas
 * ligações existentes (até --dur-slow). Com movimento reduzido, aparece logo no destino.
 */
function MarcadorPercurso({ m, animar }: { m: Marcador; animar: boolean }) {
  const ref = useRef<SVGGElement>(null);
  const fim = m.pontos[m.pontos.length - 1];
  useEffect(() => {
    const el = ref.current;
    if (!el || !animar || prefersReducedMotion() || typeof el.animate !== "function") return;
    const comp = m.pontos.slice(1).map((p, i) => Math.hypot(p[0] - m.pontos[i][0], p[1] - m.pontos[i][1]));
    const total = comp.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    const frames = m.pontos.map((p, i) => {
      if (i > 0) acc += comp[i - 1];
      return { transform: `translate(${p[0]}px, ${p[1]}px)`, offset: acc / total };
    });
    const a = el.animate(frames, { duration: ms("--dur-slow"), easing: read("--ease-in-out") || "ease-in-out" });
    return () => a.cancel();
    // A chave identifica o percurso: um percurso novo é um marcador novo.
  }, [m.chave, animar]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <g aria-hidden className="sala-percurso" data-tom={m.tom}>
      <g ref={ref} className="sala-marcador" style={{ transform: `translate(${fim[0]}px, ${fim[1]}px)` }}>
        <rect x={-8} y={-6} width={16} height={12} rx={2} />
        <path d="M-4 -1.5 H4 M-4 1.5 H2" />
      </g>
    </g>
  );
}

export function MapaSvg(props: Props) {
  const { mapa, animar, inspecionado } = props;
  const emFoco = (de: NoId, para: NoId) => !!mapa.foco && mapa.foco.has(de) && mapa.foco.has(para);
  const apagada = (de: NoId, para: NoId) => !!mapa.foco && !emFoco(de, para);
  const equipaAtiva = typeof inspecionado === "string" && inspecionado.startsWith("equipa-");
  const ligacao = (de: NoId, para: NoId) =>
    (equipaAtiva && de === "equipas") || (inspecionado !== null && !equipaAtiva && (inspecionado === de || inspecionado === para));

  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="sala-mapa-svg" role="group" aria-label="Mapa da plataforma da Lume">
      {/* Cabeçalhos das colunas */}
      <g className="sala-col" aria-hidden>
        <text x={14} y={20}>
          EQUIPAS
        </text>
        <text x={180} y={20}>
          PLATAFORMA INTERNA
        </text>
        <text x={496} y={20}>
          SERVIÇOS E AMBIENTES
        </text>
      </g>
      <rect className="sala-plataforma" x={176} y={32} width={290} height={364} rx={12} aria-hidden data-apagado={!!mapa.foco} />

      {/* Ligações (por baixo dos componentes) */}
      <g aria-hidden>
        {arestas.map(([de, para, d]) => (
          <path
            key={`${de}-${para}`}
            className="sala-aresta"
            d={d}
            data-foco={emFoco(de, para)}
            data-apagado={apagada(de, para)}
            data-ligacao={ligacao(de, para)}
            data-percurso={mapa.percurso && de !== "equipas" && para !== "repositorio"}
          />
        ))}
        {/* Linha do percurso do pedido: por baixo dos componentes, só visível nas ligações. */}
        {mapa.marcador && (
          <g key={`rota-${mapa.marcador.chave}`} className="sala-percurso" data-tom={mapa.marcador.tom}>
            <polyline className={`sala-rota ${animar ? "sala-surge-rota" : ""}`} points={pontosTxt(mapa.marcador)} data-tracejado={mapa.marcador.tracejado} />
          </g>
        )}
        {mapa.cofre && mapa.novaChave && (
          <path key="nova" className={`sala-aresta ${animar ? "sala-surge" : ""}`} d="M450 366 H480 V224 H496" data-foco={mapa.foco?.has("cofre")} data-estado="ok" />
        )}
      </g>

      <Equipas props={props} />
      <No id="plataforma" props={props} />
      <No id="golden" props={props} />
      <No id="verificacoes" props={props} />
      <No id="pipeline" props={props} />
      <No id="autosservico" props={props} sem>
        {mapa.sub.autosservico[0] && (
          <text
            key={mapa.sub.autosservico[0]}
            className={`sala-no-sub ${animar ? "sala-surge sala-depois" : ""}`}
            data-estado={mapa.estado.autosservico}
            x={222}
            y={330}
          >
            {prefixo[mapa.estado.autosservico]}
            {mapa.sub.autosservico[0]}
          </text>
        )}
        <g key={mapa.prateleira ? mapa.prateleira.map((p) => p.nome).join() : "vazia"} className={mapa.prateleira && animar ? "sala-surge sala-depois" : undefined} aria-hidden>
          {[0, 1, 2].map((i) => {
            const cap = mapa.prateleira?.[i];
            const x = 202 + i * 84;
            const [l1, ...resto] = (cap?.nome ?? "").split(" ");
            return (
              <g key={i}>
                <rect className="sala-ranhura" data-cheia={!!cap} data-arriscada={cap?.arriscada} x={x} y={284} width={78} height={30} rx={4} />
                {cap ? (
                  <>
                    <text className="sala-ranhura-txt" x={x + 39} y={297} textAnchor="middle">
                      {l1}
                    </text>
                    <text className="sala-ranhura-txt" x={x + 39} y={309} textAnchor="middle">
                      {resto.join(" ")}
                    </text>
                  </>
                ) : (
                  <text className="sala-ranhura-txt sala-vazio" x={x + 39} y={303} textAnchor="middle">
                    por escolher
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </No>
      {mapa.cofre && <No id="cofre" props={props} />}
      <No id="repositorio" props={props} />
      <No id="cloud" props={props} />
      <No id="producao" props={props} />

      {/* Credencial: repositório → chave (sempre mascarada) → cloud, com o contorno da relação exposta */}
      {mapa.chave && (
        <g key={mapa.chave} className={`sala-chave ${animar ? "sala-surge" : ""}`} data-estado={mapa.chave} aria-hidden>
          {mapa.chave !== "revogada" && <rect className="sala-chave-contorno" x={530} y={108} width={128} height={64} rx={8} />}
          <path className="sala-chave-linha" d="M594 102 V176" />
          <rect className="sala-chave-etiqueta" x={538} y={128} width={112} height={24} rx={4} />
          <text x={594} y={144} textAnchor="middle">
            {mapa.chave === "revogada" ? "Revogada" : mapa.chave === "ativa" ? "Chave •••• ativa" : "Chave ••••"}
          </text>
        </g>
      )}

      {/* Bloqueio: o deploy não passa do pipeline para a cloud */}
      {mapa.bloqueio && (
        <g key="bloqueio" className={`sala-bloqueio ${animar ? "sala-surge" : ""}`} aria-hidden>
          <rect className="sala-bloqueio-corte" x={461} y={196} width={24} height={20} />
          <rect x={465} y={198} width={16} height={16} rx={2} />
          <text className="sala-bloqueio-x" x={473} y={210.5} textAnchor="middle">
            ✕
          </text>
          <rect className="sala-bloqueio-caixa" x={420} y={240} width={106} height={20} rx={4} />
          <text className="sala-bloqueio-txt" x={473} y={254} textAnchor="middle">
            Deploy bloqueado
          </text>
        </g>
      )}

      {mapa.marcador && <MarcadorPercurso key={mapa.marcador.chave} m={mapa.marcador} animar={animar} />}

      {/* Marcas dos passos jogados */}
      <g aria-hidden>
        {mapa.marcas.map((m) => {
          const pos = marcaPos[m.no];
          if (!pos) return null;
          return (
            <g key={m.n} transform={`translate(${pos[0]} ${pos[1]})`}>
              <Marca n={m.n} tom={desfechos[m.desfecho].tom} anima={animar && m.n === props.novo} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Legenda e inspeção (o que está em foco, por rato, teclado ou toque). */
export function MapaLegenda({ mapa, inspecionado }: { mapa: Mapa; inspecionado: Inspecao | null }) {
  let conteudo: ReactNode = <>Passa o rato, toca ou usa Tab num componente ou numa equipa para ver o que faz.</>;
  if (inspecionado && inspecionado.startsWith("equipa-")) {
    const eq = equipas[Number(inspecionado.slice(7))];
    conteudo = (
      <>
        <strong>{eq.completo}.</strong> Liga ao golden path, ao autosserviço e à equipa de plataforma.{" "}
        <span className="sala-inspecao-estado">Usa as setas para passar às outras equipas.</span>
      </>
    );
  } else if (inspecionado) {
    const id = inspecionado as NoId;
    conteudo = (
      <>
        <strong>{nos[id].nome}.</strong> {nos[id].descricao} <span className="sala-inspecao-estado">Agora: {subDe(mapa, id)}.</span>
      </>
    );
  }
  return (
    <div className="sala-mapa-rodape">
      <p className="sala-inspecao">{conteudo}</p>
      <ul className="sala-legenda" aria-label="Legenda do mapa">
        <li>
          <svg aria-hidden viewBox="0 0 12 12" className="sala-leg-ico">
            <rect x={2} y={2} width={8} height={8} />
          </svg>
          Equipa
        </li>
        <li>
          <svg aria-hidden viewBox="0 0 12 12" className="sala-leg-ico">
            <rect x={1.5} y={1.5} width={9} height={9} rx={3} />
          </svg>
          Capacidade da plataforma
        </li>
        <li>
          <svg aria-hidden viewBox="0 0 12 12" className="sala-leg-ico">
            <circle cx={6} cy={6} r={4.5} />
          </svg>
          Serviço ou ambiente
        </li>
        <li>
          <svg aria-hidden viewBox="0 0 16 12" className="sala-leg-ico sala-leg-pedido">
            <rect x={1} y={1} width={14} height={10} rx={2} />
          </svg>
          Pedido em curso
        </li>
        <li>
          <span className="sala-leg-marcas" aria-hidden>
            <svg viewBox="0 0 14 14" className="sala-leg-ico" data-tom="ok">
              <circle cx={7} cy={7} r={6} />
            </svg>
            <svg viewBox="0 0 14 14" className="sala-leg-ico" data-tom="atencao">
              <rect x={3} y={3} width={8} height={8} transform="rotate(45 7 7)" />
            </svg>
            <svg viewBox="0 0 14 14" className="sala-leg-ico" data-tom="falha">
              <rect x={1.5} y={1.5} width={11} height={11} />
            </svg>
          </span>
          Marca do passo: certo, com custos, arriscado ou não resolvido
        </li>
      </ul>
    </div>
  );
}

/** Equivalente textual do mapa: componentes, ligações, estados e marcas. */
export function MapaTexto({ mapa }: { mapa: Mapa }) {
  const visiveis = (Object.keys(nos) as NoId[]).filter((id) => id !== "cofre" || mapa.cofre);
  const extras: string[] = [];
  if (mapa.bloqueio) extras.push("Deploy bloqueado entre o pipeline partilhado e a cloud.");
  if (mapa.chave)
    extras.push(
      `Credencial: repositório de Pagamentos → chave (mascarada) → cloud. Estado da chave: ${mapa.chave === "exposta" ? "exposta" : mapa.chave === "revogada" ? "revogada" : "ainda ativa"}.`,
    );
  if (mapa.novaChave) extras.push("Nova chave: cofre de segredos → cloud.");
  if (mapa.percurso) extras.push("Percurso de entrega em foco: golden path → boas práticas → pipeline → cloud → produção.");
  return (
    <details className="sala-detalhes">
      <summary>Ler o mapa em texto</summary>
      <ul className="sala-mapa-texto">
        {visiveis.map((id) => (
          <li key={id}>
            {rotulo(mapa, id)}
            {nos[id].liga.length > 0 && (
              <>
                {" "}
                Liga a: {nos[id].liga.filter((l) => l !== "cofre" || mapa.cofre).map((l) => nos[l].nome).join(", ")}.
              </>
            )}
          </li>
        ))}
        {extras.map((t) => (
          <li key={t}>{t}</li>
        ))}
        {mapa.marcas.length > 0 && (
          <li>
            Marcas no mapa:{" "}
            {mapa.marcas.map((m) => `passo ${String(m.n).padStart(2, "0")} em ${nos[m.no].nome} (${desfechos[m.desfecho].texto})`).join("; ")}.
          </li>
        )}
      </ul>
    </details>
  );
}

/** Telemóvel: um desenho simplificado da zona do passo, como uma cadeia legível de componentes. */
export function MapaCompacto({ mapa, zona }: { mapa: Mapa; zona: string }) {
  const ordem = [...zonas[zona].nos];
  for (const id of mapa.foco ?? []) if (!ordem.includes(id)) ordem.push(id);
  const itens: { chave: string; nome: string; sub: string; tom?: string; forma: string }[] = [];
  for (const id of ordem.filter((x) => x !== "cofre" || mapa.cofre)) {
    itens.push({ chave: id, nome: nos[id].nome, sub: `${prefixo[mapa.estado[id]]}${subDe(mapa, id)}`, tom: mapa.estado[id], forma: nos[id].tipo });
    if (id === "repositorio" && mapa.chave) {
      itens.push({
        chave: "chave",
        nome: "Chave de acesso",
        sub: mapa.chave === "exposta" ? "•••• exposta" : mapa.chave === "revogada" ? "Revogada" : "✕ •••• ainda ativa",
        tom: mapa.chave === "revogada" ? "neutro" : "falha",
        forma: "chave",
      });
    }
    if (id === "pipeline" && mapa.bloqueio) {
      itens.push({ chave: "bloqueio", nome: "Deploy bloqueado", sub: "✕ não passa para a cloud", tom: "falha", forma: "bloqueio" });
    }
  }
  return (
    <ol className="sala-cadeia" aria-label="Zona do mapa em foco">
      {itens.map((it) => (
        <li key={it.chave} data-estado={it.tom} data-forma={it.forma}>
          <span className="sala-cadeia-forma" aria-hidden />
          <span>
            <span className="sala-cadeia-nome">{it.nome}</span>
            <span className="sala-cadeia-sub">{it.sub}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
