import type { Topic } from "../content/types";

// Páginas do site, iguais no menu de todas as páginas de tema.
const pages = [
  { href: "/devops.html", slug: "devops", label: "DevOps" },
  { href: "/platform.html", slug: "platform", label: "Plataforma & DORA" },
];

// Ordem da visita: no fim de cada tema aparece o link para o passo seguinte.
const nextPage: Record<string, { href: string; label: string }> = {
  devops: { href: "/platform.html", label: "Platform Engineering e DORA" },
  platform: { href: "/quiz.html", label: "Simulação: põe tudo em prática" },
};

// Molde de todas as páginas de tema. Recebe o conteúdo de um ficheiro da pasta content/.
export default function TopicPage({ topic }: { topic: Topic }) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="font-mono text-sm font-medium">
            dev<span className="text-rust">∞</span>ops<span className="text-ink-soft">/platform</span>
          </a>
          <nav className="flex items-center gap-6 font-mono text-xs">
            <a href="/" className="text-ink-soft transition hover:text-rust">Início</a>
            {pages.map((p) => (
              <a
                key={p.slug}
                href={p.href}
                aria-current={p.slug === topic.slug ? "page" : undefined}
                className={p.slug === topic.slug ? "text-rust" : "text-ink transition hover:text-rust"}
              >
                {p.label}
              </a>
            ))}
            <a href="/quiz.html" className="text-ink transition hover:text-rust">
              Quiz <span aria-hidden>→</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* Topo: número, título e introdução */}
        <section className="grid gap-6 pt-20 pb-16 md:grid-cols-[10rem_1fr] md:pt-28">
          <p className="font-mono text-xs text-rust">{topic.index} — Tema</p>
          <div>
            <h1 className="max-w-3xl text-5xl leading-[0.95] font-bold tracking-tight md:text-6xl">{topic.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{topic.intro}</p>
          </div>
        </section>

        {/* Blocos de explicação, numerados como as "Práticas" da página inicial */}
        <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
          <p className="font-mono text-xs text-rust">Explicação</p>
          <ol className="max-w-3xl divide-y divide-line">
            {topic.blocks.map((block, i) => (
              <li key={i} className="group grid grid-cols-[3rem_1fr] gap-4 py-8 first:pt-0">
                <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-2xl font-semibold">{block.heading}</h2>
                  <p className="mt-3 leading-relaxed">{block.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Exemplo real (só aparece se existir) */}
        {topic.example && (
          <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
            <p className="font-mono text-xs text-rust">Exemplo real</p>
            <aside className="max-w-3xl rounded-lg bg-ink p-8 leading-relaxed text-paper">{topic.example}</aside>
          </section>
        )}

        {/* Fontes */}
        <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
          <p className="font-mono text-xs text-rust">Fontes</p>
          <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm text-ink-soft">
            {topic.sources.map((source, i) => (
              <li key={i}>{source}</li>
            ))}
          </ul>
        </section>

        {/* Próximo passo da visita (só aparece se houver um) */}
        {nextPage[topic.slug] && (
          <a
            href={nextPage[topic.slug].href}
            className="group mb-16 flex items-center justify-between rounded-lg border border-line p-8 transition hover:border-rust hover:bg-paper-2"
          >
            <span>
              <span className="block font-mono text-xs uppercase tracking-widest text-ink-soft">Próximo</span>
              <span className="mt-2 block text-2xl font-semibold tracking-tight">{nextPage[topic.slug].label}</span>
            </span>
            <span aria-hidden className="text-3xl text-rust transition group-hover:translate-x-1">→</span>
          </a>
        )}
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