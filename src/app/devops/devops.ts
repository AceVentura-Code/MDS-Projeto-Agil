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
    { n: "01", title: "Controlo de versões", body: "Todo o código fica registado, e é possível ver quem mudou o quê e desfazer alterações. As alterações entram pouco a pouco, em pull requests revistos por outra pessoa." },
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

/** Uma ideia explicada dentro de uma fase do pipeline. */
export type Concept = { title: string; body: string };

/** As fases do pipeline, na mesma ordem e com os mesmos nomes da simulação (quiz). */
export type Phase = { id: string; label: string; lead: string; concepts: Concept[] };

export const phases: Phase[] = [
    {
        id: "commit",
        label: "Commit",
        lead: "Tudo começa quando alguém envia uma alteração. A forma como ela entra no ramo principal decide se o resto da equipa continua a trabalhar sem problemas.",
        concepts: [
            {
                title: "Alterações pequenas e revistas",
                body: "Cada alteração entra no ramo principal (main) através de um pull request: pequena, revista por outra pessoa e só junta com a pipeline verde. Juntar semanas de trabalho num único commit, sem revisão, é a forma mais fácil de deixar o main sem compilar para toda a equipa. Por isso o ramo principal é protegido: sem revisão e sem pipeline verde, não há merge.",
            },
            {
                title: "Controlo de versões e reverter",
                body: "Com o Git fica tudo registado: quem mudou o quê e quando. Se um commit parte o main, o primeiro passo é revertê-lo (git revert), voltando à versão que funcionava, e corrigir depois num ramo à parte, com revisão. Sem histórico não há forma rápida de ver o que mudou nem de voltar atrás.",
            },
            {
                title: "Integração contínua",
                body: "Integrar cada alteração no ramo principal e testá-la automaticamente logo a seguir é o que se chama integração contínua. Quanto mais vezes se integra, mais pequenas são as diferenças e mais fáceis os conflitos. Quem trabalha semanas num ramo isolado descobre os conflitos todos de uma vez, no fim, e o build pára. Por isso se integram alterações pequenas com frequência, com testes a cada push.",
            },
            {
                title: "Revisão de código",
                body: "A revisão apanha erros, mas serve também para espalhar o conhecimento do código pela equipa: quem revê passa a conhecer aquela parte. Sem ela, um módulo pode ter só uma pessoa que sabe mexer-lhe, e quando essa pessoa está ausente a equipa fica sem saber por onde começar. Rever todas as alterações em pull requests resolve isso.",
            },
            {
                title: "GitOps",
                body: "No GitOps, o estado desejado do sistema, isto é, a configuração, vive no Git. Um agente compara o sistema real com o repositório e acerta as diferenças. Qualquer mudança é um commit revisto, por isso fica registada e pode ser revertida. Uma mudança feita à mão no servidor não fica registada em lado nenhum e é apagada no deploy seguinte. A forma de corrigir é repor a configuração a partir do Git e passar a mudar tudo por pull request.",
            },
            {
                title: "Planear com dados de produção",
                body: "O planeamento do trabalho seguinte usa o que se aprendeu em produção: dados de utilização, erros e feedback de quem usa o produto. Planear só pelo plano do início do ano, pela opinião do chefe ou pelo que a concorrência acabou de lançar leva a gastar um sprint numa funcionalidade que quase ninguém usa, enquanto o problema que mais afeta os utilizadores fica por resolver.",
            },
        ],
    },
    {
        id: "build",
        label: "Build",
        lead: "O build transforma o código num artefacto pronto a correr. Deve ser automático, igual em todas as execuções e rápido.",
        concepts: [
            {
                title: "Um artefacto reprodutível",
                body: "O build compila e empacota o código num artefacto versionado, sempre pela pipeline e sempre da mesma forma. O mesmo artefacto passa por todas as fases até à produção, em vez de ser recompilado em cada ambiente. O clássico «na minha máquina funciona» resolve-se fixando as versões das dependências e compilando sempre na pipeline: nunca no portátil de alguém nem no servidor de produção.",
            },
            {
                title: "Build automático a cada alteração",
                body: "Um build feito à mão depende de alguém se lembrar de todos os passos, e basta um esquecido, como o ficheiro de configuração de produção, para o pacote sair diferente. Com o build na pipeline, ele corre a cada alteração enviada e é igual em todas as execuções. Pedir mais atenção a quem o faz não impede o erro de voltar; automatizar impede.",
            },
            {
                title: "Contentores",
                body: "Um contentor, como o Docker, junta a aplicação e as suas dependências, e por isso corre igual na pipeline, em staging e em produção, sem depender do que está instalado em cada servidor. Se em produção falta uma biblioteca que existia no build, a solução é empacotar a aplicação e as dependências num contentor criado pela pipeline, e não instalar a biblioteca à mão no servidor.",
            },
            {
                title: "Toil",
                body: "Toil é o trabalho manual e repetitivo que se podia automatizar e que não acrescenta valor duradouro, como gerar e copiar pacotes à mão todas as sextas, com um passo que de vez em quando se esquece. Não é o mesmo que dívida técnica nem que trabalho urgente fora de horas. A resposta do DevOps é automatizá-lo na pipeline, para correr sozinho e sempre igual, e libertar a equipa para o que acrescenta valor.",
            },
            {
                title: "Segredos",
                body: "Passwords e chaves de acesso não ficam no código nem num ficheiro do repositório, mesmo que ele seja privado. Ficam num gestor de segredos, e a pipeline recebe-os só quando corre. Se uma chave for publicada por engano, deve considerar-se comprometida: revoga-se, cria-se uma nova no gestor de segredos e remove-se do histórico. Apagar o ficheiro no commit seguinte não chega, porque o histórico continua lá.",
            },
            {
                title: "Um build rápido",
                body: "O feedback do build tem de chegar em minutos, para quem fez a alteração ainda se lembrar dela. Um build de duas horas faz as pessoas juntar alterações sem ver o resultado, e os erros acumulam-se. Resolve-se tornando o build mais rápido, com cache e testes em paralelo, e mantendo a regra de não juntar nada sem pipeline verde. Correr o build menos vezes ou só à noite agrava o problema.",
            },
        ],
    },
    {
        id: "test",
        label: "Test",
        lead: "Os testes automáticos são o travão da pipeline: nada segue para a fase seguinte enquanto houver testes a falhar.",
        concepts: [
            {
                title: "Testes a cada alteração",
                body: "Os testes correm na pipeline a cada alteração, antes de juntar ao ramo principal, e não só antes de um lançamento nem à mão no fim do sprint. Quando se encontra um bug, escreve-se um teste automático que o apanhe, e esse teste fica a correr na pipeline para o erro nunca mais passar despercebido.",
            },
            {
                title: "Shift-left",
                body: "Shift-left é trazer os testes e a segurança para o início do ciclo, porque quanto mais cedo se encontra um problema, mais barato é corrigi-lo. Uma verificação de segurança deixada para a véspera do lançamento pode obrigar a refazer semanas de trabalho. Por isso as verificações de segurança correm na pipeline a cada alteração, junto com os testes.",
            },
            {
                title: "Testes de regressão",
                body: "Os testes de regressão confirmam que uma alteração não partiu o que já funcionava. Uma correção que estraga o login é o exemplo típico. A solução é corrigir o problema e juntar um teste automático que verifique o login a cada alteração.",
            },
            {
                title: "Pipeline vermelha é um travão",
                body: "Se um teste falha, a alteração não avança até ele passar. Desativar ou apagar um teste para conseguir fazer merge só esconde o erro, que depois aparece mais à frente, por exemplo em staging. O que se faz é reativar o teste, corrigir o código e proteger o ramo, para que só aceite merges com a pipeline verde.",
            },
            {
                title: "Testes instáveis",
                body: "Um teste instável falha às vezes, sem razão aparente. Correr a pipeline outra vez até passar, ou ignorá-lo, faz a equipa deixar de acreditar na pipeline, e um erro verdadeiro acaba por passar por ser «mais um teste instável». O teste corrige-se, ou isola-se até estar corrigido, e a pipeline vermelha volta a ser tratada como uma paragem.",
            },
            {
                title: "A qualidade é de toda a equipa",
                body: "No DevOps a qualidade é responsabilidade partilhada: quem escreve o código escreve também os testes automáticos, ao mesmo tempo. A equipa de QA não recebe tudo no fim do sprint: ajuda a decidir o que testar e concentra-se no que é difícil de automatizar. Deixar os testes todos para o fim só faz os erros voltarem semanas depois.",
            },
        ],
    },
    {
        id: "staging",
        label: "Staging",
        lead: "Staging é o ensaio geral antes de chegar aos utilizadores.",
        concepts: [
            {
                title: "Para que serve",
                body: "Staging é um ambiente igual ao de produção (configuração, dados, migrações) onde se valida a alteração antes de a lançar. É lá que aparecem os problemas que os testes não apanham, como uma migração que parte o esquema da base de dados. Não é um passo opcional, e não serve para guardar backups nem para testar código por acabar. Se algo falha em staging, corrige-se a causa, valida-se outra vez e aprende-se com o incidente, sem procurar culpados.",
            },
            {
                title: "Ambientes realmente iguais",
                body: "Para staging e produção serem mesmo iguais, descrevem-se os dois em código (infraestrutura como código, por exemplo com Terraform) e criam-se sempre da mesma forma. Servidores configurados à mão, um a um, vão divergindo sem ninguém dar por isso, e é assim que se chega ao «em staging funcionou, em produção não». Copiar as definições à mão, com mais atenção, não resolve.",
            },
            {
                title: "Staging pronto na plataforma",
                body: "Numa empresa com plataforma interna, o ambiente de staging não se monta à mão nem se pede por ticket: vem do golden path, que já traz pipeline, staging e alertas. Um serviço que foi montado fora do caminho recomendado e chegou a produção sem staging nem alertas recria-se a partir do template da plataforma. Os golden paths estão explicados na página de Platform Engineering.",
            },
        ],
    },
    {
        id: "producao",
        label: "Produção",
        lead: "É aqui que o trabalho chega aos utilizadores. O objetivo é lançar com o menor risco possível e conseguir voltar atrás depressa.",
        concepts: [
            {
                title: "Lançar aos poucos",
                body: "A forma mais segura de lançar é aos poucos, com rollback automático preparado. Num canary, a versão nova vai primeiro para uma pequena parte dos utilizadores e só se alarga se tudo correr bem. Com feature flags, o código chega a produção desligado e liga-se quando se quiser. Lançar tudo de uma vez, mesmo de madrugada, faz um erro chegar a todos de uma vez.",
            },
            {
                title: "Rollback primeiro",
                body: "Quando um deploy corre mal, a primeira coisa a fazer é repor a última versão estável (rollback) e só depois investigar, já sem utilizadores afetados. Corrigir diretamente no servidor, esperar que o tráfego baixe ou investigar com o serviço ainda a falhar só prolonga o problema.",
            },
            {
                title: "Entregas pequenas e frequentes",
                body: "Publicar muitas vezes, em alterações pequenas, costuma ser mais seguro do que publicar raramente: cada alteração é fácil de testar e de reverter, e se algo falhar sabe-se logo qual foi. Um lançamento trimestral com 200 alterações torna impossível dizer qual delas causou o erro. A resposta é repor a versão anterior e passar a publicar alterações pequenas e frequentes.",
            },
            {
                title: "Deploy automático",
                body: "Num pipeline maduro o deploy é automático, repetível e fácil de reverter. Um deploy à mão pode parar a meio e deixar metade dos servidores com a versão nova e metade com a antiga. Primeiro repõe-se um estado consistente, a última versão estável, e depois automatiza-se o deploy na pipeline. Automatizar o caminho até produção também encurta o lead time: uma alteração pronta pode chegar a produção no próprio dia, em vez de esperar pelo dia de lançamento.",
            },
            {
                title: "Feature flags",
                body: "Uma feature flag liga ou desliga uma funcionalidade em produção sem fazer um novo deploy. A funcionalidade vai para produção desligada e liga-se para todos, ou só para alguns utilizadores. Se der erros, desliga-se em segundos, em vez de esperar por um deploy completo de uma hora. Por isso as funcionalidades novas devem ser lançadas atrás de uma flag.",
            },
            {
                title: "Post-mortem sem culpa",
                body: "Depois de uma falha, mesmo já resolvida, faz-se um post-mortem sem culpa: olha-se para o que, no sistema e no processo, deixou a falha acontecer, e saem ações concretas. Procurar um culpado, mudar a pessoa de equipa ou proibir deploys durante um mês faz com que ninguém conte o que viu, e a causa verdadeira fica por descobrir. Errar é informação, não castigo.",
            },
        ],
    },
    {
        id: "monitorizacao",
        label: "Monitorização",
        lead: "Depois do deploy é preciso saber, em poucos minutos, se está tudo bem, e ser avisado antes dos utilizadores.",
        concepts: [
            {
                title: "Observabilidade",
                body: "Observabilidade é saber o que se passa no sistema através de métricas, logs e traces. Depois de um deploy, não se confia em ninguém se queixar nem em abrir o site uma vez: usam-se métricas, logs e alertas ligados aos SLOs. Os dashboards mostram o estado, e os alertas avisam quando algo sai do esperado.",
            },
            {
                title: "SLO",
                body: "Um SLO (Service Level Objective, objetivo de nível de serviço) define o que é «estar bem» de forma mensurável, por exemplo 99,5 % dos pedidos abaixo de 300 ms. Sem ele, cada pessoa tem a sua opinião sobre o que é «lento demais», e os alertas disparam ao acaso. Define-se com a equipa de produto, e os alertas ligam-se a esse objetivo. Não se confunde com um contrato com o cliente, nem com um relatório.",
            },
            {
                title: "Depois de um incidente",
                body: "Um incidente deve transformar-se em melhoria: um alerta ligado ao SLO que o teria detetado mais cedo e um post-mortem sem culpa. Para recuperar mais depressa da próxima vez, ajudam alertas e dashboards ligados aos SLOs e um rollback simples. Fazer menos deploys, desligar alertas para haver menos ruído ou parar tudo até haver um relatório não ajudam. As métricas DORA, que medem a velocidade e a estabilidade da entrega, estão explicadas na página de Platform Engineering.",
            },
        ],
    },
];