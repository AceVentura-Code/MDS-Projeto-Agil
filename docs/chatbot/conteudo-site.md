# Conteúdo do site "DevOps & Platform Engineering"

Texto das páginas do site https://mds-isec-devops.netlify.app/, reunido para a base de conhecimento do chatbot (BOTSchool.ai). Cada secção indica a página onde o conteúdo aparece, para o bot poder encaminhar o visitante.

Páginas do site:

- Início: https://mds-isec-devops.netlify.app/
- DevOps: https://mds-isec-devops.netlify.app/devops
- Platform Engineering e DORA: https://mds-isec-devops.netlify.app/platform
- Quiz (simulação de pipeline): https://mds-isec-devops.netlify.app/quiz
- Decisões de plataforma (simulação "Sala da Plataforma"): https://mds-isec-devops.netlify.app/decisoes
- Leaderboard (melhores pontuações do quiz): https://mds-isec-devops.netlify.app/leaderboard

---

## 1. Página inicial

Página: https://mds-isec-devops.netlify.app/

### Ideia principal

Entregar software é um ciclo, não uma passagem. DevOps aproxima quem escreve código de quem o mantém a correr. Platform Engineering dá a essas pessoas as ferramentas para o fazerem sem reinventar tudo. E as métricas DORA mostram se está a resultar.

### Resumo de DevOps

DevOps junta o desenvolvimento (Dev), que cria o software, e as operações (Ops), que o mantêm a funcionar. Em vez de passarem o trabalho de uma equipa para a outra, colaboram do início ao fim. Três ideias principais:

- Colaboração: Dev e Ops partilham objetivos e a responsabilidade pelo que vai para produção.
- Automação: testes, builds e publicação acontecem sozinhos a cada alteração.
- Entregas pequenas: mudanças pequenas e frequentes são mais fáceis de testar e de desfazer.

### Resumo de Platform Engineering e DORA

Uma equipa de plataforma constrói ferramentas internas em self-service: os programadores criam, testam e publicam sem esperar por ninguém. As métricas DORA mostram se a entrega está a melhorar. As cinco métricas DORA:

- Frequência de deploy: quantas vezes se publica em produção.
- Lead time: tempo entre o commit e a produção.
- Taxa de falha: parte dos deploys que causa problemas.
- Tempo de recuperação: quanto demora a resolver uma falha.
- Retrabalho: deploys feitos só para corrigir problemas.

### História: do DevOps ao Platform Engineering

- 2008 — Agile Infrastructure: na conferência Agile 2008, em Toronto, Patrick Debois propõe aplicar as ideias ágeis também às operações. É aí que conhece Andrew Shafer, que defendia o mesmo. Fonte: P. Debois, "Agile Infrastructure and Operations", Agile 2008, Toronto.
- 2009 — Nasce o nome "DevOps": a Flickr mostra como faz mais de 10 deploys por dia com Dev e Ops a cooperar. Em outubro faz-se o primeiro DevOpsDays, em Ghent, na Bélgica, que dá nome ao movimento. Fonte: J. Allspaw e P. Hammond, "10+ Deploys per Day", Velocity 2009; DevOpsDays Ghent, 30–31 out. 2009.
- 2010 — Continuous Delivery: um livro explica como manter o software sempre pronto a publicar, com builds, testes e deploys automáticos. Fonte: J. Humble e D. Farley, Continuous Delivery, Addison-Wesley, 2010.
- 2013 — The Phoenix Project: um romance sobre uma empresa em crise torna as ideias do DevOps conhecidas também fora da área técnica. Fonte: G. Kim, K. Behr e G. Spafford, The Phoenix Project, IT Revolution, 2013.
- 2018 — Accelerate e as métricas DORA: com mais de 23 000 respostas a inquéritos, um livro mostra as quatro métricas que distinguem as equipas que entregam melhor. No fim do ano, a Google compra o DORA. Fonte: N. Forsgren, J. Humble e G. Kim, Accelerate, IT Revolution, 2018.
- 2019 — Team Topologies: um livro define a "equipa de plataforma", uma equipa que dá ferramentas às outras para que entreguem sem depender de ninguém. Fonte: M. Skelton e M. Pais, Team Topologies, IT Revolution, 2019.
- 2022 — Platform Engineering em destaque: a Gartner põe o Platform Engineering na lista das grandes tendências tecnológicas para 2023. Fonte: Gartner, Top 10 Strategic Technology Trends for 2023, 17 out. 2022.
- 2024 — Cinco métricas DORA: o relatório DORA junta a taxa de retrabalho às quatro métricas, para medir também quantas alterações servem só para corrigir problemas. Fonte: Google Cloud, Accelerate State of DevOps Report 2024.

