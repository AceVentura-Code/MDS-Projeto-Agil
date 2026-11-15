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
| Cabeçalho e menu | `components/SiteHeader.tsx` | Já aparece em todas as páginas (`Site.tsx`). **Não** o pôr dentro das páginas. |
| Rodapé | `components/SiteFooter.tsx` | Já aparece em todas as páginas (`Site.tsx`). **Não** o pôr dentro das páginas. |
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

O site tem uma só entrada (`src/index.html`) e as páginas trocam sem recarregar (`src/app/router.tsx`).

1. Criar o componente da página, por exemplo `src/app/<nome>/<Nome>Page.tsx`. Devolve só o `<main className="mx-auto max-w-6xl px-6">…</main>`: o cabeçalho e o rodapé já são postos pelo `Site.tsx`.
2. Juntar uma entrada à lista `pages` de `src/app/routes.tsx` (endereço, texto do menu, título do separador, descrição e `render`). O menu atualiza-se sozinho.
3. Os links entre páginas são `<a href="/nome">` normais (sem `.html`); o router trata deles. Para ir a uma secção: `<a href="/devops#praticas">`.
4. Numa página de tema, seguir a `PlatformPage` (blocos, fontes e cartão "Próximo").

## 8. Mockups

Em `docs/design/mockups/`: página de tema no PC e no telemóvel e menu do telemóvel aberto (molde inicial do Sprint 1). Página inicial: a acrescentar.
