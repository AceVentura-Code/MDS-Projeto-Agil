import SiteHeader from "../components/SiteHeader";
import BlockRenderer from "../components/BlockRenderer";
import type {Lesson} from "./platform";

export default function PlatformPage({ lesson }: { lesson: Lesson }) {
    return (
        <>
            <SiteHeader current={lesson.slug} />

            <main className="mx-auto max-w-6xl px-6">
                <section className="grid gap-6 pt-20 pb-16 md:grid-cols-[10rem_1fr] md:pt-28">
                    <p className="font-mono text-xs text-rust">{lesson.index} — Tema</p>
                    <div>
                        <h1 className="max-w-3xl text-5xl leading-[0.95] font-bold tracking-tight md:text-6xl">{lesson.title}</h1>
                        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{lesson.intro}</p>
                    </div>
                </section>

                <section className="grid gap-6 border-t border-line py-16 md:grid-cols-[10rem_1fr]">
                    <p className="font-mono text-xs text-rust">Explicação</p>
                    <ol className="min-w-0 max-w-3xl divide-y divide-line">
                        {lesson.sections.map((section, i) => (
                            <li
                                key={section.id}
                                id={section.id}
                                className="group grid scroll-mt-24 grid-cols-[3rem_1fr] gap-4 py-12 first:pt-0"
                            >
                                <span className="font-mono text-sm text-ink-soft transition group-hover:text-rust">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <div className="min-w-0">
                                    <h2 className="text-2xl font-semibold">{section.title}</h2>
                                    <p className="mt-3 leading-relaxed text-ink-soft">{section.lead}</p>
                                    <div className="mt-8 space-y-12">
                                        {section.blocks.map((block, j) => (
                                            <BlockRenderer key={j} block={block} />
                                        ))}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>

                {lesson.next && (
                    <a
                        href={lesson.next.href}
                        className="group mb-16 flex items-center justify-between rounded-lg border border-line p-8 transition hover:border-rust hover:bg-paper-2"
                    >
                        <span>
                            <span className="block font-mono text-xs uppercase tracking-widest text-ink-soft">Próximo</span>
                            <span className="mt-2 block text-2xl font-semibold tracking-tight">{lesson.next.label}</span>
                        </span>
                        <span aria-hidden className="text-3xl text-rust transition group-hover:translate-x-1">→</span>
                    </a>
                )}
            </main>

            <footer className="border-t border-line">
                <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-8 font-mono text-xs text-ink-soft">
                    <span>Projeto Ágil · MDS · ISEC</span>
                    <span>React · TypeScript · Tailwind · Vite</span>
                </div>
            </footer>
        </>
    );
}