### DevOps e Platform Engineering: concorrentes? Não, complementares

| Aspeto | DevOps | Platform Engineering |
|---|---|---|
| Natureza | Cultura e conjunto de práticas | Disciplina que constrói um produto interno |
| Foco | Colaboração entre dev e ops | Experiência do programador (DevEx) |
| Resultado | Entregas rápidas e fiáveis | Plataforma interna (IDP) em self-service |
| Cliente | O utilizador final | As equipas de desenvolvimento |
| Risco que resolve | Silos e handoffs lentos | Sobrecarga cognitiva ("you build it, you run it" sem apoio) |

### Glossário

- CI/CD: integração e entrega/implementação contínuas.
- IDP: Internal Developer Platform, a plataforma interna que as equipas usam.
- SLO: objetivo de nível de serviço, por exemplo 99,5 % de pedidos abaixo de 300 ms.
- GitOps: o estado desejado do sistema vive no Git; um agente reconcilia a realidade.
- Toil: trabalho manual, repetitivo e automatizável que não acrescenta valor duradouro.
- Shift-left: trazer testes e segurança para o início do ciclo.

---

## 2. Página DevOps

Página: https://mds-isec-devops.netlify.app/devops

### Introdução

Quase todo o software que usamos hoje é atualizado com frequência, e por trás de cada atualização há equipas que precisam de trabalhar bem juntas. DevOps é a forma de trabalhar que torna isso possível.

### O que é DevOps

DevOps junta duas áreas que tradicionalmente trabalhavam separadas: o desenvolvimento (Dev), que cria o software, e as operações (Ops), que o põem a funcionar e o mantêm estável. DevOps é uma forma de trabalhar em que quem faz o software e quem o opera colaboram, automatizam o que é repetitivo e entregam melhorias pequenas e frequentes.

### O que resolve

Antes, os programadores queriam lançar novidades depressa, e as operações queriam evitar mudanças para manter tudo estável. Esta tensão criava atrasos e culpas mútuas. O DevOps surgiu para a resolver, promovendo colaboração, confiança e equipas multidisciplinares.

### O ciclo DevOps: oito etapas, sem fim

O símbolo do infinito resume a ideia: desenvolvimento e operações alimentam-se mutuamente. Do lado Dev ficam as etapas Planear, Codificar, Construir e Testar; do lado Ops ficam Lançar, Implementar, Operar e Monitorizar.

