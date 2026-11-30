import DoraCalculator from "../components/DoraCalculator";
import type {ReactNode} from "react";

export enum BlockType {
    Text = "text",
    Compare = "compare",
    Layers = "layers",
    Flow = "flow",
    Tabs = "tabs",
    Code = "code",
    Stats = "stats",
    Callout = "callout",
    Recap = "recap",
    Sources = "sources",
    Custom = "custom"
}

export type CompareSide = { title: string, points: string[] };

export type Block = { type: BlockType.Text, paragraphs: string[], heading?: string }
    | { type: BlockType.Compare, left: CompareSide, right: CompareSide, emphasis?: "left" | "right", heading?: string }
    | { type: BlockType.Layers, layers: { name: string, role: string, examples?: string }[], caption?: string, heading?: string }
    | { type: BlockType.Flow, items: { from: string, to: string }[], heading?: string }
    | { type: BlockType.Tabs, items: { label: string, title: string, body: string, example: string }[], heading?: string }
    | { type: BlockType.Code, code: string, output?: string, title?: string, heading?: string }
    | { type: BlockType.Stats, items: { value: string, label: string, source?: string }[], heading?: string }
    | { type: BlockType.Callout, tone: "note" | "warning" | "story", body: string, title?: string }
    | { type: BlockType.Recap, items: string[], title?: string }
    | { type: BlockType.Sources, items: { label: string, url?: string }[], heading?: string }
    | { type: BlockType.Custom, content: ReactNode };

export type Section = {
    id: string,
    title: string,
    lead: string,
    blocks: Block[],
};

export type Lesson = {
    slug: string,
    index: string,
    title: string,
    intro: string,
    sections: Section[],
    next?: { href: string, label: string },
};

