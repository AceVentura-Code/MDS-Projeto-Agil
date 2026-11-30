import Section from "../components/Section";
import LoopGeneric from "../components/LoopGeneric";
import {devopsCicles, practices, benefits, phases} from "./devops"
import ExemploIterativo from "./devopsPipeLine";

// O cabeçalho (menu) e o rodapé são comuns a todas as páginas: estão no Site.tsx.
export default function DevOpsPage(){
    return(
        <>
            <main className="mx-auto max-w-6xl px-6 flex flex-col">
                <section className="grid gap-6 pt-20 pb-16 md:grid-cols-[10rem_1fr] md:pt-28">
                    <p className="font-mono text-xs text-rust">01 — Tema</p>
                    <div>
                        <h1 className="max-w-3xl text-5xl leading-[0.95] font-bold tracking-tight md:text-6xl">DevOps</h1>
                        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
                            Quase todo o software que usamos hoje é atualizado com frequência,
                            e por trás de cada atualização há equipas que precisam de trabalhar bem juntas.
                            DevOps é a forma de trabalhar que torna isso possível. Nesta página vais perceber o que é,
                            porque surgiu, como funciona na prática e que benefícios traz.
                        </p>
                    </div>
                </section>

                <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
                    <p className="font-mono text-xs text-rust">Explicação</p>
                    <ol className="max-w-3xl divide-y divide-line">
                        <li key={0} className="group grid grid-cols-[3rem_1fr] gap-4 py-8 first:pt-0">
                        <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">
                          {String(1).padStart(2, "0")}
                        </span>
                            <div>
                                <h2 className="text-2xl font-semibold">O que é DevOps</h2>
                                <p className="mt-3 leading-relaxed">DevOps junta duas áreas que tradicionalmente trabalhavam separadas:
                                    o desenvolvimento (Dev), que cria o software, e as operações (Ops), que o põem a funcionar e o mantêm estável.
                                    DevOps é uma forma de trabalhar em que quem faz o software e quem o opera colaboram,
                                    automatizam o que é repetitivo e entregam melhorias pequenas e frequentes.</p>
                            </div>
                        </li>
                        <li key={1} className="group grid grid-cols-[3rem_1fr] gap-4 py-8 first:pt-0">
                        <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">
                          {String(1 + 1).padStart(2, "0")}
                        </span>
                            <div>
                                <h2 className="text-2xl font-semibold">O que resolve</h2>
                                <p className="mt-3 leading-relaxed">
                                    Antes, os programadores queriam lançar novidades depressa, e as operações queriam evitar mudanças para manter tudo estável.
                                    Esta tensão criava atrasos e culpas mútuas.
                                    O DevOps surgiu para a resolver, promovendo colaboração, confiança e equipas multidisciplinares.</p>
                            </div>
                        </li>
                    </ol>
                </section>
                <Section id="ciclo" index="Ciclo" title="Oito etapas, sem fim." lead="O símbolo do infinito resume a ideia: desenvolvimento e operações alimentam-se mutuamente. Clica numa etapa.">
                    <LoopGeneric items={devopsCicles}
                                 leftLabel="DEV"
                                 rightLabel="OPS"/>
                </Section>

                <Section id="praticas" index="Práticas" title="Práticas Principais">
                    <div className="">
                        <ol className="divide-y divide-line">
                            {practices.map((p) => (
                                <li key={p.n} className="group grid grid-cols-[3rem_1fr] gap-4 py-6">
                                    <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">{p.n}</span>
                                    <div>
                                        <h3 className="text-xl font-semibold">{p.title}</h3>
                                        <p className="mt-1 text-ink-soft">{p.body}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </Section>
                <Section id="fases" index="Fase a fase" title="O que se faz em cada fase" lead="As mesmas seis fases da simulação, com as ideias que precisas de conhecer em cada uma.">
                    <div className="space-y-16">
                        {phases.map((ph, i) => (
                            <div key={ph.id} id={`fase-${ph.id}`} className="scroll-mt-24">
                                <p className="font-mono text-xs text-rust">{String(i + 1).padStart(2, "0")} — {ph.label}</p>
                                <p className="mt-2 max-w-2xl text-lg leading-relaxed text-ink-soft">{ph.lead}</p>
                                <ol className="mt-6 divide-y divide-line">
                                    {ph.concepts.map((c) => (
                                        <li key={c.title} className="py-6">
                                            <h3 className="text-xl font-semibold">{c.title}</h3>
                                            <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">{c.body}</p>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ))}
                    </div>
                </Section>
                <Section id="beneficios" index="Benefícios" title="Benefícios">
                    <div className="">
                        <ol className="divide-y divide-line">
                            {benefits.map((p) => (
                                <li key={p.n} className="group grid grid-cols-[3rem_1fr] gap-4 py-6">
                                    <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">{p.n}</span>
                                    <div>
                                        <h3 className="text-xl font-semibold">{p.title}</h3>
                                        <p className="mt-1 text-ink-soft">{p.body}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </Section>
                <ExemploIterativo/>
            </main>
        </>
    )
}