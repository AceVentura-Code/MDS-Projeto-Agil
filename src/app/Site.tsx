import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import { RouterProvider, useRouter } from "./router";
import { findPage } from "./routes";

// Estrutura comum a todas as páginas: cabeçalho, a página atual e rodapé.
// O cabeçalho e o rodapé ficam escritos só aqui; cada página só traz o seu <main>.

// Sem View Transitions (alguns browsers), a página nova entra com um fade curto em CSS.
const fallbackFade = typeof document !== "undefined" && !document.startViewTransition;

function CurrentPage() {
  const { location } = useRouter();
  const page = findPage(location.pathname);

  return (
    <>
      <SiteHeader current={page?.slug ?? ""} sections={page?.sections} />
      <div id="conteudo" key={location.pathname} className={`outline-none ${fallbackFade && location.key > 0 ? "page-enter" : ""}`}>
        {page ? page.render() : <NotFound />}
      </div>
      <SiteFooter />
    </>
  );
}

function NotFound() {
  return (
    <main className="mx-auto max-w-6xl px-6">
      <section className="grid gap-6 pt-20 pb-24 md:grid-cols-[10rem_1fr] md:pt-28">
        <p className="font-mono text-xs text-rust">404</p>
        <div>
          <h1 className="text-5xl leading-[0.95] font-bold tracking-tight md:text-6xl">Esta página não existe.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">O endereço pode estar errado ou a página pode ter mudado de sítio.</p>
          <a href="/" className="mt-8 inline-flex items-center gap-2 font-mono text-sm underline decoration-rust decoration-2 underline-offset-4 transition hover:gap-3">
            Voltar ao início <span aria-hidden>→</span>
          </a>
        </div>
      </section>
    </main>
  );
}

export default function Site() {
  return (
    <RouterProvider>
      <CurrentPage />
    </RouterProvider>
  );
}
