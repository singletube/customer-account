import { RotateCcw, SlidersHorizontal } from 'lucide-react';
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

  return (
    <section
      aria-label="Панель демонстрации прототипа"
      className="border-b border-indigo-200/80 bg-indigo-50/60"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-indigo-950">
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
            <span>Демо-режим:</span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Этап обработки заявки">
            {DEMO_SCENARIO_OPTIONS.map((option) => {
              const active = option.id === scenarioId;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectScenario(option.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    active
                      ? 'bg-indigo-700 text-white shadow-xs'
                      : 'border border-indigo-200/90 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                  }`}
                >
                  <span>{option.label}</span>
                  {option.badge ? (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? 'bg-indigo-500/50 text-indigo-50'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {option.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-medium text-indigo-950">
            <span className="text-slate-600">Оплата отдельно:</span>
            <select
              value={paymentOverride ?? 'auto'}
              onChange={(e) => {
                const val = e.target.value;
                onSelectPaymentOverride(val === 'auto' ? null : (val as PaymentStatus));
              }}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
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
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Сбросить</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
