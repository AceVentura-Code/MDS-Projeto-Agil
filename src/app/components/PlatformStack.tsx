import { useState } from "react";
import { platformLayers } from "../content";

const dot = { rust: "bg-rust", ink: "bg-ink", moss: "bg-moss" } as const;

export default function PlatformStack() {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <ol className="max-w-2xl" onMouseLeave={() => setHover(null)}>
      {platformLayers.map((l, i) => (
        <li
          key={l.name}
          onMouseEnter={() => setHover(i)}
          className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-line py-4 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)] ${hover !== null && hover !== i ? "opacity-40" : ""}`}
          style={{ paddingLeft: `${i * 1.25}rem` }}
        >
          <span className={`size-2 shrink-0 translate-y-[-2px] rounded-full ${dot[l.tone]}`} />
          <span className="text-xl font-semibold">{l.name}</span>
          <span className="w-full pl-6 text-sm text-ink-soft sm:ml-auto sm:w-auto sm:pl-0 sm:text-right">{l.detail}</span>
        </li>
      ))}
    </ol>
  );
}