1. Planear: define-se o que vai ser feito e porquê (funcionalidades, correções e prioridades). As decisões usam o que se aprendeu em produção. Ferramentas: Jira, Notion.
2. Codificar: os programadores escrevem o código e guardam-no num repositório com controlo de versões, para que todos vejam o histórico e possam rever o trabalho uns dos outros. Ferramentas: Git, GitHub.
3. Construir: o código é compilado e empacotado numa versão executável, de forma automática e sempre igual, a cada alteração enviada. Ferramentas: Docker, Maven.
4. Testar: testes automáticos verificam se a alteração funciona e se não estragou nada que já existia. Os erros são apanhados cedo, antes de chegarem aos utilizadores. Ferramentas: Jest, Vitest.
5. Lançar: a versão que passou nos testes é aprovada e preparada para ser publicada, com um número de versão e tudo o que precisa para seguir para produção. Ferramenta: GitHub Actions.
6. Implementar: a versão aprovada é instalada em produção e fica disponível para os utilizadores. Num pipeline maduro, este passo é automático e pode ser revertido se algo correr mal. Ferramenta: Kubernetes.
7. Operar: a aplicação corre em produção. Cuida-se da infraestrutura, da estabilidade e da capacidade, em conjunto com quem programou. Ferramenta: AWS.
8. Monitorizar: recolhem-se dados sobre o desempenho e os erros, com alertas para os problemas. Esta informação volta ao planeamento e fecha o ciclo. Ferramentas: Grafana, Prometheus.

### Práticas principais

1. Controlo de versões: todo o código fica registado, e é possível ver e desfazer alterações.
2. Integração contínua: cada alteração é testada automaticamente, para detetar erros cedo.
3. Entrega contínua: o software passa pelas fases de teste e é publicado de forma automática e repetível.
4. Infraestrutura como código: servidores e ambientes são descritos em ficheiros, o que torna a configuração fácil de automatizar e de repetir.
5. Monitorização contínua: acompanha-se o sistema em produção para detetar problemas depressa.

### Benefícios

1. Entregas mais rápidas: entregas mais rápidas e mais frequentes, com menos risco por serem alterações pequenas.
2. Melhor resposta: melhor resposta às necessidades dos clientes.
3. Melhor desempenho: melhor desempenho de entrega associa-se a maior produtividade, maior satisfação e menos burnout.

### Exemplo interativo (pipeline)

A página tem um exemplo interativo com quatro fases: Código (commit no Git), Testes (automáticos), Publicação (automática) e Monitorização (em produção). O visitante faz "git push" de uma alteração:

- Se a alteração tiver um erro, um teste falha e a alteração não é publicada. O erro é visto antes de chegar aos utilizadores.
- Se os testes passarem, a alteração é publicada sem passos manuais e a monitorização mostra que está tudo normal. Dev e Ops veem os mesmos dados.
- Pode simular-se uma falha em produção: as Operações veem o alerta e partilham os registos com o Dev, que prepara uma correção e a publica pelo mesmo percurso.
- Uma correção destas conta como retrabalho, porque é uma publicação não planeada. A taxa de retrabalho é o número de correções não planeadas a dividir pelo número de publicações.

---

## 3. Página Platform Engineering e métricas DORA

Página: https://mds-isec-devops.netlify.app/platform

### Introdução

Quando uma equipa cresce, entregar software deixa de ser só escrever código: é preciso infraestrutura, pipelines, segurança e monitorização. Platform Engineering é a resposta a esse problema, e as métricas DORA são a forma mais usada de perceber se a entrega está a melhorar.

### O problema: autonomia tem um custo

As equipas ganharam autonomia com o DevOps, mas passaram a ter de saber de tudo ao mesmo tempo. A ideia de "you build it, you run it" pôs as equipas a construir e também a operar o que fazem. Foi um avanço, mas um programador que queira pôr um serviço em produção pode ter de saber de contentores, Kubernetes, pipelines, segredos, monitorização, segurança e custos de cloud.

A esta quantidade de coisas que uma equipa tem de ter na cabeça chama-se carga cognitiva. O livro Team Topologies, de Skelton e Pais, propõe baixá-la com uma equipa cuja missão é oferecer serviços internos que as outras equipas usam.

Sem plataforma:

- Cada equipa monta a sua infraestrutura e os seus pipelines.
- Um serviço novo exige tickets e dias de espera.
- O conhecimento fica preso em poucas pessoas.
- A segurança é verificada no fim.

Com plataforma:

- As equipas usam blocos prontos, seguros e documentados.
- Um serviço novo cria-se a partir de um template, em minutos.
- O conhecimento está na plataforma e na documentação.
- A segurança vem incluída por defeito.

