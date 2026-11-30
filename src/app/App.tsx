import Section from "./components/Section";
import { comparison, glossary } from "./content";
import Timeline from "./components/Timeline";
import {Link} from "@tanstack/react-router";

// Resumo de DevOps na página inicial. A explicação completa está na página /devops.
const devopsIdeas = [
  { n: "01", title: "Colaboração", body: "Dev e Ops partilham objetivos e a responsabilidade pelo que vai para produção." },
  { n: "02", title: "Automação", body: "Testes, builds e publicação acontecem sozinhos a cada alteração." },
  { n: "03", title: "Entregas pequenas", body: "Mudanças pequenas e frequentes são mais fáceis de testar e de desfazer." },
];

// As cinco métricas DORA, iguais às da página /platform.
const doraMetrics = [
  { name: "Frequência de deploy", body: "Quantas vezes se publica em produção" },
  { name: "Lead time", body: "Tempo entre o commit e a produção" },
  { name: "Taxa de falha", body: "Parte dos deploys que causa problemas" },
  { name: "Tempo de recuperação", body: "Quanto demora a resolver uma falha" },
  { name: "Retrabalho", body: "Deploys feitos só para corrigir problemas" },
];

const linkClass =
    "mt-10 inline-flex items-center gap-2 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition-[gap] duration-[var(--dur-fast)] hover:gap-3 motion-reduce:transition-none motion-reduce:hover:gap-2";

export default function App() {
  // O cabeçalho e o rodapé são comuns a todas as páginas: estão no Site.tsx.
  return (
    <>
      <main id="top" className="mx-auto max-w-6xl px-6">
        <section className="grid gap-12 pt-20 pb-24 md:grid-cols-12 md:pt-32">
          <div className="md:col-span-8">
            <p className="rise font-mono text-xs uppercase tracking-widest text-ink-soft">Guia introdutório</p>
            <h1 className="rise mt-6 text-5xl leading-[0.95] font-bold tracking-tight [animation-delay:var(--stagger)] md:text-7xl">
              Entregar software
              <br />
              é um <span className="text-rust">ciclo</span>,
              <br />
              não uma passagem.
            </h1>
          </div>
          <div className="rise self-end [animation-delay:calc(var(--stagger)*2)] md:col-span-4">
            <p className="leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">DevOps</strong> aproxima quem escreve código de quem o mantém a correr.{" "}
              <strong className="font-semibold text-ink">Platform Engineering</strong> dá a essas pessoas as ferramentas para o fazerem sem reinventar tudo.
              E as <strong className="font-semibold text-ink">métricas DORA</strong> mostram se está a resultar.
            </p>
            <a href="#devops" className="mt-6 inline-flex items-center gap-2 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition-[gap] duration-[var(--dur-fast)] hover:gap-3 motion-reduce:transition-none motion-reduce:hover:gap-2">
              Ler o resumo <span aria-hidden>↓</span>
            </a>
          </div>
        </section>
        {/* Por onde começar: atalhos para as outras páginas do site */}
        <p className="pb-6 font-mono text-xs uppercase tracking-widest text-ink-soft">Por onde começar</p>
        <section className="grid gap-6 pb-24 md:grid-cols-2">
          {[
            { href: "/devops", index: "Tema", title: "DevOps", text: "Cultura, práticas e o ciclo de entrega contínua.", cta: "Ler o tema" },
            { href: "/platform", index: "Tema", title: "Platform Engineering e DORA", text: "Plataformas internas e como medir a entrega de software.", cta: "Ler o tema" },
            { href: "/decisoes", index: "Interativo", title: "Decisões de plataforma", text: "Faz de equipa de plataforma e decide como apoiar as equipas de desenvolvimento.", cta: "Experimentar" },
            { href: "/quiz", index: "Interativo", title: "Simulação de pipeline", text: "Leva um commit pelo pipeline até produção e vê as tuas métricas DORA.", cta: "Experimentar" },
          ].map((t) => (
            <Link
              key={t.href}
              to={t.href}
              className="group flex flex-col rounded-lg border border-line p-8 transition hover:border-rust hover:bg-paper-2 active:border-rust active:bg-paper-2"
            >
              <p className="font-mono text-xs text-rust">{t.index}</p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">{t.title}</h2>
              <p className="mt-2 text-ink-soft">{t.text}</p>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition-[gap] duration-[var(--dur-fast)] group-hover:gap-3 motion-reduce:transition-none motion-reduce:group-hover:gap-2">
                {t.cta} <span aria-hidden>→</span>
              </span>
            </Link>
          ))}
        </section>

        {/* Resumo de cada tema; a explicação completa está na página de cada um */}
        <Section
          id="devops"
          index="01 — DevOps"
          title="Quem faz e quem mantém, na mesma equipa."
          lead="DevOps junta o desenvolvimento (Dev), que cria o software, e as operações (Ops), que o mantêm a funcionar. Em vez de passarem o trabalho de uma equipa para a outra, colaboram do início ao fim."
        >
          <ul className="grid gap-4 sm:grid-cols-3">
            {devopsIdeas.map((d) => (
              <li key={d.n} className="rounded-lg border border-line p-6">
                <p className="font-mono text-xs text-rust">{d.n}</p>
                <h3 className="mt-3 text-xl font-semibold">{d.title}</h3>
                <p className="mt-2 text-ink-soft">{d.body}</p>
              </li>
            ))}
          </ul>
          <Link to="/devops" className={linkClass}>
            Ver o ciclo interativo e as práticas <span aria-hidden>→</span>
          </Link>
        </Section>

        <Section
          id="plataforma"
          index="02 — Platform & DORA"
          title="Uma plataforma para entregar. Cinco números para medir."
          lead="Uma equipa de plataforma constrói ferramentas internas em self-service: os programadores criam, testam e publicam sem esperar por ninguém. As métricas DORA mostram se a entrega está a melhorar."
        >
          <p className="font-mono text-xs uppercase tracking-widest text-ink-soft">As cinco métricas DORA</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {doraMetrics.map((m) => (
              <li key={m.name} className="rounded-lg bg-paper-2 p-5">
                <h3 className="font-semibold">{m.name}</h3>
                <p className="mt-2 text-sm text-ink-soft">{m.body}</p>
              </li>
            ))}
          </ul>
          <Link to="/platform" className={linkClass}>
            Ver a plataforma interna e a calculadora DORA <span aria-hidden>→</span>
          </Link>
        </Section>

        <Section
          id="historia"
          index="03 — História"
          title="Como chegámos aqui."
          lead="Do primeiro DevOpsDays às equipas de plataforma: cada passo tentou resolver o que o anterior deixou por resolver. Clica num ano."
        >
          <Timeline />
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
    </>
  );
}
