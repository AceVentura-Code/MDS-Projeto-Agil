import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { findPage } from "./routes";

// Router mínimo, sem dependências: troca de página sem recarregar o site.
// Os links continuam a ser <a href="/devops"> normais: este ficheiro apanha os cliques
// em links internos e mostra a página certa, com uma transição suave.

type Location = {
  pathname: string;
  hash: string;
  /** Muda a cada navegação, para os efeitos de scroll e foco saberem que houve troca. */
  key: number;
  /** Posição a repor quando se volta atrás no browser. */
  restoreY?: number;
};

type Router = { location: Location; navigate: (href: string) => void };

const RouterContext = createContext<Router | null>(null);

export function useRouter() {
  const router = useContext(RouterContext);
  if (!router) throw new Error("useRouter tem de estar dentro de <RouterProvider>");
  return router;
}

/** Endereço "oficial": troca "/devops.html" por "/devops". Páginas desconhecidas ficam como estão (mostram o 404). */
function canonical(pathname: string) {
  return findPage(pathname)?.path ?? pathname;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Corre a troca de página dentro de uma View Transition, quando o browser a suporta. */
function withTransition(update: () => void) {
  if (!document.startViewTransition || reducedMotion()) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}

/** Link interno que esta app consegue mostrar sem recarregar? */
function internalUrl(anchor: HTMLAnchorElement, event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null; // abrir noutro separador, etc.
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download") || anchor.getAttribute("rel")?.includes("external")) return null;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  // Ficheiros (imagens, PDFs, …) abrem normalmente; só .html e endereços sem extensão são páginas.
  const last = url.pathname.split("/").pop() ?? "";
  if (last.includes(".") && !last.endsWith(".html")) return null;
  return url;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location>(() => ({
    pathname: canonical(window.location.pathname),
    hash: window.location.hash,
    key: 0,
  }));
  const keyRef = useRef(0);

  const navigate = (href: string) => {
    const url = new URL(href, window.location.href);
    const pathname = canonical(url.pathname);

    // Mesmo sítio: só um salto dentro da página (ou voltar ao topo), sem trocar de página.
    if (pathname === location.pathname) {
      if (url.hash) {
        history.pushState(history.state, "", pathname + url.hash);
        document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({ block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? "instant" : "smooth" });
      }
      return;
    }

    // Guarda onde estava, para o botão "voltar" repor a posição.
    history.replaceState({ ...history.state, y: window.scrollY }, "");
    history.pushState({ y: 0 }, "", pathname + url.search + url.hash);
    keyRef.current += 1;
    const next = { pathname, hash: url.hash, key: keyRef.current };
    withTransition(() => setLocation(next));
  };

  // Cliques em qualquer <a> interno (menu, cartões, "Próximo", …).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const url = internalUrl(anchor, event);
      if (!url) return;
      // Âncora na própria página (ex.: "#glossario"): o browser trata disso.
      if (canonical(url.pathname) === location.pathname && url.hash) return;
      event.preventDefault();
      navigate(url.href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  });

  // Botões "voltar" e "avançar" do browser.
  useEffect(() => {
    history.scrollRestoration = "manual";
    const onPop = (event: PopStateEvent) => {
      keyRef.current += 1;
      const next = {
        pathname: canonical(window.location.pathname),
        hash: window.location.hash,
        key: keyRef.current,
        restoreY: typeof event.state?.y === "number" ? event.state.y : 0,
      };
      withTransition(() => setLocation(next));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Endereço antigo (ex.: /devops.html): mostra-se o novo na barra, sem recarregar.
  useEffect(() => {
    if (window.location.pathname !== location.pathname && findPage(window.location.pathname)) {
      history.replaceState(history.state, "", location.pathname + window.location.search + window.location.hash);
    }
  }, [location.pathname]);

  // Depois de cada troca: scroll para o sítio certo, antes de o browser pintar.
  useLayoutEffect(() => {
    if (location.key === 0) return; // primeira visita: o browser trata do scroll
    if (location.hash) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start", behavior: "instant" });
    } else {
      window.scrollTo({ top: location.restoreY ?? 0, behavior: "instant" });
    }
  }, [location.key, location.hash, location.restoreY]);

  // Título do separador e descrição de cada página.
  useEffect(() => {
    const page = findPage(location.pathname);
    document.title = page?.title ?? "Página não encontrada · DevOps & Platform Engineering";
    document.querySelector('meta[name="description"]')?.setAttribute("content", page?.description ?? "");
  }, [location.pathname]);

  // Leitores de ecrã e teclado: depois de trocar de página, o foco vai para o título da nova página.
  useEffect(() => {
    if (location.key === 0) return;
    const content = document.getElementById("conteudo");
    const heading = content?.querySelector("h1");
    const target = heading ?? content;
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [location.key]);

  return <RouterContext.Provider value={{ location, navigate }}>{children}</RouterContext.Provider>;
}
