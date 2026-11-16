// Rodapé comum a todas as páginas (mostrado pelo Site.tsx; as páginas não o repetem).
export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-8 font-mono text-xs text-ink-soft">
        <span>Projeto Ágil · MDS · ISEC</span>
        <span>React · TypeScript · Tailwind · Vite</span>
      </div>
    </footer>
  );
}
