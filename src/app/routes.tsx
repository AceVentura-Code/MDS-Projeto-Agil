// Todas as páginas do site, num só sítio.
// Para acrescentar uma página: criar o componente e juntar uma entrada aqui.
// O menu (SiteHeader), o título do separador e o endereço saem desta lista.

export type Page = {
  /** Endereço da página, por exemplo "/devops". */
  path: string;
  /** Endereços antigos que continuam a abrir esta página (ex.: "/devops.html"). */
  aliases?: string[];
  /** Identificador usado pelo menu para marcar a página atual. */
  slug: string;
  /** Texto do link no menu. */
  menuLabel: string;
  /** Título do separador do browser. */
  title: string;
  /** Descrição para motores de busca e pré-visualizações. */
  description: string;
  /** Secções da própria página, mostradas no menu (só a página inicial usa). */
  sections?: { href: string; label: string }[];
};

export const pages: Page[] = [
  {
    path: "/",
    aliases: ["/index.html"],
    slug: "home",
    menuLabel: "Início",
    title: "DevOps & Platform Engineering",
    description: "Uma introdução direta a DevOps e Platform Engineering: o ciclo, as práticas e o papel das plataformas internas.",
  },
  {
    path: "/leaderboard",
    aliases: ["/leaderboard.html"],
    slug: "leaderboard",
    menuLabel: "Leaderboard",
    title: "Leaderboard · DevOps & Platform Engineering",
    description: "As melhores pontuações da simulação de pipeline.",
  },
  {
    path: "/devops",
    aliases: ["/devops.html"],
    slug: "devops",
    menuLabel: "DevOps",
    title: "DevOps · DevOps & Platform Engineering",
    description: "O que é DevOps: cultura, práticas e o ciclo de entrega contínua.",
  },
  {
    path: "/platform",
    aliases: ["/platform.html"],
    slug: "platform",
    menuLabel: "Plataforma & DORA",
    title: "Platform Engineering e DORA · DevOps & Platform Engineering",
    description: "Platform Engineering e métricas DORA: plataformas internas e como medir a entrega de software.",
  },
  {
    path: "/decisoes",
    slug: "decisoes",
    menuLabel: "Decisões",
    title: "Decisões de plataforma: simulação · DevOps & Platform Engineering",
    description:
      "Simulação interativa de Platform Engineering: faz de equipa de plataforma, toma decisões sobre autosserviço e boas práticas e vê as vantagens e os compromissos.",
    render: () => <DecisoesPage />,
  },
  {
    path: "/quiz",
    aliases: ["/quiz.html"],
    slug: "quiz",
    menuLabel: "Quiz →",
    title: "Quiz: simulação de pipeline · DevOps & Platform Engineering",
    description: "Quiz em forma de simulação: leva um commit por um pipeline DevOps até produção e vê as métricas DORA da tua execução.",
  },
];

const withoutTrailingSlash = (p: string) => (p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p);

/** A página de um endereço (aceita os endereços antigos), ou undefined se não existir. */
export function findPage(pathname: string) {
  const p = withoutTrailingSlash(pathname);
  return pages.find((page) => page.path === p || page.aliases?.includes(p));
}
