# Guia de design

Regras visuais para todas as páginas ficarem iguais (SCRUM-19). As cores e letras estão em `src/app/index.css`.

## 1. Ideia geral

Ar de guia técnico: fundo de papel, texto escuro e **uma só cor de destaque**, o laranja (`rust`). A letra mono liga o visual ao tema (código, terminal).

## 2. Cores

| Token | Valor | Para quê | Contraste |
|---|---|---|---|
| `paper` / `paper-2` | `#f4f1ea` / `#ebe6db` | Fundo / cartões e caixas suaves | — |
| `ink` | `#1c1b19` | Texto principal e títulos | 15,3 : 1 ✅ |
| `ink-soft` | `#57534b` | Texto secundário e etiquetas | 6,8 : 1 ✅ |
| `line` | `#d6d0c2` | Linhas e bordas | — |
| `rust` | `#c4572f` | Destaque: números, página atual, links de ação | 3,9 : 1 ⚠️ |
| `moss` | `#5f7a52` | Estados de "sucesso" na simulação | 4,2 : 1 ⚠️ |

- `rust` e `moss` só em etiquetas curtas, números e destaques, **nunca em parágrafos** (texto pequeno precisa de 4,5 : 1).
- Não usar cores fora desta tabela (ex.: `emerald`, `blue` do Tailwind).

## 3. Letras

- **Bricolage Grotesque** (`font-sans`): títulos e texto.
- **JetBrains Mono** (`font-mono`): etiquetas, números e menu.

## 4. Layout

- Largura máxima `max-w-6xl` com `px-6`, centrada.
- Testar sempre em **375px**, **800px** e **1280px**: nada pode fazer scroll para os lados.

## 5. Componentes

| Componente | Ficheiro | Uso |
|---|---|---|
| Cabeçalho e menu | `components/SiteHeader.tsx` | **Obrigatório.** `<SiteHeader current="devops" />` no topo; não copiar o `<header>` à mão. |
| Rodapé | copiar de `App.tsx` | **Obrigatório** no fim de cada página. |
| Secção | `components/Section.tsx` | Etiqueta à esquerda, título e conteúdo. |
| Blocos de conteúdo | `components/BlockRenderer.tsx` | Páginas de tema: texto, comparação, separadores, fontes, … (ver `platform/platform.tsx`). |
| Linha do tempo | `components/Timeline.tsx` | Página inicial, secção "História". |
| Link de ação | — | `font-mono text-sm underline decoration-rust decoration-2 underline-offset-4` |

## 6. Acessibilidade

- [ ] Contraste do texto ≥ 4,5 : 1
- [ ] Um só `<h1>` por página
- [ ] Página atual marcada no menu (o `SiteHeader` já faz)
- [ ] Sem scroll para os lados no telemóvel

## 7. Como criar uma página nova

1. Criar `src/<nome>.html` (copiar `devops.html` e mudar o título, a descrição e o caminho do script).
2. Criar `src/app/<nome>/main.tsx`.
3. Juntar a página ao `input` do `src/vite.config.ts`.
4. Juntar a página à lista `pages` do `SiteHeader.tsx`.
5. Usar o `SiteHeader` no topo e o rodapé no fim. Numa página de tema, seguir a `PlatformPage` (blocos, fontes e cartão "Próximo").

## 8. Mockups

Em `docs/design/mockups/`: página de tema no PC e no telemóvel e menu do telemóvel aberto (molde inicial do Sprint 1). Página inicial: a acrescentar.
