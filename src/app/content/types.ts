// Formato de cada página de tema. Os ficheiros desta pasta seguem este molde.
export type Block = {
  heading: string; // subtítulo do bloco
  body: string; // texto do bloco
};

export type Topic = {
  slug: string; // nome da página: "devops" → /devops.html
  index: string; // número da secção, ex.: "01"
  title: string; // título da página
  intro: string; // frase de introdução
  blocks: Block[]; // blocos de explicação
  example?: string; // exemplo real (opcional)
  sources: string[]; // fontes usadas
};