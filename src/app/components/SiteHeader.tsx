import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { pages as sitePages } from "../routes";
import ThemeToggle from "./ThemeToggle";

const pages = sitePages.map((p) => ({ href: p.path, slug: p.slug, label: p.menuLabel }));

type Props = {
  sections?: { href: string; label: string }[];
};

export default function SiteHeader({ sections = [] }: Props) {
  const [open, setOpen] = useState(false);

  return (
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur [view-transition-name:site-header]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-mono text-sm font-medium">
            dev<span className="text-rust">∞</span>ops<span className="text-ink-soft">/platform</span>
          </Link>

          {/* Menu em ecrãs médios e grandes */}
          <nav aria-label="Principal" className="hidden items-center gap-6 font-mono text-sm whitespace-nowrap md:ml-auto md:flex">
            {sections.map((s) => (
                <Link key={s.href} to={s.href} className="hidden text-ink-soft transition hover:text-rust xl:inline">
                  {s.label}
                </Link>
            ))}
            {sections.length > 0 && <span aria-hidden className="hidden h-4 w-px bg-line xl:block" />}
            {pages.map((p) => (
                <Link
                    key={p.slug}
                    to={p.href}
                    activeProps={{ className: "text-rust transition" }}
                    inactiveProps={{ className: "text-ink transition hover:text-rust" }}
                >
                  {p.label}
                </Link>
            ))}
          </nav>

          {/* Canto direito: modo claro/escuro (sempre visível) e, no telemóvel, o botão do menu. */}
          <div className="flex items-center gap-2 md:ml-6">
            <ThemeToggle />
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="menu-telemovel"
                aria-label={open ? "Fechar menu" : "Abrir menu"}
                className="-mr-2 p-2 font-mono text-xl leading-none md:hidden press"
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Lista do menu no telemóvel */}
        {open && (
            <nav id="menu-telemovel" aria-label="Principal" className="menu-enter border-t border-line px-6 py-4 font-mono text-sm md:hidden">
              <ul>
                {pages.map((p) => (
                    <li key={p.slug}>
                      <Link
                          to={p.href}
                          onClick={() => setOpen(false)}
                          activeProps={{ className: "block py-3 text-rust" }}
                          inactiveProps={{ className: "block py-3 text-ink transition hover:text-rust active:text-rust" }}
                      >
                        {p.label}
                      </Link>
                    </li>
                ))}
              </ul>
              {sections.length > 0 && (
                  <>
                    <p className="mt-4 text-xs uppercase tracking-widest text-ink-soft">Nesta página</p>
                    <ul className="mt-1">
                      {sections.map((s) => (
                          <li key={s.href}>
                            <Link to={s.href} onClick={() => setOpen(false)} className="block py-3 text-ink-soft transition hover:text-rust active:text-rust">
                              {s.label}
                            </Link>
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