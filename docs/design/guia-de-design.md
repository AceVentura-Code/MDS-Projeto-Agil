# Guia de design

Regras visuais do site, para todas as páginas ficarem iguais. Story: **SCRUM-19**.
Os valores vivem em `src/app/index.css` (bloco `@theme`); este guia explica **quando** usar cada um.

## 1. Ideia geral

- Ar de **guia técnico**: fundo de papel, texto escuro, uma só cor de destaque.
- O **ferrugem** é a única cor que chama a atenção: só para o que importa (números, página atual, links de ação).
- A letra **mono** liga o visual ao tema (código, terminal, pipelines).
- Pouca decoração: o conteúdo e as partes interativas são o centro.

## 2. Cores

| Token (Tailwind) | Valor | Para quê | Contraste no `paper` |
|---|---|---|---|
| `paper` | `#f4f1ea` | Fundo das páginas | — |
| `paper-2` | `#ebe6db` | Fundo de cartões ao passar o rato, caixas suaves | — |
| `ink` | `#1c1b19` | Texto principal, títulos, links de páginas, caixas escuras | 15,3 : 1 ✅ |
| `ink-soft` | `#57534b` | Texto secundário, etiquetas, links de secções | 6,8 : 1 ✅ |
| `line` | `#d6d0c2` | Linhas e bordas (nunca texto) | — |
| `rust` | `#c4572f` | Destaque: números, página atual, sublinhados, setas | **3,9 : 1 ⚠️** |
| `moss` | `#5f7a52` | Estados de "sucesso" na simulação | 4,2 : 1 ⚠️ |

**Regras**
- Texto pequeno precisa de pelo menos **4,5 : 1** (WCAG AA). Títulos grandes precisam de 3 : 1.
- `rust` atual falha em texto pequeno. **Proposta (à espera do grupo):** escurecer para `#a8441f` → 5,3 : 1 no `paper` e 4,8 : 1 no `paper-2`.
- `moss` só como fundo ou em elementos grandes, nunca em texto pequeno.
- Texto claro em caixa escura: `text-paper` sobre `bg-ink` (15,3 : 1).
- Não acrescentar cores novas sem atualizar esta tabela.

## 3. Letras

| Letra | Onde | Classe |
|---|---|---|
| **Bricolage Grotesque** | Títulos e texto corrido | `font-sans` (é a predefinida) |
| **JetBrains Mono** | Etiquetas, números, menu, botões de texto | `font-mono` |

Carregadas do Google Fonts no `<head>` de cada `.html` (copiar de `index.html` ao criar uma página nova).

**Tamanhos usados**

| Elemento | Classes |
|---|---|
| Título principal da página | `text-5xl md:text-6xl font-bold tracking-tight` (página inicial: até `md:text-7xl`) |
| Título de secção | `text-4xl md:text-5xl font-semibold tracking-tight` |
| Título de bloco ou cartão | `text-2xl font-semibold` |
| Texto corrido | tamanho base (16px), `leading-relaxed` |
| Introdução | `text-lg leading-relaxed text-ink-soft` |
| Etiqueta (ex.: "01 — Ciclo", "Fontes") | `font-mono text-xs text-rust` |
| Etiqueta em maiúsculas (ex.: "Por onde começar") | `font-mono text-xs uppercase tracking-widest text-ink-soft` |
| Menu | `font-mono text-sm` |

## 4. Layout

- **Largura máxima:** `max-w-6xl` (1152px), centrada, com `px-6` nos lados. É de propósito: linhas de texto curtas leem-se melhor.
- **Grelha das secções:** `md:grid-cols-[10rem_1fr]`, com a etiqueta à esquerda e o conteúdo à direita (`Section.tsx` e `TopicPage.tsx`).
- **Espaço entre secções:** `py-16` a `py-28`, separadas por `border-t border-line`.
- **Larguras de ecrã:**

| Ecrã | Largura | Menu |
|---|---|---|
| Telemóvel | < 768px | botão ☰ |
| Tablet / portátil | 768–1279px (`md`) | só as páginas |
| PC | ≥ 1280px (`xl`) | secções \| páginas |

- Testar sempre em **375px**, **800px** e **1280px**: nada pode fazer scroll para os lados.

## 5. Componentes

| Componente | Ficheiro | Uso |
|---|---|---|
| **Cabeçalho e menu** | `components/SiteHeader.tsx` | Em todas as páginas: `<SiteHeader current="devops" />`. Na página inicial também recebe `sections`. Para acrescentar uma página ao menu, juntá-la à lista `pages`. |
| **Secção** | `components/Section.tsx` | Secções da página inicial: etiqueta, título, introdução e conteúdo. |
| **Página de tema** | `components/TopicPage.tsx` | Molde das páginas DevOps e Platform & DORA. O texto vem de `content/*.ts`. |
| **Cartão-link** | `App.tsx` ("Por onde começar") | `rounded-lg border border-line p-8`; ao passar o rato `hover:border-rust hover:bg-paper-2`. |
| **Bloco numerado** | `TopicPage.tsx` | Número mono `01`, `02`… à esquerda e texto à direita (como as "Práticas"). |
| **Caixa escura** | `TopicPage.tsx` ("Exemplo real") | `rounded-lg bg-ink p-8 text-paper`, para destacar. |
| **Link de ação** | "Saber mais →", "Explorar o ciclo ↓" | `font-mono text-sm underline decoration-rust decoration-2 underline-offset-4`; a seta afasta-se ao passar o rato (`hover:gap-3`). |
| **Próximo** | `TopicPage.tsx` | Cartão no fim de cada tema para o passo seguinte (lista `nextPage`). |
| **Comparação** | `App.tsx` ("Comparar") | Tabela no PC; cartões no telemóvel. |

## 6. Movimento

Os tempos e curvas das animações estão em `src/app/index.css` (`--ease-out`, `--dur-base`, …) e são usados pela simulação.
Regras: animações curtas (menos de 300ms), nada a piscar mais de 5 segundos.

## 7. Acessibilidade (verificar em cada página)

- [ ] Contraste do texto ≥ 4,5 : 1 (ver tabela das cores)
- [ ] `lang="pt-PT"` e `<title>` próprio no `.html`
- [ ] Um só `<h1>` por página
- [ ] Página atual marcada no menu (`aria-current="page"`)
- [ ] Botões com nome (ex.: ☰ tem `aria-label`)
- [ ] Zonas de toque no telemóvel com ≥ 44px de altura
- [ ] Setas e símbolos decorativos com `aria-hidden`

## 8. Como criar uma página nova

1. Criar `src/<nome>.html` (copiar `devops.html` e mudar o título, a descrição e o caminho do script).
2. Criar `src/app/<nome>/main.tsx`.
3. Juntar a página ao `input` do `src/vite.config.ts`.
4. Juntar a página à lista `pages` do `SiteHeader.tsx`.
5. Usar `<SiteHeader current="<nome>" />` no topo.

Se for uma página de tema, basta criar `content/<nome>.ts` e usar `<TopicPage topic={...} />` no `main.tsx`.

## 9. Mockups

Screenshots das páginas em PC e telemóvel: `docs/design/mockups/`.
- Página de tema no PC: `mockups/tema-pc.png`
- Página de tema no telemóvel: `mockups/tema-telemovel.png`
- Menu do telemóvel aberto: `mockups/menu-telemovel.png`
- Página inicial: a acrescentar depois da decisão do grupo sobre a reorganização