### O que é Platform Engineering

Uma equipa constrói a plataforma interna para que as outras entreguem software sem terem de ser especialistas em tudo.

Platform Engineering é a disciplina de desenhar e manter uma plataforma interna de desenvolvimento: ferramentas, serviços e automações em self-service que as equipas de produto usam para construir, testar, publicar e acompanhar o seu software.

Não substitui o DevOps. Mantém a sua cultura de colaboração, automação e feedback rápido, e junta-lhe uma equipa dedicada a tornar o caminho mais fácil.

DevOps:

- É uma cultura e um conjunto de práticas.
- A responsabilidade é partilhada por todas as equipas.
- Diz o que fazer: automatizar, medir, partilhar.

Platform Engineering:

- É uma forma de pôr essas práticas à disposição de todos.
- Uma equipa dedicada constrói e mantém a plataforma.
- Entrega um produto que as outras equipas escolhem usar.

### A plataforma interna (IDP)

Uma Internal Developer Platform (IDP) junta várias ferramentas numa interface simples. Uma IDP não é uma ferramenta única: é a combinação de várias, ligadas entre si e expostas de forma simples. O programador só vê a camada de cima. O resto é trabalho da equipa de plataforma.

Camadas de uma IDP, de cima para baixo:

1. Portal e catálogo: encontrar serviços, donos, documentação e templates. Exemplos: Backstage, Port.
2. Templates e APIs: transformar um pedido, como criar um serviço, em passos concretos, sempre pelo mesmo caminho. Exemplos: templates de serviço, APIs internas.
3. CI/CD e GitOps: construir, testar e entregar alterações. Exemplos: GitHub Actions, GitLab CI, Argo CD.
4. Infraestrutura como código: criar recursos de forma repetível. Exemplos: Terraform, OpenTofu, Crossplane.
5. Execução: onde as aplicações correm. Exemplos: Kubernetes, serviços geridos de cloud.

O programador só interage com a camada de cima. A observabilidade e a segurança atravessam todas as camadas.

### Golden paths

Um golden path é a forma recomendada e suportada de fazer uma tarefa comum, como criar um serviço ou publicar uma API. É o caminho mais fácil e, ao mesmo tempo, o certo: já traz pipeline, monitorização e verificações de segurança.

Quem tiver um caso especial pode sair do caminho, mas passa a manter o que escolheu. É isto que mantém o caminho comum atrativo.

Exemplo ilustrativo (o comando é inventado, só mostra a ideia): `platform create service --template node-api --name pagamentos` cria o repositório, configura o pipeline de CI/CD, cria o ambiente de staging e liga dashboards e alertas.

### A plataforma como produto

Se ninguém a quiser usar, a plataforma falhou, por muito boa que seja tecnicamente. Os utilizadores da plataforma são os programadores da própria organização, e podem sempre contorná-la se ela não ajudar. Por isso a equipa de plataforma trabalha como uma equipa de produto: fala com quem a usa, define prioridades pelas dores mais frequentes, começa por um golden path e cresce a partir daí, e mede a adoção.

Boas práticas:

- Ouvir as equipas antes de construir.
- Começar pequeno e entregar valor cedo.
- Medir a adoção e a satisfação.
- Aproveitar soluções abertas maduras.

Más práticas (a evitar):

- Mudar o nome à equipa de operações e manter a fila de tickets.
- Impor a plataforma sem ouvir quem a vai usar.
- Construir tudo de raiz.
- Confundir entregar funcionalidades com dar valor.

Exemplo real, Backstage: o Spotify criou uma plataforma interna para as suas equipas encontrarem serviços, documentação e templates num só sítio. A ferramenta, chamada Backstage, foi publicada como código aberto em 2020 e hoje é um projeto da CNCF usado por muitas outras organizações. Nasceu de um problema real dos programadores e evoluiu com o uso.

### Métricas DORA

