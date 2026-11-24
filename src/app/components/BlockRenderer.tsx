import Tabs from "./Tabs";
import {type Block, BlockType, type CompareSide} from "../platform/platform";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust";

const calloutTones: Record<"note" | "warning" | "story", string> = {
    note: "rounded-r-lg border-l-4 border-ink bg-paper-2 p-6",
    warning: "rounded-r-lg border-l-4 border-rust bg-paper-2 p-6",
    story: "rounded-lg bg-inverse p-8 text-on-inverse",
};

function Heading({ children }: { children?: string }) {
    if (!children) return null;
    return <h3 className="mb-4 text-2xl font-semibold tracking-tight">{children}</h3>;
}

function Side({ side, emphasized }: { side: CompareSide; emphasized: boolean }) {
    return (
        <div
            className={`rounded-lg p-6 ${emphasized ? "border-2 border-rust bg-paper-2" : "border-2 border-line"}`}
        >
            <h4 className={`text-lg font-semibold ${emphasized ? "" : "text-ink-soft"}`}>{side.title}</h4>
            <ul className="mt-4 space-y-3">
                {side.points.map((point, i) => (
                    <li key={i} className={`flex gap-3 leading-snug ${emphasized ? "" : "text-ink-soft"}`}>
            <span
                aria-hidden
                className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${emphasized ? "bg-rust" : "bg-ink-soft"}`}
            />
                        <span>{point}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function BlockRenderer({ block }: { block: Block }) {
    switch (block.type) {
        case BlockType.Text:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <div className="max-w-2xl space-y-4 text-[1.0625rem] leading-relaxed">
                        {block.paragraphs.map((paragraph, i) => (
                            <p key={i}>{paragraph}</p>
                        ))}
                    </div>
                </div>
            );

        case BlockType.Compare:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <div className="grid gap-4 md:grid-cols-2">
                        <Side side={block.left} emphasized={block.emphasis === "left"} />
                        <Side side={block.right} emphasized={block.emphasis !== "left"} />
                    </div>
                </div>
            );

        case BlockType.Layers:
            return (
                <figure>
                    <Heading>{block.heading}</Heading>
                    <ol className="space-y-2">
                        {block.layers.map((layer, i) => (
                            <li
                                key={i}
                                className={`gap-6 rounded-lg border-2 p-4 md:grid md:grid-cols-[12rem_1fr] md:items-baseline ${
                                    i === 0 ? "border-rust bg-paper-2" : "border-line"
                                }`}
                            >
                                <p className="font-semibold">{layer.name}</p>
                                <div>
                                    <p className="leading-relaxed">{layer.role}</p>
                                    {layer.examples && <p className="mt-1 text-sm text-ink-soft">{layer.examples}</p>}
                                </div>
                            </li>
                        ))}
                    </ol>
                    {block.caption && (
                        <figcaption className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">{block.caption}</figcaption>
                    )}
                </figure>
            );

        case BlockType.Flow:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <ul className="divide-y divide-line border-y border-line">
                        {block.items.map((item, i) => (
                            <li key={i} className="grid gap-1 py-4 md:grid-cols-[1fr_2rem_1fr] md:items-baseline md:gap-4">
                                <p className="font-semibold">{item.from}</p>
                                <span aria-hidden className="hidden text-center text-rust md:block">
                  →
                </span>
                                <p className="leading-relaxed text-ink-soft">
                  <span aria-hidden className="mr-2 text-rust md:hidden">
                    →
                  </span>
                                    <span className="sr-only">resulta em </span>
                                    {item.to}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            );

        case BlockType.Tabs:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <Tabs items={block.items} />
                </div>
            );

        case BlockType.Code:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <figure className="overflow-hidden rounded-lg border border-line">
                        {block.title && (
                            <figcaption className="border-b border-line bg-paper-2 px-4 py-2 text-sm font-medium text-ink-soft">
                                {block.title}
                            </figcaption>
                        )}
                        <pre
                            tabIndex={0}
                            className="overflow-x-auto bg-inverse p-5 font-mono text-sm leading-relaxed text-on-inverse focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rust"
                        >
              <code>{block.code}</code>
            </pre>
                        {block.output && (
                            <div className="border-t border-line bg-paper-2 p-5">
                                <p className="text-sm font-medium text-ink-soft">Resultado</p>
                                <pre
                                    tabIndex={0}
                                    className="mt-2 overflow-x-auto font-mono text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
                                >
                  {block.output}
                </pre>
                            </div>
                        )}
                    </figure>
                </div>
            );

        case BlockType.Stats:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <ul className="grid gap-4 sm:grid-cols-2">
                        {block.items.map((stat, i) => (
                            <li key={i} className="rounded-lg border-2 border-line p-6">
                                <p className="text-4xl font-bold tracking-tight text-rust">{stat.value}</p>
                                <p className="mt-2 leading-snug">{stat.label}</p>
                                {stat.source && <p className="mt-3 text-sm text-ink-soft">{stat.source}</p>}
                            </li>
                        ))}
                    </ul>
                </div>
            );

        case BlockType.Callout:
            return (
                <aside className={`leading-relaxed ${calloutTones[block.tone]}`}>
                    {block.title && <p className="mb-2 text-lg font-semibold">{block.title}</p>}
                    <p className="max-w-2xl">{block.body}</p>
                </aside>
            );

        case BlockType.Recap:
            return (
                <div className="rounded-lg border-2 border-line p-6 md:p-8">
                    <h3 className="text-xl font-semibold">{block.title ?? "O que ficou"}</h3>
                    <ul className="mt-4 max-w-2xl space-y-3">
                        {block.items.map((item, i) => (
                            <li key={i} className="flex gap-3 leading-relaxed">
                                <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rust" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            );

        case BlockType.Sources:
            return (
                <div>
                    <Heading>{block.heading}</Heading>
                    <ul className="max-w-2xl list-disc space-y-3 pl-5 text-sm leading-relaxed text-ink-soft marker:text-rust">
                        {block.items.map((source, i) => (
                            <li key={i} className="break-words">
                                {source.url ? (
                                    <a
                                        href={source.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`underline decoration-line underline-offset-4 transition hover:text-rust hover:decoration-rust ${focusRing}`}
                                    >
                                        {source.label}
                                    </a>
                                ) : (
                                    source.label
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            );

        case BlockType.Custom:
            return <>{block.content}</>;

        default: {
            const unreachable: never = block;
            return unreachable;
        }
    }
}