export const platform: Lesson = {
    slug: "platform",
    index: "02",
    title: "Platform Engineering e métricas DORA",
    intro:
        "Quando uma equipa cresce, entregar software deixa de ser só escrever código: é preciso infraestrutura, pipelines, segurança e monitorização. Platform Engineering é a resposta a esse problema, e as métricas DORA são a forma mais usada de perceber se a entrega está a melhorar.",

    sections: [
        {
            id: "problema",
            title: "O problema",
            lead: "As equipas ganharam autonomia com o DevOps, mas passaram a ter de saber de tudo ao mesmo tempo.",
            blocks: [
                {
                    type: BlockType.Text,
                    heading: "Autonomia tem um custo",
                    paragraphs: [
                        "A ideia de «you build it, you run it» pôs as equipas a construir e também a operar o que fazem. Foi um avanço, mas um programador que queira pôr um serviço em produção pode ter de saber de contentores, Kubernetes, pipelines, segredos, monitorização, segurança e custos de cloud.",
                        "A esta quantidade de coisas que uma equipa tem de ter na cabeça chama-se carga cognitiva. O livro Team Topologies, de Skelton e Pais, propõe baixá-la com uma equipa cuja missão é oferecer serviços internos que as outras equipas usam.",
                    ],
                },
                {
                    type: BlockType.Compare,
                    heading: "Antes e depois",
                    left: {
                        title: "Sem plataforma",
                        points: [
                            "Cada equipa monta a sua infraestrutura e os seus pipelines.",
                            "Um serviço novo exige tickets e dias de espera.",
                            "O conhecimento fica preso em poucas pessoas.",
                            "A segurança é verificada no fim.",
                        ],
                    },
                    right: {
                        title: "Com plataforma",
                        points: [
                            "As equipas usam blocos prontos, seguros e documentados.",
                            "Um serviço novo cria-se a partir de um template, em minutos.",
                            "O conhecimento está na plataforma e na documentação.",
                            "A segurança vem incluída por defeito.",
                        ],
                    },
                },
            ],
        },

        {
            id: "platform-engineering",
            title: "O que é Platform Engineering",
            lead: "Uma equipa constrói a plataforma interna para que as outras entreguem software sem terem de ser especialistas em tudo.",
            blocks: [
                {
                    type: BlockType.Text,
                    heading: "Definição",
                    paragraphs: [
                        "Platform Engineering é a disciplina de desenhar e manter uma plataforma interna de desenvolvimento: ferramentas, serviços e automações em self-service que as equipas de produto usam para construir, testar, publicar e acompanhar o seu software.",
                        "Não substitui o DevOps. Mantém a sua cultura de colaboração, automação e feedback rápido, e junta-lhe uma equipa dedicada a tornar o caminho mais fácil.",
                    ],
                },
                {
                    type: BlockType.Compare,
                    heading: "DevOps e Platform Engineering",
                    left: {
                        title: "DevOps",
                        points: [
                            "É uma cultura e um conjunto de práticas.",
                            "A responsabilidade é partilhada por todas as equipas.",
                            "Diz o que fazer: automatizar, medir, partilhar.",
                        ],
                    },
                    right: {
                        title: "Platform Engineering",
                        points: [
                            "É uma forma de pôr essas práticas à disposição de todos.",
                            "Uma equipa dedicada constrói e mantém a plataforma.",
                            "Entrega um produto que as outras equipas escolhem usar.",
                        ],
                    },
                },
            ],
        },

        {
            id: "idp",
            title: "A plataforma interna",
            lead: "Uma Internal Developer Platform (IDP) junta várias ferramentas numa interface simples.",
            blocks: [
                {
                    type: BlockType.Text,
                    paragraphs: [
                        "Uma IDP não é uma ferramenta única. É a combinação de várias, ligadas entre si e expostas de forma simples. O programador só vê a camada de cima. O resto é trabalho da equipa de plataforma.",
                    ],
                },
                {
                    type: BlockType.Layers,
                    layers: [
                        {
                            name: "Portal e catálogo",
                            role: "Encontrar serviços, donos, documentação e templates.",
                            examples: "Backstage, Port",
                        },
                        {
                            name: "Templates e APIs",
                            role: "Transformar um pedido, como criar um serviço, em passos concretos, sempre pelo mesmo caminho.",
                            examples: "Templates de serviço, APIs internas",
                        },
                        {
                            name: "CI/CD e GitOps",
                            role: "Construir, testar e entregar alterações.",
                            examples: "GitHub Actions, GitLab CI, Argo CD",
                        },
                        {
                            name: "Infraestrutura como código",
                            role: "Criar recursos de forma repetível.",
                            examples: "Terraform, OpenTofu, Crossplane",
                        },
                        {
                            name: "Execução",
                            role: "Onde as aplicações correm.",
                            examples: "Kubernetes, serviços geridos de cloud",
                        },
                    ],
                    caption:
                        "O programador só interage com a camada de cima. A observabilidade e a segurança atravessam todas as camadas.",
                },
                {
                    type: BlockType.Text,
                    heading: "Golden paths",
                    paragraphs: [
                        "Um golden path é a forma recomendada e suportada de fazer uma tarefa comum, como criar um serviço ou publicar uma API. É o caminho mais fácil e, ao mesmo tempo, o certo: já traz pipeline, monitorização e verificações de segurança.",
                        "Quem tiver um caso especial pode sair do caminho, mas passa a manter o que escolheu. É isto que mantém o caminho comum atrativo.",
                    ],
                },
                {
                    type: BlockType.Code,
                    title: "Ilustrativo: o comando é inventado, só mostra a ideia",
                    code: "platform create service --template node-api --name pagamentos",
                    output: `✔ repositório criado
✔ pipeline de CI/CD configurado
✔ ambiente de staging criado
✔ dashboards e alertas ligados`,
                },
            ],
        },

        {
            id: "produto",
            title: "A plataforma como produto",
            lead: "Se ninguém a quiser usar, a plataforma falhou, por muito boa que seja tecnicamente.",
            blocks: [
                {
                    type: BlockType.Text,
                    paragraphs: [
                        "Os utilizadores da plataforma são os programadores da própria organização, e podem sempre contorná-la se ela não ajudar. Por isso a equipa de plataforma trabalha como uma equipa de produto: fala com quem a usa, define prioridades pelas dores mais frequentes, começa por um golden path e cresce a partir daí, e mede a adoção.",
                    ],
                },
                {
                    type: BlockType.Compare,
                    heading: "Boas e más práticas",
                    emphasis: "left",
                    left: {
                        title: "Faz",
                        points: [
                            "Ouvir as equipas antes de construir.",
                            "Começar pequeno e entregar valor cedo.",
                            "Medir a adoção e a satisfação.",
                            "Aproveitar soluções abertas maduras.",
                        ],
                    },
                    right: {
                        title: "Evita",
                        points: [
                            "Mudar o nome à equipa de operações e manter a fila de tickets.",
                            "Impor a plataforma sem ouvir quem a vai usar.",
                            "Construir tudo de raiz.",
                            "Confundir entregar funcionalidades com dar valor.",
                        ],
                    },
                },
                {
                    type: BlockType.Callout,
                    tone: "story",
                    title: "Exemplo real: Backstage",
                    body: "O Spotify criou uma plataforma interna para as suas equipas encontrarem serviços, documentação e templates num só sítio. A ferramenta, chamada Backstage, foi publicada como código aberto em 2020 e hoje é um projeto da CNCF usado por muitas outras organizações. Nasceu de um problema real dos programadores e evoluiu com o uso.",
                },
            ],
        },

        {
            id: "dora",
            title: "Métricas DORA",
            lead: "Cinco indicadores que mostram a velocidade e a estabilidade com que uma equipa entrega software.",
            blocks: [
                {
                    type: BlockType.Text,
                    paragraphs: [
                        "O DORA (DevOps Research and Assessment, hoje parte da Google Cloud) estuda o que distingue as equipas que entregam bem. As métricas olham para duas coisas: a velocidade da entrega e a estabilidade do que se entrega.",
                    ],
                },
                {
                    type: BlockType.Tabs,
                    heading: "As cinco métricas",
                    items: [
                        {
                            label: "Frequência de deploy",
                            title: "Com que frequência se publica em produção",
                            body: "Conta quantas vezes por dia, semana ou mês o código chega aos utilizadores. Publicar muitas vezes, em pequenas alterações, costuma ser mais seguro do que publicar raramente em grandes pacotes.",
                            example:
                                "Uma equipa que publica várias vezes por dia está numa situação muito diferente de uma que publica uma vez por trimestre.",
                        },
                        {
                            label: "Lead time",
                            title: "Quanto tempo vai do commit à produção",
                            body: "Mede o tempo entre o código ser escrito e estar a funcionar para os utilizadores. Tempos curtos significam feedback rápido.",
                            example:
                                "Uma correção feita na segunda-feira que só chega a produção na sexta tem um lead time de quatro dias.",
                        },
                        {
                            label: "Taxa de falha",
                            title: "Que percentagem de deploys causa problemas",
                            body: "É o número de deploys que exigem rollback ou correção urgente a dividir pelo total de deploys.",
                            example: "2 falhas em 10 deploys dão uma taxa de falha de 20%.",
                        },
                        {
                            label: "Tempo de recuperação",
                            title: "Quanto demora a repor o serviço",
                            body: "Mede o tempo entre uma falha em produção e o serviço voltar ao normal. Falhar acontece; o que conta é recuperar depressa.",
                            example: "Um erro às 10h00 resolvido às 10h45 teve uma recuperação de 45 minutos.",
                        },
                        {
                            label: "Retrabalho",
                            title: "Que percentagem de deploys não estava planeada",
                            body: "Conta os deploys feitos só para corrigir problemas em produção. Mostra trabalho que não acrescenta valor e que as outras métricas podem esconder.",
                            example: "3 correções urgentes em 10 deploys dão uma taxa de retrabalho de 30%.",
                        },
                    ],
                },
                {
                    type: BlockType.Callout,
                    tone: "note",
                    title: "Eram quatro, agora são cinco",
                    body: "Durante anos falou-se nas quatro métricas DORA. Entretanto o tempo médio de recuperação passou a chamar-se tempo de recuperação de deploys falhados e foi acrescentada a taxa de retrabalho. Ainda vais ver o modelo antigo em muitos materiais.",
                },
                { type: BlockType.Custom, content: <DoraCalculator /> },
                {
                    type: BlockType.Compare,
                    heading: "Como usar as métricas",
                    emphasis: "left",
                    left: {
                        title: "Faz",
                        points: [
                            "Acompanhar a evolução de uma equipa ao longo do tempo.",
                            "Medir por aplicação ou serviço.",
                            "Olhar para as cinco em conjunto.",
                        ],
                    },
                    right: {
                        title: "Evita",
                        points: [
                            "Comparar equipas diferentes entre si.",
                            "Transformar uma métrica num objetivo individual.",
                            "Acelerar à custa de mais falhas.",
                        ],
                    },
                },
                {
                    type: BlockType.Text,
                    heading: "Quando as métricas pioram",
                    paragraphs: [
                        "Se muitos deploys falham ou são correções urgentes, a resposta não é fazer menos deploys nem deixar de contar os que falham: isso só faz a métrica parecer melhor. Reforçam-se os testes e as verificações no caminho até produção e lançam-se alterações mais pequenas.",
                        "Se a taxa de retrabalho é alta, o primeiro passo é perceber de onde vêm as correções e travá-las mais cedo na pipeline, com mais testes e revisão nesse ponto. Misturar as correções com funcionalidades novas, para não se notarem, esconde o problema. Acelerar ainda mais, para compensar, também não resolve.",
                        "A taxa de falha e o retrabalho olham-se sempre com a frequência e o lead time: velocidade e estabilidade têm de subir juntas.",
                    ],
                },
            ],
        },

        {
            id: "impacto",
            title: "Plataforma e métricas",
            lead: "Uma boa plataforma pode melhorar as métricas, mas o efeito não é automático.",
            blocks: [
                {
                    type: BlockType.Flow,
                    heading: "Como a plataforma pode ajudar",
                    items: [
                        { from: "Pipelines prontos e automáticos", to: "Mais deploys e lead time mais curto" },
                        {
                            from: "Testes e verificações de segurança no caminho padrão",
                            to: "Menos falhas e menos retrabalho",
                        },
                        { from: "Monitorização e rollback simples", to: "Recuperação mais rápida" },
                    ],
                },
                {
                    type: BlockType.Callout,
                    tone: "warning",
                    title: "Não é automático",
                    body: "Uma plataforma mal pensada pode ter o efeito contrário: mais passagens entre equipas, mais burocracia e mais tempo à espera. Por isso a plataforma tem de resolver problemas reais de quem a usa, e não só existir.",
                },
                {
                    type: BlockType.Text,
                    heading: "Medir a própria plataforma",
                    paragraphs: [
                        "As métricas DORA mostram o resultado nas equipas. Para saber se a plataforma está a ser útil, mede também a adoção (quantas equipas usam os golden paths), o tempo até ao primeiro deploy de um programador novo e a satisfação de quem a usa.",
                        "Se a adoção sobe e as métricas DORA não se mexem, há algo a investigar.",
                    ],
                },
            ],
        },

        {
            id: "resumo",
            title: "Em resumo",
            lead: "O essencial desta lição.",
            blocks: [
                {
                    type: BlockType.Recap,
                    items: [
                        "Platform Engineering não substitui o DevOps: dá às equipas uma plataforma interna em self-service.",
                        "Um golden path é o caminho recomendado, pronto e seguro, mas opcional.",
                        "As métricas DORA são cinco: frequência de deploy, lead time, taxa de falha, tempo de recuperação e retrabalho.",
                        "Uma boa plataforma pode melhorar as métricas, mas só se for tratada como produto.",
                        "As métricas servem para acompanhar a evolução de uma equipa, não para comparar ou avaliar pessoas.",
                    ],
                },
            ],
        },
    ],

    next: { href: "/decisoes", label: "Simulação: decide como uma equipa de plataforma" },
};