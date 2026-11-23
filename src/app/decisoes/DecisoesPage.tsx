import SimulacaoPlataforma from "./SimulacaoPlataforma";

// O cabeçalho (menu) e o rodapé são comuns a todas as páginas: estão no Site.tsx.
// A simulação ocupa a largura toda: tem o seu próprio fundo e a sua própria grelha.
export default function DecisoesPage() {
  return (
    <main>
      <SimulacaoPlataforma />
    </main>
  );
}
