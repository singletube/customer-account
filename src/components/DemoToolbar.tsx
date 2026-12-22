import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useState } from 'react';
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

const SHORT_LABELS: Record<OrderProcessingStatus, string> = {
  received: 'Принята',
  matching: 'Подбор',
  proposal_ready: 'Готово',
  fulfilling: 'Отгрузка',
  completed: 'Выполнен',
};

const PAYMENT_OPTIONS: Array<{ value: PaymentStatus | 'auto'; label: string }> = [
  { value: 'auto', label: 'Оплата: авто' },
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
  const [collapsed, setCollapsed] = useState(false);
  const isModified = scenarioId !== 'matching' || paymentOverride !== null;

  if (collapsed) {
    return (
      <div className="fixed right-4 bottom-4 z-40">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-zinc-950/92 px-3.5 py-2 text-xs font-medium text-zinc-100 shadow-2xl backdrop-blur-xl transition hover:bg-zinc-900"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>Демо-панель · {SHORT_LABELS[scenarioId]}</span>
          <ChevronUp className="h-3.5 w-3.5 text-zinc-400" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Панель демонстрации прототипа"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3"
    >
      <div className="pointer-events-auto flex max-w-full items-center gap-1.5 rounded-2xl border border-white/12 bg-zinc-950/92 px-2 py-1.5 text-zinc-200 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto no-scrollbar">
          <div className="hidden items-center gap-1.5 pl-2 pr-1 text-[11px] font-medium text-zinc-400 md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Демо</span>
          </div>

          <div className="flex shrink-0 items-center gap-0.5" role="group" aria-label="Этап обработки заявки">
            {DEMO_SCENARIO_OPTIONS.map((option) => {
              const active = option.id === scenarioId;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectScenario(option.id)}
                  aria-pressed={active}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
                    active ? 'font-semibold text-zinc-950' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="demo-active-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-xs"
                    />
                  ) : null}
                  <span className="relative z-10">{SHORT_LABELS[option.id]}</span>
                  {option.badge ? (
                    <span
                      className={`relative z-10 rounded px-1 py-0.5 text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-amber-100 text-amber-900' : 'bg-white/10 text-amber-300'
                      }`}
                    >
                      {option.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px shrink-0 bg-white/12" />

          <select
            value={paymentOverride ?? 'auto'}
            aria-label="Оплата отдельно"
            onChange={(e) => {
              const val = e.target.value;
              onSelectPaymentOverride(val === 'auto' ? null : (val as PaymentStatus));
            }}
            className="shrink-0 rounded-xl border border-white/10 bg-white/8 px-2.5 py-1.5 text-xs font-medium text-zinc-100 transition hover:bg-white/12 focus:outline-none"
          >
            {PAYMENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100">
                {opt.label}
              </option>
            ))}
          </select>

          {isModified ? (
            <button
              type="button"
              onClick={onReset}
              title="Сбросить к исходной заявке (9/10)"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-white/8 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Сбросить</span>
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="Свернуть демо-панель"
          aria-label="Свернуть демо-панель"
          className="shrink-0 rounded-xl border border-white/10 bg-white/5 p-1.5 text-zinc-400 transition hover:bg-white/15 hover:text-white"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