Cinco indicadores que mostram a velocidade e a estabilidade com que uma equipa entrega software. O DORA (DevOps Research and Assessment, hoje parte da Google Cloud) estuda o que distingue as equipas que entregam bem. As métricas olham para duas coisas: a velocidade da entrega e a estabilidade do que se entrega.

1. Frequência de deploy — com que frequência se publica em produção. Conta quantas vezes por dia, semana ou mês o código chega aos utilizadores. Publicar muitas vezes, em pequenas alterações, costuma ser mais seguro do que publicar raramente em grandes pacotes. Exemplo: uma equipa que publica várias vezes por dia está numa situação muito diferente de uma que publica uma vez por trimestre.
2. Lead time — quanto tempo vai do commit à produção. Mede o tempo entre o código ser escrito e estar a funcionar para os utilizadores. Tempos curtos significam feedback rápido. Exemplo: uma correção feita na segunda-feira que só chega a produção na sexta tem um lead time de quatro dias.
3. Taxa de falha — que percentagem de deploys causa problemas. É o número de deploys que exigem rollback ou correção urgente a dividir pelo total de deploys. Exemplo: 2 falhas em 10 deploys dão uma taxa de falha de 20 %.
4. Tempo de recuperação — quanto demora a repor o serviço. Mede o tempo entre uma falha em produção e o serviço voltar ao normal. Falhar acontece; o que conta é recuperar depressa. Exemplo: um erro às 10h00 resolvido às 10h45 teve uma recuperação de 45 minutos.
5. Retrabalho — que percentagem de deploys não estava planeada. Conta os deploys feitos só para corrigir problemas em produção. Mostra trabalho que não acrescenta valor e que as outras métricas podem esconder. Exemplo: 3 correções urgentes em 10 deploys dão uma taxa de retrabalho de 30 %.

Eram quatro, agora são cinco: durante anos falou-se nas quatro métricas DORA. Entretanto o tempo médio de recuperação passou a chamar-se tempo de recuperação de deploys falhados e foi acrescentada a taxa de retrabalho. Ainda se vê o modelo antigo em muitos materiais.

A página tem uma calculadora DORA: o visitante indica os deploys em produção, os deploys que falharam, as correções não planeadas, o lead time e o tempo de recuperação, e vê o nível de cada métrica (Baixo, Médio, Alto ou Elite).

Como usar as métricas:

- Fazer: acompanhar a evolução de uma equipa ao longo do tempo; medir por aplicação ou serviço; olhar para as cinco em conjunto.
- Evitar: comparar equipas diferentes entre si; transformar uma métrica num objetivo individual; acelerar à custa de mais falhas.

### Plataforma e métricas

Uma boa plataforma pode melhorar as métricas, mas o efeito não é automático. Como a plataforma pode ajudar:

- Pipelines prontos e automáticos levam a mais deploys e a um lead time mais curto.
- Testes e verificações de segurança no caminho padrão levam a menos falhas e menos retrabalho.
- Monitorização e rollback simples levam a uma recuperação mais rápida.

Não é automático: uma plataforma mal pensada pode ter o efeito contrário (mais passagens entre equipas, mais burocracia e mais tempo à espera). Por isso a plataforma tem de resolver problemas reais de quem a usa, e não só existir.

Medir a própria plataforma: as métricas DORA mostram o resultado nas equipas. Para saber se a plataforma está a ser útil, mede-se também a adoção (quantas equipas usam os golden paths), o tempo até ao primeiro deploy de um programador novo e a satisfação de quem a usa. Se a adoção sobe e as métricas DORA não se mexem, há algo a investigar.

### Em resumo

- Platform Engineering não substitui o DevOps: dá às equipas uma plataforma interna em self-service.
- Um golden path é o caminho recomendado, pronto e seguro, mas opcional.
- As métricas DORA são cinco: frequência de deploy, lead time, taxa de falha, tempo de recuperação e retrabalho.
- Uma boa plataforma pode melhorar as métricas, mas só se for tratada como produto.
- As métricas servem para acompanhar a evolução de uma equipa, não para comparar ou avaliar pessoas.

