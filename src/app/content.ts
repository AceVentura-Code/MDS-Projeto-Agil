export type Stage = {
  id: string;
  label: string;
  side: "dev" | "ops";
  summary: string;
  tools: string[];
};

export const stages: Stage[] = [
  { id: "plan", label: "Planear", side: "dev", summary: "Definir o que construir e porquê. Backlog, user stories e critérios de aceitação partilhados entre quem desenvolve e quem opera.", tools: ["Jira", "GitHub Issues", "Linear"] },
  { id: "code", label: "Codificar", side: "dev", summary: "Escrever código em pequenos incrementos, com controlo de versões e revisão por pares em cada alteração.", tools: ["Git", "Pull requests", "Trunk-based"] },
  { id: "build", label: "Compilar", side: "dev", summary: "Cada commit gera um artefacto reprodutível. Se compila na pipeline, compila em qualquer lado.", tools: ["GitHub Actions", "Docker", "Vite"] },
  { id: "test", label: "Testar", side: "dev", summary: "Testes automáticos correm a cada alteração. O feedback chega em minutos, não em semanas.", tools: ["Vitest", "Playwright", "SonarQube"] },
  { id: "release", label: "Lançar", side: "ops", summary: "O artefacto aprovado é versionado e fica pronto a ir para produção — a decisão passa a ser de negócio, não técnica.", tools: ["SemVer", "Changelogs", "Feature flags"] },
  { id: "deploy", label: "Implementar", side: "ops", summary: "Deploy automático e repetível, idealmente várias vezes por dia, com rollback em segundos.", tools: ["Netlify", "Argo CD", "Terraform"] },
  { id: "operate", label: "Operar", side: "ops", summary: "Manter o serviço disponível: escalar, aplicar patches e responder a incidentes sem drama.", tools: ["Kubernetes", "Runbooks", "On-call"] },
  { id: "monitor", label: "Monitorizar", side: "ops", summary: "Medir tudo o que importa. Métricas, logs e traces alimentam o próximo ciclo de planeamento.", tools: ["Prometheus", "Grafana", "OpenTelemetry"] },
];

export const practices = [
  { n: "01", title: "Integração contínua", body: "Juntar alterações ao ramo principal várias vezes por dia, validadas por uma pipeline automática." },
  { n: "02", title: "Entrega contínua", body: "Manter o software sempre num estado que pode ir para produção com um clique." },
  { n: "03", title: "Infraestrutura como código", body: "Servidores, redes e permissões descritos em ficheiros versionados, revistos como qualquer outro código." },
  { n: "04", title: "Observabilidade", body: "Conseguir responder a perguntas novas sobre o sistema sem ter de lançar código novo." },
  { n: "05", title: "Cultura sem culpa", body: "Post-mortems focados em sistemas e processos, não em pessoas. Errar é dado, não castigo." },
];

export const dora = [
  { metric: "Frequência de deploy", elite: "Várias vezes por dia" },
  { metric: "Lead time de alterações", elite: "Menos de 1 dia" },
  { metric: "Taxa de falha de alterações", elite: "≈ 5 %" },
  { metric: "Tempo de recuperação", elite: "Menos de 1 hora" },
];

export const platformLayers = [
  { name: "Equipas de produto", detail: "Consomem a plataforma em self-service", tone: "rust" },
  { name: "Portal do programador", detail: "Catálogo de serviços, templates, documentação", tone: "ink" },
  { name: "Golden paths", detail: "Caminhos pavimentados: CI/CD, observabilidade, segurança", tone: "ink" },
  { name: "Orquestração", detail: "APIs internas que abstraem a infraestrutura", tone: "ink" },
  { name: "Infraestrutura", detail: "Cloud, Kubernetes, bases de dados, redes", tone: "moss" },
] as const;

export const comparison = [
  { aspect: "Natureza", devops: "Cultura e conjunto de práticas", platform: "Disciplina que constrói um produto interno" },
  { aspect: "Foco", devops: "Colaboração entre dev e ops", platform: "Experiência do programador (DevEx)" },
  { aspect: "Resultado", devops: "Entregas rápidas e fiáveis", platform: "Plataforma interna (IDP) em self-service" },
  { aspect: "Cliente", devops: "O utilizador final", platform: "As equipas de desenvolvimento" },
  { aspect: "Risco que resolve", devops: "Silos e handoffs lentos", platform: "Sobrecarga cognitiva — “you build it, you run it” sem apoio" },
];

export const glossary = [
  { term: "CI/CD", def: "Integração e entrega/implementação contínuas." },
  { term: "IDP", def: "Internal Developer Platform — a plataforma interna que as equipas usam." },
  { term: "SLO", def: "Objetivo de nível de serviço, ex.: 99,5 % de pedidos abaixo de 300 ms." },
  { term: "GitOps", def: "O estado desejado do sistema vive no Git; um agente reconcilia a realidade." },
  { term: "Toil", def: "Trabalho manual, repetitivo e automatizável que não acrescenta valor duradouro." },
  { term: "Shift-left", def: "Trazer testes e segurança para o início do ciclo." },
];
