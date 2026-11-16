import type { LoopItem} from "../components/LoopGeneric"

export const  devopsCicles: LoopItem[] = [
    {
        id: "plan",
        label: "Planear",
        summary:
            "Define-se o que vai ser feito e porquê: funcionalidades, correções e prioridades. As decisões usam o que se aprendeu em produção.",
        side: "left",
        tools: ["Jira", "Notion"],
    },
    {
        id: "code",
        label: "Codificar",
        summary:
            "Os programadores escrevem o código e guardam-no num repositório com controlo de versões, para que todos vejam o histórico e possam rever o trabalho uns dos outros.",
        side: "left",
        tools: ["Git", "GitHub"],
    },
    {
        id: "build",
        label: "Construir",
        summary:
            "O código é compilado e empacotado numa versão executável, de forma automática e sempre igual, a cada alteração enviada.",
        side: "left",
        tools: ["Docker", "Maven"],
    },
    {
        id: "test",
        label: "Testar",
        summary:
            "Testes automáticos verificam se a alteração funciona e se não estragou nada que já existia. Os erros são apanhados cedo, antes de chegarem aos utilizadores.",
        side: "left",
        tools: ["Jest", "Vitest"],
    },
    {
        id: "release",
        label: "Lançar",
        summary:
            "A versão que passou nos testes é aprovada e preparada para ser publicada, com um número de versão e tudo o que precisa para seguir para produção.",
        side: "right",
        tools: ["GitHub Actions"],
    },
    {
        id: "deploy",
        label: "Implementar",
        summary:
            "A versão aprovada é instalada em produção e fica disponível para os utilizadores. Num pipeline maduro, este passo é automático e pode ser revertido se algo correr mal.",
        side: "right",
        tools: ["Kubernetes"],
    },
    {
        id: "operate",
        label: "Operar",
        summary:
            "A aplicação corre em produção. Cuida-se da infraestrutura, da estabilidade e da capacidade, em conjunto com quem programou.",
        side: "right",
        tools: ["AWS"],
    },
    {
        id: "monitor",
        label: "Monitorizar",
        summary:
            "Recolhem-se dados sobre o desempenho e os erros, com alertas para os problemas. Esta informação volta ao planeamento e fecha o ciclo.",
        side: "right",
        tools: ["Grafana", "Prometheus"],
    },
]

export const practices = [
    { n: "01", title: "Controlo de versões", body: "Todo o código fica registado, e é possível ver e desfazer alterações." },
    { n: "02", title: "Integração contínua", body: "Cada alteração é testada automaticamente, para detetar erros cedo." },
    { n: "03", title: "Entrega contínua", body: "O software passa pelas fases de teste e é publicado de forma automática e repetível." },
    { n: "04", title: "Infraestrutura como código", body: "Servidores e ambientes são descritos em ficheiros, o que torna a configuração fácil de automatizar e de repetir." },
    { n: "05", title: "Monitorização contínua", body: "Acompanha-se o sistema em produção para detetar problemas depressa." },
];

export const benefits = [
    { n: "01", title: "Entregas mais rápidas", body: "Entregas mais rápidas e mais frequentes, com menos risco por serem alterações pequenas." },
    { n: "02", title: "Melhor resposta", body: "Melhor resposta às necessidades dos clientes." },
    { n: "03", title: "Melhor Desempenho", body: "Melhor desempenho de entrega associa-se a maior produtividade, maior satisfação e menos burnout" },
];