---

## 4. Quiz: simulação de pipeline

Página: https://mds-isec-devops.netlify.app/quiz

O quiz é uma simulação: o visitante leva um commit por um pipeline DevOps até produção e, no fim, vê as métricas DORA da sua execução.

Como funciona:

1. O commit passa por seis fases: Commit, Build, Test, Staging, Produção e Monitorização. Cada fase é uma pergunta.
2. Há 45 segundos para responder a cada pergunta de fase.
3. Se a resposta estiver certa, a fase passa a verde e o pipeline avança.
4. Se estiver errada, ou se o tempo acabar, abre-se um incidente. Para continuar é preciso acertar numa pergunta de recuperação, que não tem limite de tempo.
5. Durante o jogo não se veem pontos. No fim aparece a pontuação e as métricas DORA da execução. Uma fase certa à primeira dá 1000 pontos, mais até 500 por rapidez e um bónus por fases certas seguidas. Uma fase falhada só vale a recuperação: 300 pontos se acertar à primeira, 200 com uma tentativa errada, 100 com duas e 0 se só acertar na última opção. O máximo são 10 500 pontos.
6. No fim, o visitante pode escrever o seu nome e entrar no leaderboard com a pontuação que fez.

---

## 5. Decisões de plataforma: simulação "Sala da Plataforma"

Página: https://mds-isec-devops.netlify.app/decisoes

Uma simulação de Platform Engineering. O visitante faz de equipa de plataforma e toma decisões sobre autosserviço e boas práticas. Ao contrário do quiz, não há respostas certas ou erradas nas decisões: cada opção tem vantagens e compromissos.

### O cenário

A Lume é uma empresa de software com 8 equipas de desenvolvimento. Cada equipa monta a sua infraestrutura e os seus pipelines à sua maneira. Criar um serviço novo demora semanas, e o conhecimento está preso em poucas pessoas. O visitante faz parte da nova equipa de plataforma: 4 pessoas cuja missão é dar às outras equipas uma plataforma interna que lhes facilite o trabalho.

### Como funciona o turno

1. 4 decisões, sem limite de tempo. Cada opção tem vantagens e compromissos e mexe nos três indicadores.
2. 3 incidentes entre as decisões. Há 20 segundos para escolher o que fazer.
3. 3 marcas de confiança das equipas. Perde-se uma numa decisão arriscada ou num incidente mal resolvido. Sem confiança, o turno acaba.

### Os três indicadores (de 0 a 100, começam em 40)

- Experiência do developer: quão fácil e rápido é para as equipas criar, testar e publicar o seu software.
- Segurança e consistência: quanto os serviços seguem as mesmas práticas de segurança, documentação e monitorização.
- Capacidade da equipa de plataforma: quanto tempo sobra à equipa de plataforma para melhorar a plataforma, em vez de apagar fogos.

### As decisões e o que ensinam

1. Uma equipa quer começar uma aplicação nova. Opções: tratar de tudo a pedido, criar um template de serviço em autosserviço, ou dar acesso à cloud e um guia escrito. Lição: um template em autosserviço (golden path) responde a um pedido e a todos os seguintes.
2. O que pôr na plataforma a seguir? Escolhem-se três opções entre ambientes de teste a pedido, portal com catálogo de serviços, bases de dados e filas a pedido, gestão de segredos no pipeline, um orquestrador de contentores feito pela equipa e um formulário de pedidos. Lição: o autosserviço certo é o que resolve as dores mais frequentes das equipas, e não o que é mais interessante de construir.
3. Segurança, documentação e monitorização para todos. Opções: checklist obrigatória com aprovação manual, incluir tudo por defeito no golden path, ou um guia de boas práticas ao critério de cada equipa. Lição: as boas práticas funcionam melhor quando vêm incluídas no caminho mais fácil do que quando são uma barreira no fim.
4. Três meses depois, só 3 das 8 equipas usam a plataforma. Opções: tornar a plataforma obrigatória, ouvir as equipas que não a usam, ou acrescentar mais funcionalidades. Lição: uma plataforma é um produto, adota-se por ser útil e não por ser obrigatória.

