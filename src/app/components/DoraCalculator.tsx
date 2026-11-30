import { useId, useState } from "react";

const TIERS = ["Baixo", "Médio", "Alto", "Elite"];

const DEFAULTS = { deploys: "45", failed: "4", unplanned: "5", lead: "30", recovery: "3" };

const lowerIsBetter = (value: number, [elite, high, medium]: [number, number, number]) =>
    value < elite ? 3 : value < high ? 2 : value < medium ? 1 : 0;

const toNumber = (value: string) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const format = (value: number) => value.toLocaleString("pt-PT", { maximumFractionDigits: 1 });

function Meter({ tier }: { tier: number }) {
    return (
        <div className="flex items-center gap-3" role="img" aria-label={`Nível ${TIERS[tier]}`}>
            <div className="flex flex-1 gap-1">
                {TIERS.map((name, i) => (
                    <span
                        key={name}
                        className={`h-2 flex-1 rounded-full transition-colors duration-[var(--dur-base)] motion-reduce:transition-none ${
                            i <= tier ? "bg-rust" : "bg-line"
                        }`}
                    />
                ))}
            </div>
            <span className="w-14 text-right font-mono text-xs font-semibold">{TIERS[tier]}</span>
        </div>
    );
}

function Bar({ percent }: { percent: number }) {
    return (
        <div className="flex items-center gap-3" role="img" aria-label={`${format(percent)}%, quanto mais baixo melhor`}>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <div
                    className="h-full rounded-full bg-rust transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none"
                    style={{ width: `${Math.min(100, percent)}%` }}
                />
            </div>
            <span className="w-14 text-right font-mono text-xs text-ink-soft">menos é melhor</span>
        </div>
    );
}

type FieldProps = {
    label: string;
    hint: string;
    unit: string;
    value: string;
    onChange: (value: string) => void;
};

function Field({ label, hint, unit, value, onChange }: FieldProps) {
    const id = useId();

    return (
        <div>
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            <div className="relative mt-1.5">
                <input
                    id={id}
                    type="number"
                    min={0}
                    inputMode="decimal"
                    value={value}
                    aria-describedby={`${id}-hint`}
                    onChange={(event) => onChange(event.target.value)}
                    className="w-full rounded-lg border-2 border-line bg-paper py-2.5 pr-16 pl-3 font-mono text-base tabular-nums transition hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
                />
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-ink-soft"
                >
                    {unit}
                </span>
            </div>
            <p id={`${id}-hint`} className="mt-1.5 text-xs leading-snug text-ink-soft">
                {hint}
            </p>
        </div>
    );
}

type Row = { name: string; value: string; unit: string; tier?: number; percent?: number };

export default function DoraCalculator() {
    const headingId = useId();
    const [deploys, setDeploys] = useState(DEFAULTS.deploys);
    const [failed, setFailed] = useState(DEFAULTS.failed);
    const [unplanned, setUnplanned] = useState(DEFAULTS.unplanned);
    const [lead, setLead] = useState(DEFAULTS.lead);
    const [recovery, setRecovery] = useState(DEFAULTS.recovery);

    const total = toNumber(deploys);
    const failures = Math.min(total, toNumber(failed));
    const fixes = Math.min(total, toNumber(unplanned));
    const leadHours = toNumber(lead);
    const recoveryHours = toNumber(recovery);

    const perDay = total / 30;
    const perWeek = perDay * 7;
    const failureRate = total > 0 ? (failures / total) * 100 : 0;
    const reworkRate = total > 0 ? (fixes / total) * 100 : 0;

    const deployTier = perDay >= 1 ? 3 : perWeek >= 1 ? 2 : total >= 1 ? 1 : 0;
    const leadTier = lowerIsBetter(leadHours, [24, 168, 720]);
    const recoveryTier = lowerIsBetter(recoveryHours, [1, 24, 168]);

    const rows: Row[] = [
        { name: "Frequência de deploy", value: format(perWeek), unit: "por semana", tier: deployTier },
        { name: "Lead time", value: format(leadHours), unit: "horas", tier: leadTier },
        { name: "Tempo de recuperação", value: format(recoveryHours), unit: "horas", tier: recoveryTier },
        { name: "Taxa de falha", value: format(failureRate), unit: "%", percent: failureRate },
        { name: "Taxa de retrabalho", value: format(reworkRate), unit: "%", percent: reworkRate },
    ];

    const reset = () => {
        setDeploys(DEFAULTS.deploys);
        setFailed(DEFAULTS.failed);
        setUnplanned(DEFAULTS.unplanned);
        setLead(DEFAULTS.lead);
        setRecovery(DEFAULTS.recovery);
    };

    return (
        <section aria-labelledby={headingId} className="rounded-lg border-2 border-line bg-paper-2 p-6 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="font-mono text-xs text-rust">Calculadora</p>
                    <h3 id={headingId} className="mt-2 text-2xl font-semibold tracking-tight">
                        Experimenta com os teus números
                    </h3>
                    <p className="mt-2 max-w-xl leading-relaxed text-ink-soft">
                        Altera os valores e vê onde ficaria uma equipa nos últimos 30 dias.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={reset}
                    className="rounded-lg border border-line px-4 py-2 font-mono text-xs transition hover:border-rust hover:text-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust"
                >
                    Repor valores
                </button>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field
                    label="Deploys em produção"
                    hint="nos últimos 30 dias"
                    unit="deploys"
                    value={deploys}
                    onChange={setDeploys}
                />
                <Field
                    label="Deploys que falharam"
                    hint="exigiram rollback ou correção urgente"
                    unit="deploys"
                    value={failed}
                    onChange={setFailed}
                />
                <Field
                    label="Correções não planeadas"
                    hint="deploys feitos só para corrigir problemas em produção"
                    unit="deploys"
                    value={unplanned}
                    onChange={setUnplanned}
                />
                <Field
                    label="Lead time"
                    hint="mediana entre o commit e a produção"
                    unit="horas"
                    value={lead}
                    onChange={setLead}
                />
                <Field
                    label="Tempo de recuperação"
                    hint="mediana entre a falha e o serviço reposto"
                    unit="horas"
                    value={recovery}
                    onChange={setRecovery}
                />
            </div>

            <ul aria-live="polite" className="mt-8 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
                {rows.map((row, i) => (
                    <li
                        key={row.name}
                        className={`rounded-lg border-2 border-line bg-paper p-5 ${
                            i === rows.length - 1 && rows.length % 2 === 1 ? "sm:col-span-2" : ""
                        }`}
                    >
                        <p className="font-mono text-xs text-ink-soft">{row.name}</p>
                        <p className="mt-2 flex items-baseline gap-2">
                            <output className="text-4xl font-bold tracking-tight tabular-nums">{row.value}</output>
                            <span className="text-sm text-ink-soft">{row.unit}</span>
                        </p>
                        <div className="mt-4">
                            {row.tier !== undefined ? <Meter tier={row.tier} /> : <Bar percent={row.percent ?? 0} />}
                        </div>
                    </li>
                ))}
            </ul>

            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink-soft">
                Os níveis são só indicativos: servem para dar uma ordem de grandeza, não uma nota.
            </p>
        </section>
    );
}