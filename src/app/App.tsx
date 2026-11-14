import Loop from "./components/Loop";
import Section from "./components/Section";
import PlatformStack from "./components/PlatformStack";
import { comparison, dora, glossary, practices } from "./content";

const nav = [
  { href: "#ciclo", label: "Ciclo" },
  { href: "#praticas", label: "Práticas" },
  { href: "#plataforma", label: "Plataforma" },
  { href: "#comparar", label: "Comparar" },
  { href: "#glossario", label: "Glossário" },
];

export default function App() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#top" className="font-mono text-sm font-medium">
            dev<span className="text-rust">∞</span>ops<span className="text-ink-soft">/platform</span>
          </a>
          <nav className="flex items-center gap-6 font-mono text-xs">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="hidden text-ink-soft transition hover:text-rust md:inline">{n.label}</a>
            ))}
            {/* Separador: à esquerda as secções desta página, à direita as outras páginas do site */}
            <span aria-hidden className="hidden h-4 w-px bg-line md:block" />
            <a href="/devops.html" className="text-ink transition hover:text-rust">DevOps</a>
            <a href="/platform.html" className="text-ink transition hover:text-rust">Plataforma &amp; DORA</a>
            <a href="/quiz.html" className="text-ink transition hover:text-rust">
              Quiz <span aria-hidden>→</span>
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-6">
        <section className="grid gap-12 pt-20 pb-24 md:grid-cols-12 md:pt-32">
          <div className="md:col-span-8">
            <p className="rise font-mono text-xs uppercase tracking-widest text-ink-soft">Guia introdutório</p>
            <h1 className="rise mt-6 text-5xl leading-[0.95] font-bold tracking-tight [animation-delay:80ms] md:text-7xl">
              Entregar software
              <br />
              é um <span className="text-rust">ciclo</span>,
              <br />
              não uma passagem.
            </h1>
          </div>
          <div className="rise self-end [animation-delay:200ms] md:col-span-4">
            <p className="leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">DevOps</strong> aproxima quem escreve código de quem o mantém a correr.{" "}
              <strong className="font-semibold text-ink">Platform Engineering</strong> dá a essas pessoas as ferramentas para o fazerem sem reinventar tudo.
            </p>
            <a href="#ciclo" className="mt-6 inline-flex items-center gap-2 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition hover:gap-3">
              Explorar o ciclo <span aria-hidden>↓</span>
            </a>
          </div>
        </section>
        {/* Por onde começar: atalhos para as outras páginas do site */}
        <p className="pb-6 font-mono text-xs uppercase tracking-widest text-ink-soft">Por onde começar</p>
        <section className="grid gap-6 pb-24 md:grid-cols-3">
          {[
            { href: "/devops.html", index: "Tema", title: "DevOps", text: "Cultura, práticas e o ciclo de entrega contínua.", cta: "Ler o tema" },
            { href: "/platform.html", index: "Tema", title: "Platform Engineering e DORA", text: "Plataformas internas e como medir a entrega de software.", cta: "Ler o tema" },
            { href: "/quiz.html", index: "Interativo", title: "Simulação", text: "Leva um commit pelo pipeline até produção e vê as tuas métricas DORA.", cta: "Experimentar" },
          ].map((t) => (
            <a
              key={t.href}
              href={t.href}
              className="group flex flex-col rounded-lg border border-line p-8 transition hover:border-rust hover:bg-paper-2"
            >
              <p className="font-mono text-xs text-rust">{t.index}</p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">{t.title}</h2>
              <p className="mt-2 text-ink-soft">{t.text}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition group-hover:gap-3">
                {t.cta} <span aria-hidden>→</span>
              </span>
            </a>
          ))}
        </section>

        <Section id="ciclo" index="01 — Ciclo" title="Oito etapas, sem fim." lead="O símbolo do infinito resume a ideia: desenvolvimento e operações alimentam-se mutuamente. Clica numa etapa.">
          <Loop />
        </Section>

        <Section id="praticas" index="02 — Práticas" title="O que DevOps pede no dia a dia.">
          <div className="grid gap-16 lg:grid-cols-[1.3fr_1fr]">
            <ol className="divide-y divide-line">
              {practices.map((p) => (
                <li key={p.n} className="group grid grid-cols-[3rem_1fr] gap-4 py-6">
                  <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">{p.n}</span>
                  <div>
                    <h3 className="text-xl font-semibold">{p.title}</h3>
                    <p className="mt-1 text-ink-soft">{p.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <aside className="self-start rounded-lg bg-ink p-8 text-paper">
              <p className="font-mono text-xs uppercase tracking-widest text-paper/60">Métricas DORA · nível elite</p>
              <dl className="mt-6 space-y-5">
                {dora.map((d) => (
                  <div key={d.metric} className="border-b border-paper/15 pb-4 last:border-0 last:pb-0">
                    <dt className="text-sm text-paper/70">{d.metric}</dt>
                    <dd className="mt-1 text-2xl font-semibold">{d.elite}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </Section>

        <Section
          id="plataforma"
          index="03 — Plataforma"
          title="Platform Engineering: a plataforma como produto."
          lead="Quando cada equipa gere a sua própria infraestrutura, a carga cognitiva dispara. Uma equipa de plataforma constrói uma camada interna em self-service — e trata os programadores como clientes."
        >
          <PlatformStack />
        </Section>

        <Section id="comparar" index="04 — Comparar" title="Concorrentes? Não. Complementares.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left">
              <thead>
                <tr className="font-mono text-xs uppercase tracking-widest text-ink-soft">
                  <th className="py-3 pr-6 font-normal" />
                  <th className="py-3 pr-6 font-normal">DevOps</th>
                  <th className="py-3 font-normal text-rust">Platform Engineering</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((r) => (
                  <tr key={r.aspect} className="border-t border-line align-top transition hover:bg-paper-2">
                    <th className="py-4 pr-6 font-mono text-sm font-normal text-ink-soft">{r.aspect}</th>
                    <td className="py-4 pr-6">{r.devops}</td>
                    <td className="py-4">{r.platform}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="glossario" index="05 — Glossário" title="Termos que vais ouvir.">
          <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {glossary.map((g) => (
              <div key={g.term}>
                <dt className="font-mono text-sm text-rust">{g.term}</dt>
                <dd className="mt-1 text-ink-soft">{g.def}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-8 font-mono text-xs text-ink-soft">
          <span>Projeto Ágil · MDS · ISEC</span>
          <span>React · TypeScript · Tailwind · Vite</span>
        </div>
      </footer>
    </>
  );
}
