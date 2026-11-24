import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ms, prefersReducedMotion } from "./motion";

export type DoraMetric = {
  label: string;
  /** Valor final já formatado: é o que os leitores de ecrã ouvem e o que fica no fim da contagem. */
  value: string;
  note: string;
  /** Contagem de 0 até `to`, com o mesmo formato (unidades e precisão) do valor final. */
  count?: { to: number; format: (n: number) => string };
};

/** static: sem animação · armed: à espera de entrar no ecrã · play: a animar. */
type Mode = "static" | "armed" | "play";

const easeOut = (p: number) => 1 - Math.pow(1 - p, 4);

function CountUp({ to, format, mode, index }: { to: number; format: (n: number) => string; mode: Mode; index: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const duration = ms("--dur-slow");
    if (mode !== "play" || duration <= 0) {
      el.textContent = format(mode === "armed" ? 0 : to);
      return;
    }
    // Começa com a linha (mesma cascata do CSS: índice × stagger × 2).
    const start = performance.now() + index * ms("--stagger") * 2;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      el.textContent = format(p < 1 ? to * easeOut(p) : to);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    el.textContent = format(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, format, mode, index]);

  return <span ref={ref} aria-hidden />;
}

export default function DoraCard({ metrics, level }: { metrics: DoraMetric[]; level: string }) {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>(() => (prefersReducedMotion() ? "static" : "armed"));

  // Anima quando o cartão está no ecrã (em telemóvel fica abaixo da lista de fases).
  // Só começa a observar quando o scroll para: ao abrir o relatório a página pode estar a subir até ao título.
  useEffect(() => {
    if (mode !== "armed") return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setMode("play");
      return;
    }
    let io: IntersectionObserver | undefined;
    let timer = 0;
    const watch = () => {
      window.removeEventListener("scroll", onScroll);
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            setMode("play");
          }
        },
        { threshold: 0.3 },
      );
      io.observe(el);
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(watch, 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, [mode]);

  return (
    <aside ref={ref} data-motion={mode} className="self-start rounded-lg bg-inverse p-8 text-on-inverse">
      <p className="font-mono text-xs tracking-widest text-on-inverse/60 uppercase">Métricas DORA · esta execução</p>
      <dl className="mt-6 space-y-5">
        {metrics.map((m, i) => (
          <div key={m.label} className="sim-metric border-b border-on-inverse/15 pb-4" style={{ "--i": i } as CSSProperties}>
            <dt className="text-sm text-on-inverse/70">{m.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">
              {m.count ? (
                <>
                  <CountUp to={m.count.to} format={m.count.format} mode={mode} index={i} />
                  <span className="sr-only">{m.value}</span>
                </>
              ) : (
                m.value
              )}
            </dd>
            <dd className="mt-1 font-mono text-xs text-on-inverse/60">{m.note}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-4">
        <span className="font-mono text-xs text-on-inverse/70">Nível desta execução</span>
        <span
          className="sim-stamp rounded-md border border-on-inverse/60 px-2.5 py-1 font-mono text-sm font-medium"
          style={{ "--i": metrics.length } as CSSProperties}
        >
          <span className="text-rust">●</span> {level}
        </span>
      </div>
    </aside>
  );
}
