import Loop from "./components/Loop";
import Section from "./components/Section";
import PlatformStack from "./components/PlatformStack";
import { comparison, dora, glossary, practices } from "./content";
import SiteHeader from "./components/SiteHeader";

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
      <SiteHeader current="home" sections={nav} />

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
          <a href="/devops.html" className="mt-10 inline-flex items-center gap-2 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition hover:gap-3">
            Saber mais sobre DevOps <span aria-hidden>→</span>
          </a>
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
          <a href="/platform.html" className="mt-10 inline-flex items-center gap-2 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition hover:gap-3">
            Saber mais sobre Platform Engineering e DORA <span aria-hidden>→</span>
          </a>
        </Section>

        <Section id="comparar" index="04 — Comparar" title="Concorrentes? Não. Complementares.">
          {/* Telemóvel: um cartão por linha da tabela, para não ser preciso deslizar para o lado */}
          <dl className="space-y-4 md:hidden">
            {comparison.map((r) => (
              <div key={r.aspect} className="rounded-lg border border-line p-5">
                <dt className="font-mono text-xs uppercase tracking-widest text-ink-soft">{r.aspect}</dt>
                <dd className="mt-4">
                  <p className="font-mono text-xs text-ink-soft">DevOps</p>
                  <p className="mt-1">{r.devops}</p>
                </dd>
                <dd className="mt-4 border-t border-line pt-4">
                  <p className="font-mono text-xs text-rust">Platform Engineering</p>
                  <p className="mt-1">{r.platform}</p>
                </dd>
              </div>
            ))}
          </dl>

          {/* Ecrãs médios e grandes: a tabela */}
          <div className="hidden overflow-x-auto md:block">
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
