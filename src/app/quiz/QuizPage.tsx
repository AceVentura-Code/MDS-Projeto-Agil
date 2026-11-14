import Simulacao from "../simulacao/Simulacao";

export default function QuizPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="font-mono text-sm font-medium">
            dev<span className="text-rust">∞</span>ops<span className="text-ink-soft">/platform</span>
          </a>
          <a href="/" className="font-mono text-xs text-ink-soft transition hover:text-rust">
            ← Voltar ao guia
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <Simulacao index="Quiz — Simulação" standalone />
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
