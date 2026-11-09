# Projeto Ágil — MDS (ISEC)

Página web interativa sobre **DevOps e Platform Engineering**, desenvolvida com Scrum.
A página corre no **Netlify** e inclui um **chatbot (BOTSchool.ai)** que responde a perguntas sobre o conteúdo.

Enunciado: [docs/enunciado.pdf](docs/enunciado.pdf)

## Equipa

| Nome | Número | Papel |
|------|--------|-------|
| Tiago Oliveira|        | Product Owner |
| Marco Portela |        | Scrum Master |
| João Ventura|        | Tech Lead |
| Miguel Cerqueira|        | Developer |
| João Oliveira |        | Developer |

## Links

- Site (Netlify): [https://mds-isec-devops.netlify.app/](https://mds-isec-devops.netlify.app/)
- Ferramenta de backlog / burndown: [Jira](https://isec-team-tpmds.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog)
- Chatbot (BOTSchool.ai): _por definir_
- Design Thinking (Miro, etc.): _por definir_

## Estrutura do repositório

```
src/              código da página web — React + TypeScript + Tailwind + Vite (base directory no Netlify)
chatbot/          fontes da base de conhecimento e perguntas de teste do chatbot
docs/
  enunciado.pdf
  design-thinking/  resultado da sessão de Design Thinking
  planeamento/      visão, objetivos, requisitos, release plan, regras, Definition of Done
  sprints/          um ficheiro por sprint (goal, backlog, burndown, review, retrospetiva)
  atas/             atas das daily scrums e outras reuniões
  uso-de-ia.md      registo das ferramentas de IA usadas e para quê
relatorio/        relatório final
apresentacao/     apresentação final (15 min + 5 min de discussão)
```

## Calendário

| Data | P1 — terça (2 sprints) | P2 — segunda (3 sprints) |
|------|------------------------|--------------------------|
| 27/out | Design Thinking, Release Planning, Sprint 1 Planning | — |
| 02/nov | — | Design Thinking · equipa e tema na Wiki |
| 03/nov | 1.º "dia" do Sprint 1 em aula | — |
| 09/nov | — | Release Planning, Sprint 1 Planning |
| 10/nov | Review + Retro S1, Planning S2 | — |
| 16/nov | — | Review + Retro S1, Planning S2 |
| 17/nov | Review + Retro S2, **apresentação final** | — |
| 23/nov | — | Review + Retro S2, Planning S3 |
| 30/nov | — | Review + Retro S3, **apresentação final** |

Cada sprint tem 3 "dias" de 2 horas. Há demo no fim de cada sprint.

## Entregáveis finais

- [ ] Resultado do Design Thinking
- [ ] Plano do projeto (objetivos, visão, requisitos gerais, release plan, regras, Definition of Done)
- [ ] Product backlog
- [ ] Sprint goals, sprint backlogs e burndown charts
- [ ] Atas das reviews e retrospetivas
- [ ] Produto (URL do Netlify)
- [ ] Relatório final
- [ ] Apresentação
- [ ] Link para a ferramenta de backlog

## Desenvolvimento local

```bash
cd src
npm install
npm run dev
```
