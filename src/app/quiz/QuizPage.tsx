import Simulacao from "../simulacao/Simulacao";

// O cabeçalho (menu) e o rodapé são comuns a todas as páginas: estão no Site.tsx.
export default function QuizPage() {
  return (
    <main className="mx-auto max-w-6xl px-6">
      <Simulacao index="Quiz — Simulação" standalone />
    </main>
  );
}
