import { useId, useRef, useState, type KeyboardEvent } from "react";

type Item = { label: string; title: string; body: string; example: string };

export default function Tabs({ items }: { items: Item[] }) {
    const [current, setCurrent] = useState(0);
    const refs = useRef<(HTMLButtonElement | null)[]>([]);
    const base = useId();

    const select = (index: number) => {
        setCurrent(index);
        refs.current[index]?.focus();
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const last = items.length - 1;
        if (event.key === "ArrowRight") {
            event.preventDefault();
            select(current === last ? 0 : current + 1);
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            select(current === 0 ? last : current - 1);
        } else if (event.key === "Home") {
            event.preventDefault();
            select(0);
        } else if (event.key === "End") {
            event.preventDefault();
            select(last);
        }
    };

    const item = items[current];

    return (
        <div>
            <div
                role="tablist"
                onKeyDown={onKeyDown}
                className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-3 sm:mx-0 sm:flex-wrap sm:px-0"
            >
                {items.map((entry, i) => (
                    <button
                        key={entry.label}
                        ref={(element) => {
                            refs.current[i] = element;
                        }}
                        type="button"
                        role="tab"
                        id={`${base}-tab-${i}`}
                        aria-selected={i === current}
                        aria-controls={`${base}-panel`}
                        tabIndex={i === current ? 0 : -1}
                        onClick={() => setCurrent(i)}
                        className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust ${
                            i === current
                                ? "border-ink bg-ink text-paper"
                                : "border-line text-ink-soft hover:border-ink hover:text-ink"
                        }`}
                    >
                        {entry.label}
                    </button>
                ))}
            </div>

            <div
                key={current}
                role="tabpanel"
                id={`${base}-panel`}
                aria-labelledby={`${base}-tab-${current}`}
                className="rise mt-3 rounded-lg border border-line bg-paper-2 p-6 md:p-8"
            >
                <h4 className="text-xl font-semibold leading-snug">{item.title}</h4>
                <p className="mt-3 max-w-2xl leading-relaxed">{item.body}</p>
                <div className="mt-5 max-w-2xl border-l-4 border-rust pl-4">
                    <p className="text-sm font-semibold">Exemplo</p>
                    <p className="mt-1 leading-relaxed text-ink-soft">{item.example}</p>
                </div>
            </div>
        </div>
    );
}