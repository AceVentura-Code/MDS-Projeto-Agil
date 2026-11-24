import { useEffect, useRef, useState } from "react";

type Tema = "light" | "dark";

// Mesma chave que o script de index.html (que escolhe o tema antes de pintar).
const CHAVE = "tema";
const COR_BARRA: Record<Tema, string> = { light: "#f4f1ea", dark: "#151412" };

const temaAtual = (): Tema => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function guardado(): Tema | null {
  try {
    const t = localStorage.getItem(CHAVE);
    return t === "dark" || t === "light" ? t : null;
  } catch {
    return null;
  }
}

function aplicar(tema: Tema) {
  document.documentElement.dataset.theme = tema;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", COR_BARRA[tema]);
}

/**
 * Botão do modo claro/escuro (canto do cabeçalho). A escolha fica guardada; sem escolha, segue o
 * sistema (e acompanha-o se mudar). Com View Transitions, o tema novo abre-se num círculo a partir
 * do botão (index.css, "Troca de tema"); com movimento reduzido muda logo.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [tema, setTema] = useState<Tema>(temaAtual);
  const botao = useRef<HTMLButtonElement>(null);

  // Sem escolha guardada, acompanha o tema do sistema.
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const seguir = () => {
      if (guardado()) return;
      const t: Tema = mq.matches ? "dark" : "light";
      aplicar(t);
      setTema(t);
    };
    mq.addEventListener("change", seguir);
    return () => mq.removeEventListener("change", seguir);
  }, []);

  function trocar() {
    const novo: Tema = tema === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      /* sem armazenamento (modo privado): muda só nesta visita */
    }
    const mudar = () => {
      aplicar(novo);
      setTema(novo);
    };

    const raiz = document.documentElement;
    const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduzido || !botao.current) {
      mudar();
      return;
    }
    // Centro do círculo no botão; o raio chega ao canto mais longe do ecrã.
    const r = botao.current.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    raiz.style.setProperty("--tema-x", `${x}px`);
    raiz.style.setProperty("--tema-y", `${y}px`);
    raiz.style.setProperty("--tema-r", `${raio}px`);
    raiz.classList.add("tema-a-mudar");
    const vt = document.startViewTransition(mudar);
    vt.finished.finally(() => raiz.classList.remove("tema-a-mudar"));
  }

  const escuro = tema === "dark";
  const rotulo = escuro ? "Mudar para modo claro" : "Mudar para modo escuro";

  return (
    <button
      ref={botao}
      type="button"
      onClick={trocar}
      aria-label={rotulo}
      title={rotulo}
      className={`group relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-[var(--dur-fast)] hover:border-rust hover:text-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust ${className}`}
    >
      {/* Sol (visível no escuro) e lua (visível no claro): trocam com rotação e fade. */}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={`absolute size-[18px] transition-[opacity,rotate,scale] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${
          escuro ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={`absolute size-[18px] transition-[opacity,rotate,scale] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${
          escuro ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
    </button>
  );
}
