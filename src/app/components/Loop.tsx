import { useState } from "react";
import { stages } from "../content";

const W = 520;
const H = 240;
const A = 230;

function lemniscate(t: number) {
  const d = 1 + Math.sin(t) ** 2;
  return {
    x: W / 2 + (A * Math.cos(t)) / d,
    y: H / 2 + (A * 1.25 * Math.sin(t) * Math.cos(t)) / d,
  };
}

const path = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const { x, y } = lemniscate((i / 200) * Math.PI * 2);
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ") + "Z";
})();

// Left loop (dev) then right loop (ops), continuing in the same direction.
const nodes = stages.map((s, i) => {
  const t = i < 4 ? Math.PI / 2 + ((i + 1) * Math.PI) / 5 : -Math.PI / 2 + ((i - 3) * Math.PI) / 5;
  return { ...s, ...lemniscate(t) };
});

export default function Loop() {
  const [active, setActive] = useState(0);
  const stage = stages[active];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="group" aria-label="Ciclo DevOps">
          <path d={path} fill="none" stroke="var(--color-line)" strokeWidth={14} strokeLinejoin="round" />
          <path d={path} fill="none" stroke="var(--color-ink-soft)" strokeWidth={1.2} className="flow" />
          <text x={W * 0.2} y={H / 2 + 5} textAnchor="middle" className="fill-ink-soft font-mono text-[11px] tracking-[0.3em]">DEV</text>
          <text x={W * 0.8} y={H / 2 + 5} textAnchor="middle" className="fill-ink-soft font-mono text-[11px] tracking-[0.3em]">OPS</text>
          {nodes.map((n, i) => {
            const on = i === active;
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={n.label}
                onClick={() => setActive(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setActive(i))}
                className="cursor-pointer outline-none [&:focus-visible_circle]:stroke-rust"
              >
                <circle cx={n.x} cy={n.y} r={on ? 11 : 7} className="transition-[r,fill] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none" fill={on ? "var(--color-rust)" : "var(--color-paper)"} stroke="var(--color-ink)" strokeWidth={1.5} />
                <text x={n.x} y={n.y + (n.y > H / 2 ? 30 : -20)} textAnchor="middle" className={`font-mono text-[11px] transition-colors ${on ? "fill-rust" : "fill-ink"}`}>
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div key={stage.id} className="rise border-l-2 border-rust pl-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-soft">
          {String(active + 1).padStart(2, "0")} / {stages.length} · {stage.side === "dev" ? "Desenvolvimento" : "Operações"}
        </p>
        <h3 className="mt-2 text-3xl font-semibold">{stage.label}</h3>
        <p className="mt-3 leading-relaxed text-ink-soft">{stage.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {stage.tools.map((t) => (
            <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs">{t}</li>
          ))}
        </ul>
        <div className="mt-6 flex gap-2">
          <button onClick={() => setActive((active + stages.length - 1) % stages.length)} className="rounded-md border border-ink px-3 py-1.5 font-mono text-xs press hover:bg-ink hover:text-paper" aria-label="Etapa anterior">←</button>
          <button onClick={() => setActive((active + 1) % stages.length)} className="rounded-md border border-ink px-3 py-1.5 font-mono text-xs press hover:bg-ink hover:text-paper" aria-label="Etapa seguinte">→</button>
        </div>
      </div>
    </div>
  );
}
