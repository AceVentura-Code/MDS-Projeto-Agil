import type { ReactNode } from "react";

type Props = { id: string; index: string; title: string; lead?: string; children: ReactNode };

export default function Section({ id, index, title, lead, children }: Props) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-line py-20 md:py-28">
      <div className="grid gap-6 md:grid-cols-[10rem_1fr]">
        <p className="font-mono text-xs text-rust">{index}</p>
        {/* min-w-0: deixa o conteúdo encolher; sem isto, a tabela "Comparar" alargava a página no telemóvel */}
        <div className="min-w-0">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">{title}</h2>
          {lead && <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">{lead}</p>}
          <div className="mt-12">{children}</div>
        </div>
      </div>
    </section>
  );
}
