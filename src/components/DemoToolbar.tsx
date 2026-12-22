import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEMO_SCENARIO_OPTIONS } from '../domain/scenarios';
import { PAYMENT_STATUS_META } from '../domain/statuses';
import type { OrderProcessingStatus, PaymentStatus } from '../types/order';

interface DemoToolbarProps {
  scenarioId: OrderProcessingStatus;
  paymentOverride: PaymentStatus | null;
  onSelectScenario: (id: OrderProcessingStatus) => void;
  onSelectPaymentOverride: (status: PaymentStatus | null) => void;
  onReset: () => void;
}

const PAYMENT_OPTIONS: Array<{ value: PaymentStatus | 'auto'; label: string }> = [
  { value: 'auto', label: 'По сценарию' },
  { value: 'not_invoiced', label: PAYMENT_STATUS_META.not_invoiced.label },
  { value: 'unpaid', label: PAYMENT_STATUS_META.unpaid.label },
  { value: 'partially_paid', label: PAYMENT_STATUS_META.partially_paid.label },
  { value: 'paid', label: PAYMENT_STATUS_META.paid.label },
];

export function DemoToolbar({
  scenarioId,
  paymentOverride,
  onSelectScenario,
  onSelectPaymentOverride,
  onReset,
}: DemoToolbarProps) {
  const isModified = scenarioId !== 'matching' || paymentOverride !== null;
  const currentIdx = DEMO_SCENARIO_OPTIONS.findIndex((o) => o.id === scenarioId);
  const nextOption =
    currentIdx >= 0 && currentIdx < DEMO_SCENARIO_OPTIONS.length - 1
      ? DEMO_SCENARIO_OPTIONS[currentIdx + 1]
      : null;

  return (
    <section
      aria-label="Панель демонстрации прототипа"
      className="border-b border-slate-800 bg-[#0B1120] text-slate-200"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
            <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">Этапы заявки (демо)</span>
          </div>

          <div
            className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-800/80 p-1"
            role="group"
            aria-label="Этап обработки заявки"
          >
            {DEMO_SCENARIO_OPTIONS.map((option) => {
              const active = option.id === scenarioId;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectScenario(option.id)}
                  aria-pressed={active}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    active ? 'font-semibold text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="demo-active-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
                    />
                  ) : null}
                  <span className="relative z-10">{option.label}</span>
                  {option.badge ? (
                    <span
                      className={`relative z-10 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                        active
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      {option.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {nextOption ? (
            <button
              type="button"
              onClick={() => onSelectScenario(nextOption.id)}
              className="hidden shrink-0 items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 transition hover:bg-sky-500/25 xl:inline-flex"
            >
              <span>Дальше</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <label className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Оплата отдельно:</span>
            <select
              value={paymentOverride ?? 'auto'}
              onChange={(e) => {
                const val = e.target.value;
                onSelectPaymentOverride(val === 'auto' ? null : (val as PaymentStatus));
              }}
              className="rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-xs font-medium text-slate-100 transition hover:border-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {isModified ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3 text-slate-400" />
              <span>Сбросить</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
