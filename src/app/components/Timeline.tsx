import { useState, type KeyboardEvent } from "react";

// Marcos da história do DevOps até ao Platform Engineering, com a fonte de cada um.
const events = [
  {
    year: "2008",
    title: "Agile Infrastructure",
    body: "Na conferência Agile 2008, em Toronto, Patrick Debois propõe aplicar as ideias ágeis também às operações. É aí que conhece Andrew Shafer, que defendia o mesmo.",
    source: "P. Debois, “Agile Infrastructure and Operations”, Agile 2008, Toronto",
  },
  {
    year: "2009",
    title: "Nasce o nome “DevOps”",
    body: "A Flickr mostra como faz mais de 10 deploys por dia com Dev e Ops a cooperar. Em outubro faz-se o primeiro DevOpsDays, em Ghent, na Bélgica, que dá nome ao movimento.",
    source: "J. Allspaw e P. Hammond, “10+ Deploys per Day”, Velocity 2009; DevOpsDays Ghent, 30–31 out. 2009",
  },
  {
    year: "2010",
    title: "Continuous Delivery",
    body: "Um livro explica como manter o software sempre pronto a publicar, com builds, testes e deploys automáticos.",
    source: "J. Humble e D. Farley, Continuous Delivery, Addison-Wesley, 2010",
  },
  {
    year: "2013",
    title: "The Phoenix Project",
    body: "Um romance sobre uma empresa em crise torna as ideias do DevOps conhecidas também fora da área técnica.",
    source: "G. Kim, K. Behr e G. Spafford, The Phoenix Project, IT Revolution, 2013",
  },
  {
    year: "2018",
    title: "Accelerate e as métricas DORA",
    body: "Com mais de 23 000 respostas a inquéritos, um livro mostra as quatro métricas que distinguem as equipas que entregam melhor. No fim do ano, a Google compra o DORA.",
    source: "N. Forsgren, J. Humble e G. Kim, Accelerate, IT Revolution, 2018",
  },
  {
    year: "2019",
    title: "Team Topologies",
    body: "Um livro define a “equipa de plataforma”: uma equipa que dá ferramentas às outras para que entreguem sem depender de ninguém.",
    source: "M. Skelton e M. Pais, Team Topologies, IT Revolution, 2019",
  },
  {
    year: "2022",
    title: "Platform Engineering em destaque",
    body: "A Gartner põe o Platform Engineering na lista das grandes tendências tecnológicas para 2023.",
    source: "Gartner, Top 10 Strategic Technology Trends for 2023, 17 out. 2022",
  },
  {
    year: "2024",
    title: "Cinco métricas DORA",
    body: "O relatório DORA junta a taxa de retrabalho às quatro métricas, para medir também quantas alterações servem só para corrigir problemas.",
    source: "Google Cloud, Accelerate State of DevOps Report 2024",
  },
];

// Linha do tempo: clica num ano (ou usa as setas do teclado) para ver o que aconteceu.
export default function Timeline() {
  const [active, setActive] = useState(0);
  const event = events[active];
  const last = events.length - 1;

  const select = (i: number) => {
    const next = Math.max(0, Math.min(last, i));
    setActive(next);
    document.getElementById(`timeline-tab-${next}`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") select(active + 1);
    else if (e.key === "ArrowLeft") select(active - 1);
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(last);
    else return;
    e.preventDefault();
  };

  return (
    <div>
      <div className="relative">
        {/* Linha que passa pelos pontos */}
        <div aria-hidden className="absolute inset-x-0 top-3 h-px bg-line" />
        <div
          role="tablist"
          aria-label="Linha do tempo"
          onKeyDown={onKeyDown}
          className="relative flex gap-6 overflow-x-auto pb-2 md:justify-between md:gap-0"
        >
          {events.map((e, i) => {
            const isActive = i === active;
            return (
              <button
                key={e.year}
                id={`timeline-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="timeline-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(i)}
                className="group flex shrink-0 flex-col items-center gap-2 px-1 pt-1"
              >
                <span
                  className={`h-4 w-4 rounded-full border-2 transition-colors ${
                    isActive ? "border-rust bg-rust" : "border-line bg-paper group-hover:border-rust"
                  }`}
                />
                <span className={`font-mono text-sm transition-colors ${isActive ? "font-medium text-rust" : "text-ink-soft group-hover:text-ink"}`}>
                  {e.year}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="timeline-panel"
        key={active}
        role="tabpanel"
        aria-labelledby={`timeline-tab-${active}`}
        className="rise mt-8 rounded-lg border border-line p-6 md:p-8"
      >
        <p className="font-mono text-xs text-ink-soft">
          {event.year} · {active + 1} / {events.length}
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">{event.title}</h3>
        <p className="mt-3 max-w-2xl leading-relaxed">{event.body}</p>
        <p className="mt-4 text-sm text-ink-soft">Fonte: {event.source}</p>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => select(active - 1)}
            disabled={active === 0}
            aria-label="Marco anterior"
            className="rounded-md border border-line px-3 py-1.5 font-mono text-sm press hover:border-rust disabled:opacity-40 disabled:hover:border-line"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => select(active + 1)}
            disabled={active === last}
            aria-label="Marco seguinte"
            className="rounded-md border border-line px-3 py-1.5 font-mono text-sm press hover:border-rust disabled:opacity-40 disabled:hover:border-line"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
