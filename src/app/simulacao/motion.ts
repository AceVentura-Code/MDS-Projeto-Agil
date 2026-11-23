import { useEffect, useRef } from "react";

type Token = `--${string}`;

/** Um passo animado com a Web Animations API. Duração e curva são tokens de index.css. */
export type Step = {
  el: HTMLElement | null;
  keyframes: Keyframe[];
  duration: Token;
  easing: Token;
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

export const read = (name: Token) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Token de tempo em milissegundos ("180ms" → 180, "1.6s" → 1600). */
export function ms(name: Token) {
  const value = read(name);
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  return value.endsWith("ms") ? n : value.endsWith("s") ? n * 1000 : n;
}

const shift = () => parseFloat(read("--shift")) || 0;

/** O cartão sai para a esquerda, a desvanecer. */
export const exitLeft = (el: HTMLElement | null): Step => ({
  el,
  keyframes: [
    { opacity: 1, transform: "translateX(0)" },
    { opacity: 0, transform: `translateX(${-shift()}px)` },
  ],
  duration: "--dur-exit",
  easing: "--ease-out",
});

/** O alerta sobe e desaparece. */
export const exitUp = (el: HTMLElement | null): Step => ({
  el,
  keyframes: [
    { opacity: 1, transform: "translateY(0)" },
    { opacity: 0, transform: `translateY(${-shift() * 0.75}px)` },
  ],
  duration: "--dur-exit",
  easing: "--ease-out",
});

export const exitFade = (el: HTMLElement | null): Step => ({
  el,
  keyframes: [{ opacity: 1 }, { opacity: 0 }],
  duration: "--dur-exit",
  easing: "--ease-out",
});

/** Um único tremor discreto (resposta errada). */
export const shake = (el: HTMLElement | null): Step => ({
  el,
  keyframes: [0, -5, 4, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
  duration: "--dur-shake",
  easing: "--ease-in-out",
});

/**
 * Movimento reduzido: um passo com fade passa a ser só um fade curto (sem deslocação);
 * um passo sem fade (o tremor) deixa de existir.
 */
function reduce(s: Step & { el: HTMLElement }): (Step & { el: HTMLElement }) | null {
  if (!s.keyframes.some((k) => "opacity" in k)) return null;
  return { ...exitFade(s.el), el: s.el, duration: "--dur-reduced" };
}

function createMotion() {
  // Uma função de cancelamento por cada execução de run() ainda a decorrer.
  const pending = new Set<() => void>();

  return {
    /**
     * Corre os passos em paralelo e chama `then` quando acabam. Sem nada para animar,
     * chama `then` logo. Se for cancelado (cancelAll), `then` não corre e chama-se `onCancel`.
     */
    run(steps: Step[], then: () => void, onCancel?: () => void) {
      const reduced = prefersReducedMotion();
      const live = steps
        .filter((s): s is Step & { el: HTMLElement } => !!s.el && typeof s.el.animate === "function")
        .map((s) => (reduced ? reduce(s) : s))
        .filter((s): s is Step & { el: HTMLElement } => s !== null);
      if (!live.length) {
        then();
        return;
      }
      const animations: Animation[] = [];
      let settled = false;
      let left = live.length;
      let longest = 0;
      const settle = () => {
        settled = true;
        window.clearTimeout(timer);
        pending.delete(abort);
      };
      const end = () => {
        if (settled) return;
        settle();
        then();
      };
      const abort = () => {
        if (settled) return;
        settle();
        for (const a of animations) a.cancel();
        onCancel?.();
      };
      for (const s of live) {
        const duration = ms(s.duration);
        longest = Math.max(longest, duration);
        const a = s.el.animate(s.keyframes, { duration, easing: read(s.easing) || "ease-out", fill: "forwards" });
        animations.push(a);
        a.onfinish = () => {
          if (--left === 0) end();
        };
      }
      // Rede de segurança: com o separador em segundo plano, o evento de fim pode atrasar-se.
      const timer = window.setTimeout(end, longest + 100);
      pending.add(abort);
    },

    /** Cancela as animações e temporizadores pendentes (reinício e desmontagem). */
    cancelAll() {
      for (const abort of [...pending]) abort();
    },
  };
}

export function useMotion() {
  const ref = useRef<ReturnType<typeof createMotion>>(null);
  ref.current ??= createMotion();
  const motion = ref.current;
  useEffect(() => () => motion.cancelAll(), [motion]);
  return motion;
}
