# DevOps: conteúdo da página

## Tema

Quase todo o software que usamos hoje é atualizado com frequência, e por trás de cada atualização há equipas que precisam de trabalhar bem juntas. DevOps é a forma de trabalhar que torna isso possível. Nesta página vais perceber o que é, porque surgiu, como funciona na prática e que benefícios traz.

## Explicação

### 01. O que é DevOps

DevOps junta duas áreas que tradicionalmente trabalhavam separadas: o desenvolvimento (Dev), que cria o software, e as operações (Ops), que o põem a funcionar e o mantêm estável. DevOps é uma forma de trabalhar em que quem faz o software e quem o opera colaboram, automatizam o que é repetitivo e entregam melhorias pequenas e frequentes.

### 02. O que resolve

Antes, os programadores queriam lançar novidades depressa, e as operações queriam evitar mudanças para manter tudo estável. Esta tensão criava atrasos e culpas mútuas. O DevOps surgiu para a resolver, promovendo colaboração, confiança e equipas multidisciplinares.

## Ciclo: oito etapas, sem fim

O símbolo do infinito resume a ideia: desenvolvimento e operações alimentam-se mutuamente. Clica numa etapa.

### Lado DEV

- **Planear.** Define-se o que vai ser feito e porquê: funcionalidades, correções e prioridades. As decisões usam o que se aprendeu em produção. *Ferramentas: Jira, Notion.*
- **Codificar.** Os programadores escrevem o código e guardam-no num repositório com controlo de versões, para que todos vejam o histórico e possam rever o trabalho uns dos outros. *Ferramentas: Git, GitHub.*
- **Construir.** O código é compilado e empacotado numa versão executável, de forma automática e sempre igual, a cada alteração enviada. *Ferramentas: Docker, Maven.*
- **Testar.** Testes automáticos verificam se a alteração funciona e se não estragou nada que já existia. Os erros são apanhados cedo, antes de chegarem aos utilizadores. *Ferramentas: Jest, Vitest.*

### Lado OPS

- **Lançar.** A versão que passou nos testes é aprovada e preparada para ser publicada, com um número de versão e tudo o que precisa para seguir para produção. *Ferramentas: GitHub Actions.*
- **Implementar.** A versão aprovada é instalada em produção e fica disponível para os utilizadores. Num pipeline maduro, este passo é automático e pode ser revertido se algo correr mal. *Ferramentas: Kubernetes.*
- **Operar.** A aplicação corre em produção. Cuida-se da infraestrutura, da estabilidade e da capacidade, em conjunto com quem programou. *Ferramentas: AWS.*
- **Monitorizar.** Recolhem-se dados sobre o desempenho e os erros, com alertas para os problemas. Esta informação volta ao planeamento e fecha o ciclo. *Ferramentas: Grafana, Prometheus.*

## Práticas principais

1. **Controlo de versões.** Todo o código fica registado, e é possível ver e desfazer alterações. [2]
2. **Integração contínua.** Cada alteração é testada automaticamente, para detetar erros cedo. [2]
3. **Entrega contínua.** O software passa pelas fases de teste e é publicado de forma automática e repetível. [2]
4. **Infraestrutura como código.** Servidores e ambientes são descritos em ficheiros, o que torna a configuração fácil de automatizar e de repetir. [2]
5. **Monitorização contínua.** Acompanha-se o sistema em produção para detetar problemas depressa. [2]

## Benefícios

1. **Entregas mais rápidas.** Entregas mais rápidas e mais frequentes, com menos risco por serem alterações pequenas.
2. **Melhor resposta.** Melhor resposta às necessidades dos clientes.
3. **Melhor desempenho.** Melhor desempenho de entrega associa-se a maior produtividade, maior satisfação e menos burnout. [3]

## Exemplo interativo

O componente mostra o percurso de uma alteração (código, testes, publicação, monitorização) com os controlos `git push`, "Esta alteração tem um erro", "Simular falha em produção" e "Recomeçar". Calcula a taxa de retrabalho, que é o número de correções não planeadas a dividir pelo número de publicações. [5]

## Erros comuns

1. **Achar que DevOps é uma ferramenta.** Instalar Jenkins, Docker ou Kubernetes não cria DevOps. A investigação DORA, independente de ferramentas e plataformas, mostra que uma cultura de cooperação e risco partilhado leva a melhores práticas de software. [4]
2. **Entregar depressa sem fiabilidade.** Publicar com frequência só melhora os resultados da organização quando o sistema em produção também é fiável. [4]
3. **Usar as métricas para avaliar pessoas.** Os indicadores descrevem o sistema de entrega, não o mérito individual. Quando passam a avaliar pessoas, há incentivo a manipulá-los (por exemplo, dividir publicações só para subir a frequência) e deixam de ser úteis.
4. **Procurar uma receita única.** Não existe uma definição única de DevOps na literatura. [1] As práticas e as ferramentas variam de organização para organização.

## Referências

[1] Leite, L., Rocha, C., Kon, F., Milojicic, D., & Meirelles, P. (2019). *A Survey of DevOps Concepts and Challenges*. ACM Computing Surveys, 52(6), Article 127. https://doi.org/10.1145/3359981

[2] Microsoft. (s.d.). *What is DevOps?* Consultado a 15 de novembro de 2026. https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-devops/

[3] DeBellis, D., & Harvey, N. (2023, 5 de outubro). *2023 State of DevOps Report: Culture is everything*. Google Cloud Blog. https://cloud.google.com/blog/products/devops-sre/announcing-the-2023-state-of-devops-report

[4] DORA. (2022). *Accelerate State of DevOps Report 2022*. Google Cloud. https://dora.dev/research/2022/dora-report/2022-dora-accelerate-state-of-devops-report.pdf

[5] Continuous Delivery Foundation. (2025, 16 de outubro). *DORA 5 metrics*. Consultado a 15 de novembro de 2026. https://cd.foundation/blog/2025/10/16/dora-5-metrics/