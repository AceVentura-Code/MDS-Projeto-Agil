
import { useState } from "react";

const W = 520;
const H = 240;
const A = 230;

export type LoopItem = {
    id: string;
    label: string;
    summary: string;
    side: "left" | "right";
    tools?: string[];
};

type LoopProps = {
    items: LoopItem[];
    leftLabel?: string;
    rightLabel?: string;
};

function lemniscate(t: number) {
    const d = 1 + Math.sin(t) ** 2;

    return {
        x: W / 2 + (A * Math.cos(t)) / d,
        y: H / 2 + (A * 1.25 * Math.sin(t) * Math.cos(t)) / d,
    };
}

function createPath() {
    const pts: string[] = [];

    for (let i = 0; i <= 200; i++) {
        const { x, y } = lemniscate((i / 200) * Math.PI * 2);
        pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }

    return pts.join(" ") + "Z";
}

const path = createPath();

export default function LoopGeneric({
                                 items,
                                 leftLabel = "LEFT",
                                 rightLabel = "RIGHT",
                             }: LoopProps) {
    const [active, setActive] = useState(0);

    if (!items.length) return null;

    const current = items[active];

    const nodes = items.map((item, i) => {
        const sideItems = items.filter((s) => s.side === item.side);
        const index = sideItems.findIndex((s) => s.id === item.id);

        const t =
            item.side === "left"
                ? Math.PI / 2 + ((index + 1) * Math.PI) / (sideItems.length + 1)
                : -Math.PI / 2 + ((index + 1) * Math.PI) / (sideItems.length + 1);

        return { ...item, ...lemniscate(t), index: i };
    });

    return (
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div className="relative">
                <svg
                    viewBox={`0 0 ${W} ${H}`}
                    className="w-full overflow-visible"
                    role="group"
                    aria-label="Process cycle"
                >
                    <path
                        d={path}
                        fill="none"
                        stroke="var(--color-line)"
                        strokeWidth={14}
                        strokeLinejoin="round"
                    />

                    <path
                        d={path}
                        fill="none"
                        stroke="var(--color-ink-soft)"
                        strokeWidth={1.2}
                        className="flow"
                    />

                    <text
                        x={W * 0.2}
                        y={H / 2 + 5}
                        textAnchor="middle"
                        className="fill-ink-soft font-mono text-[11px] tracking-[0.3em]"
                    >
                        {leftLabel}
                    </text>

                    <text
                        x={W * 0.8}
                        y={H / 2 + 5}
                        textAnchor="middle"
                        className="fill-ink-soft font-mono text-[11px] tracking-[0.3em]"
                    >
                        {rightLabel}
                    </text>

                    {nodes.map((node) => {
                        const on = node.index === active;

                        return (
                            <g
                                key={node.id}
                                role="button"
                                tabIndex={0}
                                aria-pressed={on}
                                aria-label={node.label}
                                onClick={() => setActive(node.index)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setActive(node.index);
                                    }
                                }}
                                className="cursor-pointer outline-none [&:focus-visible_circle]:stroke-rust"
                            >
                                <circle
                                    cx={node.x}
                                    cy={node.y}
                                    r={on ? 11 : 7}
                                    className="transition-[r,fill] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none"
                                    fill={
                                        on
                                            ? "var(--color-rust)"
                                            : "var(--color-paper)"
                                    }
                                    stroke="var(--color-ink)"
                                    strokeWidth={1.5}
                                />

                                <text
                                    x={node.x}
                                    y={node.y + (node.y > H / 2 ? 30 : -20)}
                                    textAnchor="middle"
                                    className={`font-mono text-[11px] transition-colors ${
                                        on ? "fill-rust" : "fill-ink"
                                    }`}
                                >
                                    {node.label}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>

            <div key={current.id} className="rise border-l-2 border-rust pl-6">
                <p className="font-mono text-xs uppercase tracking-widest text-ink-soft">
                    {String(active + 1).padStart(2, "0")} /{" "}
                    {items.length} · {current.side === "left" ? leftLabel : rightLabel}
                </p>

                <h3 className="mt-2 text-3xl font-semibold">
                    {current.label}
                </h3>

                <p className="mt-3 leading-relaxed text-ink-soft">
                    {current.summary}
                </p>

                {current.tools?.length ? (
                    <ul className="mt-5 flex flex-wrap gap-2">
                        {current.tools.map((tool) => (
                            <li
                                key={tool}
                                className="rounded-full border border-line px-3 py-1 font-mono text-xs"
                            >
                                {tool}
                            </li>
                        ))}
                    </ul>
                ) : null}

                <div className="mt-6 flex gap-2">
                    <button
                        onClick={() =>
                            setActive((active + items.length - 1) % items.length)
                        }
                        className="rounded-md border border-ink px-3 py-1.5 font-mono text-xs press hover:bg-ink hover:text-paper"
                        aria-label="Previous stage"
                    >
                        ←
                    </button>

                    <button
                        onClick={() => setActive((active + 1) % items.length)}
                        className="rounded-md border border-ink px-3 py-1.5 font-mono text-xs press hover:bg-ink hover:text-paper"
                        aria-label="Next stage"
                    >
                        →
                    </button>
                </div>
            </div>
        </div>
    );
}
