import type { CSSProperties } from "react";
import type { Question } from "./cenarios";

type Props = {
  question: Question;
  selected: number | null;
  onSelect: (i: number) => void;
  /** Depois de uma resposta certa: mostra a certa a verde e bloqueia a escolha. */
  revealed?: boolean;
  /** Opções já tentadas sem sucesso (pergunta de recuperação). */
  tried?: number[];
  /** A opção errada acabada de confirmar, enquanto o cartão treme antes de abrir o incidente. */
  wrong?: number | null;
};

const letters = ["A", "B", "C", "D", "E", "F"];

export default function Options({ question, selected, onSelect, revealed = false, tried = [], wrong = null }: Props) {
  return (
    <ul className="mt-6 space-y-3">
      {question.options.map((opt, i) => {
        const wasTried = tried.includes(i);
        const isAnswer = i === question.answer;
        const isWrong = wrong === i;

        let style = selected === i ? "border-ink bg-paper-2" : "border-line hover:border-ink";
        if (wasTried) style = "border-rust/60 bg-rust/10";
        if (isWrong) style = "border-rust bg-rust/10";
        // As outras opções ficam em segundo plano pela cor (ink-soft), sem perder legibilidade.
        if (revealed) style = isAnswer ? "border-moss bg-moss/10" : "border-line text-ink-soft";

        return (
          <li key={opt} className="sim-opt" style={{ "--i": i } as CSSProperties}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              disabled={revealed || wasTried || wrong !== null}
              aria-pressed={selected === i}
              className={`grid w-full grid-cols-[2rem_1fr_auto] items-center gap-3 rounded-lg border-2 px-5 py-4 text-left transition-[opacity,scale] duration-[var(--dur-fast)] ease-[var(--ease-out)] enabled:active:scale-[0.985] motion-reduce:transition-none motion-reduce:enabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust disabled:cursor-default ${style} ${revealed && isAnswer ? "sim-pop" : ""}`}
            >
              <span className="font-mono text-sm text-ink-soft">{letters[i]}</span>
              <span>{opt}</span>
              {revealed && isAnswer && (
                <span className="sim-fade font-mono text-xs text-ink">
                  <span className="text-moss">✓</span> certa
                </span>
              )}
              {isWrong && (
                <span className="sim-fade font-mono text-xs text-ink">
                  <span className="text-rust">✗</span> a tua
                </span>
              )}
              {wasTried && (
                <span className="sim-fade font-mono text-xs text-ink">
                  <span className="text-rust">✗</span> não resolve
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
