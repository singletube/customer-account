import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
} from 'lucide-react';
import {
  PAYMENT_STATUS_META,
  PROCESSING_STEP_MAP,
  PROCESSING_STEPS,
} from '../domain/statuses';
import type { OrderScenarioView } from '../types/order';

interface OrderHeroCardProps {
  order: OrderScenarioView;
}

const PROCESSING_BADGE_STYLES: Record<OrderScenarioView['processingStatus'], string> = {
  received: 'border-slate-200 bg-slate-100 text-slate-800',
  matching: 'border-blue-200 bg-blue-50 text-blue-800',
  proposal_ready: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  fulfilling: 'border-sky-200 bg-sky-50 text-sky-800',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

export function OrderHeroCard({ order }: OrderHeroCardProps) {
  const currentStep = PROCESSING_STEP_MAP[order.processingStatus];
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      {/* Top row: Order ID + Dual independent statuses */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Заявка № {order.number}
            </h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
              {order.matchedCount} из {order.totalCount} подобрано
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Покупатель: <span className="font-medium text-slate-800">{order.payer.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-stretch gap-2.5">
          <div className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2">
            <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              Обработка заявки
            </span>
            <span
              className={`mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                PROCESSING_BADGE_STYLES[order.processingStatus]
              }`}
            >
              {order.processingStatus === 'completed' ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock3 className="h-3.5 w-3.5" />
              )}
              {currentStep.title}
            </span>
          </div>

          <div className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2">
            <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              Статус оплаты
            </span>
            <span
              className={`mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paymentMeta.toneClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${paymentMeta.dotClass}`} />
              {paymentMeta.label}
            </span>
          </div>
        </div>
      </div>

      {/* 5-step horizontal stepper (desktop & tablet) */}
      <div className="py-5">
        <div className="hidden md:grid md:grid-cols-5 md:gap-2">
          {PROCESSING_STEPS.map((step, index) => {
            const isCompleted =
              step.order < currentStep.order ||
              (order.processingStatus === 'completed' && step.id === 'completed');
            const isCurrent =
              step.id === order.processingStatus && order.processingStatus !== 'completed';

            return (
              <div key={step.id} className="relative flex flex-col">
                <div className="flex items-center">
                  <div
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition ${
                      isCompleted
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : isCurrent
                          ? 'border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100'
                          : 'border-slate-200 bg-white text-slate-400'
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : step.order}
                  </div>
                  {index < PROCESSING_STEPS.length - 1 ? (
                    <div
                      className={`ml-2 h-0.5 flex-1 rounded-full ${
                        step.order < currentStep.order ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  ) : null}
                </div>
                <div className="mt-2.5 pr-2">
                  <p
                    className={`text-xs font-semibold leading-snug ${
                      isCurrent
                        ? 'text-blue-700'
                        : isCompleted
                          ? 'text-slate-900'
                          : 'text-slate-400'
                    }`}
                  >
                    {step.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact mobile stepper */}
        <div className="space-y-2.5 md:hidden">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-blue-700">
              Этап {currentStep.order} из {PROCESSING_STEPS.length}: {currentStep.title}
            </span>
            <span className="text-slate-500 tabular-nums">
              {Math.round((currentStep.order / PROCESSING_STEPS.length) * 100)}%
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {PROCESSING_STEPS.map((step) => {
              const active = step.order <= currentStep.order;
              return (
                <div
                  key={step.id}
                  className={`h-1.5 rounded-full ${
                    step.order < currentStep.order ||
                    order.processingStatus === 'completed'
                      ? 'bg-emerald-500'
                      : active
                        ? 'bg-blue-600'
                        : 'bg-slate-200'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Clear buyer-oriented summary box */}
      <div
        className={`rounded-xl border p-4 ${
          order.buyerActionRequired
            ? 'border-indigo-200 bg-indigo-50/70'
            : 'border-slate-200/90 bg-slate-50/80'
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Что происходит сейчас
            </p>
            <p className="text-sm leading-relaxed text-slate-800">{order.whatHappensNow}</p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              order.buyerActionRequired
                ? 'border-indigo-300 bg-white text-indigo-700 shadow-2xs'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {order.buyerActionRequired ? (
              <AlertCircle className="h-3.5 w-3.5 text-indigo-600" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            )}
            <span>{order.buyerActionLabel}</span>
          </span>
        </div>

        <div className="mt-3 flex items-start gap-2 border-t border-slate-200/70 pt-3 text-xs text-slate-600">
          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            <strong className="font-medium text-slate-700">Что дальше:</strong>{' '}
            {order.nextStepNote}
          </span>
        </div>
      </div>
    </section>
  );
}
