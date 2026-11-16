import { useState } from "react";
import { pages as sitePages } from "../routes";

// Páginas do site: aparecem no menu de todas as páginas. A lista está em routes.tsx.
const pages = sitePages.map((p) => ({ href: p.path, slug: p.slug, label: p.menuLabel }));

type Props = {
  current: string; // slug da página atual, que fica a ferrugem
  sections?: { href: string; label: string }[]; // secções da própria página (só na página inicial)
};

// Cabeçalho comum a todas as páginas (mostrado pelo Site.tsx). No telemóvel o menu fica dentro do botão ☰.
export default function SiteHeader({ current, sections = [] }: Props) {
  const [open, setOpen] = useState(false);

  const pageClass = (slug: string) => (slug === current ? "text-rust" : "text-ink transition hover:text-rust");

  return (
    // view-transition-name: o cabeçalho fica parado enquanto a página troca (ver index.css)
    <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur [view-transition-name:site-header]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="/" className="font-mono text-sm font-medium">
          dev<span className="text-rust">∞</span>ops<span className="text-ink-soft">/platform</span>
        </a>

        {/* Menu em ecrãs médios e grandes */}
        <nav aria-label="Principal" className="hidden items-center gap-6 font-mono text-sm whitespace-nowrap md:flex">
          {sections.map((s) => (
            <a key={s.href} href={s.href} className="hidden text-ink-soft transition hover:text-rust xl:inline">
              {s.label}
            </a>
          ))}
          {/* Separador: à esquerda as secções desta página, à direita as páginas do site */}
          {sections.length > 0 && <span aria-hidden className="hidden h-4 w-px bg-line xl:block" />}
          {pages.map((p) => (
            <a key={p.slug} href={p.href} aria-current={p.slug === current ? "page" : undefined} className={pageClass(p.slug)}>
              {p.label}
            </a>
          ))}
        </nav>

        {/* Botão do menu no telemóvel */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu-telemovel"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className="-mr-2 p-2 font-mono text-xl leading-none md:hidden"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {/* Lista do menu no telemóvel (só aparece depois de carregar no ☰) */}
      {open && (
        <nav id="menu-telemovel" aria-label="Principal" className="border-t border-line px-6 py-4 font-mono text-sm md:hidden">
          <ul>
            {pages.map((p) => (
              <li key={p.slug}>
                <a
                  href={p.href}
                  onClick={() => setOpen(false)}
                  aria-current={p.slug === current ? "page" : undefined}
                  className={`block py-3 ${pageClass(p.slug)}`}
                >
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
          {sections.length > 0 && (
            <>
              <p className="mt-4 text-xs uppercase tracking-widest text-ink-soft">Nesta página</p>
              <ul className="mt-1">
                {sections.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} onClick={() => setOpen(false)} className="block py-3 text-ink-soft transition hover:text-rust">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