### Os incidentes e o que ensinam

- O pipeline partilhado parou. A ação certa é reverter a alteração ao template e avisar no canal. Lição: quando a plataforma falha, a equipa de plataforma repõe o serviço primeiro e comunica com quem a usa.
- Uma chave de acesso foi publicada. A ação certa é revogar a chave, criar uma nova no cofre de segredos e avisar a equipa. Lição: segredos não vão para o código; uma chave publicada revoga-se e substitui-se, e a plataforma deve dar um cofre para as guardar.
- Um deploy partiu os Pagamentos. A ação certa é fazer rollback e, depois, um post-mortem sem culpa. Lição: um rollback simples e um post-mortem sem culpa encurtam o tempo de recuperação, uma das métricas DORA.

### O resultado final

No fim aparece um retrato da plataforma: "Uma plataforma tratada como produto" (quase todas as decisões boas e nenhuma arriscada), "Uma plataforma em construção", "Uma plataforma que ainda atrapalha" (duas ou mais decisões arriscadas) ou "As equipas deixaram de confiar na plataforma" (se o turno acabar sem confiança).

Aprendizagens mostradas no fim, seja qual for o percurso:

- Uma plataforma interna dá às equipas autosserviço: criam, testam e publicam sem esperar por ninguém.
- Um golden path é o caminho recomendado, pronto e seguro. Funciona porque é o mais fácil, e não porque é obrigatório.
- Segurança, documentação e monitorização resultam melhor incluídas por defeito do que como barreira no fim.
- A plataforma é um produto e os developers são os seus utilizadores: ouve-se primeiro, começa-se pequeno e mede-se a adoção.
- Todas as decisões têm compromissos. Uma boa equipa de plataforma sabe o que ganha e o que perde em cada uma.

---

## 6. Leaderboard

Página: https://mds-isec-devops.netlify.app/leaderboard

Mostra as melhores pontuações do quiz (simulação de pipeline), da maior para a menor. Para entrar no leaderboard, o visitante joga o quiz e, no fim, escreve o seu nome. As pontuações mudam sempre que alguém joga, por isso o assistente não sabe quem está em primeiro: para isso é preciso abrir a página do leaderboard.

---

## 7. Fontes usadas pela equipa

- Leite, L., Rocha, C., Kon, F., Milojicic, D., & Meirelles, P. (2019). A Survey of DevOps Concepts and Challenges. ACM Computing Surveys, 52(6), Article 127. https://doi.org/10.1145/3359981
- Microsoft. What is DevOps? https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-devops/
- DeBellis, D., & Harvey, N. (2023). 2023 State of DevOps Report: Culture is everything. Google Cloud Blog. https://cloud.google.com/blog/products/devops-sre/announcing-the-2023-state-of-devops-report
- DORA (2022). Accelerate State of DevOps Report 2022. https://dora.dev/research/2022/dora-report/2022-dora-accelerate-state-of-devops-report.pdf
- Continuous Delivery Foundation (2025). DORA 5 metrics. https://cd.foundation/blog/2025/10/16/dora-5-metrics/
- Forsgren, N., Humble, J., & Kim, G. (2018). Accelerate. IT Revolution.
- Humble, J., & Farley, D. (2010). Continuous Delivery. Addison-Wesley.
- Kim, G., Behr, K., & Spafford, G. (2013). The Phoenix Project. IT Revolution.
- Skelton, M., & Pais, M. (2019). Team Topologies. IT Revolution.
- Gartner (2022). Top 10 Strategic Technology Trends for 2023.
- Google Cloud (2024). Accelerate State of DevOps Report 2024.
