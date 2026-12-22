import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Sparkles,
} from 'lucide-react';
import {
  PAYMENT_STATUS_META,
  PROCESSING_STEP_MAP,
  PROCESSING_STEPS,
} from '../domain/statuses';
import type { OrderProcessingStatus, OrderScenarioView } from '../types/order';
import { AnimatedNumber } from './AnimatedNumber';

interface OrderHeroCardProps {
  order: OrderScenarioView;
  onSelectStep: (id: OrderProcessingStatus) => void;
  onSimulateItem10Match: () => void;
  onFocusPendingItem: () => void;
  onOpenInvoicePreview: () => void;
  onDownloadPdf?: () => void;
}

const PROCESSING_BADGE_STYLES: Record<OrderScenarioView['processingStatus'], string> = {
  received: 'border-zinc-200 bg-white text-zinc-700',
  matching: 'border-blue-200/80 bg-blue-50/70 text-blue-800',
  proposal_ready: 'border-indigo-200 bg-indigo-50/80 text-indigo-800',
  fulfilling: 'border-sky-200 bg-sky-50/80 text-sky-800',
  completed: 'border-emerald-200 bg-emerald-50/80 text-emerald-800',
};

const PROCESSING_DOT_STYLES: Record<OrderScenarioView['processingStatus'], string> = {
  received: 'bg-zinc-400',
  matching: 'bg-blue-600',
  proposal_ready: 'bg-indigo-600',
  fulfilling: 'bg-sky-600',
  completed: 'bg-emerald-600',
};

export function OrderHeroCard({
  order,
  onSelectStep,
  onSimulateItem10Match,
  onFocusPendingItem,
  onOpenInvoicePreview,
  onDownloadPdf,
}: OrderHeroCardProps) {
  const currentStep = PROCESSING_STEP_MAP[order.processingStatus];
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];
  const beamPercent = ((currentStep.order - 1) / (PROCESSING_STEPS.length - 1)) * 100;

  return (
    <div className="space-y-5">
      {/* Part A: Open Editorial Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[28px] font-bold tracking-[-0.025em] text-zinc-950 sm:text-[34px]">
            Заявка № {order.number}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-zinc-600">{order.payer.name}</span>
            <span className="text-zinc-300">·</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${
                PROCESSING_BADGE_STYLES[order.processingStatus]
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  PROCESSING_DOT_STYLES[order.processingStatus]
                }`}
              />
              <span>{currentStep.title}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${paymentMeta.toneClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${paymentMeta.dotClass}`} />
              <span>Оплата: {paymentMeta.label.toLowerCase()}</span>
            </span>
          </div>
        </div>

        {/* Top-Right Primary Action Cluster */}
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {order.invoiceAvailable ? (
            <>
              <button
                type="button"
                onClick={onOpenInvoicePreview}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 shadow-2xs transition hover:bg-zinc-50 sm:flex-initial"
              >
                <Eye className="h-3.5 w-3.5 text-zinc-500" />
                <span>Предпросмотр</span>
              </button>
              <a
                href={order.invoice.url}
                download={`invoice-${order.invoice.number}.pdf`}
                onClick={onDownloadPdf}
                className="btn-shimmer inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-zinc-800 sm:flex-initial"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>Скачать счёт PDF</span>
              </a>
            </>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-400"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Счёт не сформирован</span>
            </button>
          )}
        </div>
      </div>

      {/* Part B: Unified Architectural Status & Summary Card */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/85 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-20px_rgba(0,0,0,0.08)]">
        {/* Row 1: Minimalist 5-Step Interactive Progress Track */}
        <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
          <div className="relative hidden md:block">
            <div
              aria-hidden="true"
              className="absolute top-4 right-[10%] left-[10%] h-0.5 rounded-full bg-zinc-100"
            >
              <motion.div
                className={`h-full rounded-full ${
                  order.processingStatus === 'completed' ? 'bg-emerald-600' : 'bg-zinc-900'
                }`}
                initial={false}
                animate={{ width: `${beamPercent}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              />
            </div>

            <div className="relative grid grid-cols-5 gap-2">
              {PROCESSING_STEPS.map((step) => {
                const isCompleted =
                  step.order < currentStep.order ||
                  (order.processingStatus === 'completed' && step.id === 'completed');
                const isCurrent =
                  step.id === order.processingStatus && order.processingStatus !== 'completed';

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onSelectStep(step.id)}
                    title={`Переключиться на этап: ${step.title}`}
                    className="group relative flex flex-col items-center text-center focus-visible:outline-none"
                  >
                    <motion.div
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.96 }}
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                        isCompleted
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : isCurrent
                            ? 'border-zinc-950 bg-zinc-950 text-white ring-4 ring-zinc-950/10'
                            : 'border-zinc-200 bg-white text-zinc-400 group-hover:border-zinc-300 group-hover:text-zinc-600'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.order}
                    </motion.div>

                    <p
                      className={`mt-2.5 px-1 text-xs font-medium leading-snug transition-colors ${
                        isCurrent
                          ? 'font-semibold text-zinc-950'
                          : isCompleted
                            ? 'text-zinc-700 group-hover:text-zinc-950'
                            : 'text-zinc-400 group-hover:text-zinc-600'
                      }`}
                    >
                      {step.title}
                    </p>
                    <span
                      className={`mt-0.5 text-[10px] ${
                        isCurrent
                          ? 'font-medium text-blue-600'
                          : isCompleted
                            ? 'text-emerald-600'
                            : 'text-zinc-400'
                      }`}
                    >
                      {isCompleted ? 'Пройдено' : isCurrent ? 'Текущий этап' : 'Далее'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile compact stepper */}
          <div className="space-y-2 md:hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-900">
                Этап {currentStep.order} из {PROCESSING_STEPS.length} · {currentStep.title}
              </span>
              <span className="text-zinc-500 tabular-nums">
                {Math.round((currentStep.order / PROCESSING_STEPS.length) * 100)}%
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {PROCESSING_STEPS.map((step) => {
                const done =
                  step.order < currentStep.order ||
                  (order.processingStatus === 'completed' && step.id === 'completed');
                const active = step.id === order.processingStatus;
                return (
                  <button
                    key={step.id}
                    type="button"
                    aria-label={step.title}
                    onClick={() => onSelectStep(step.id)}
                    className={`h-1.5 rounded-full transition ${
                      done ? 'bg-emerald-600' : active ? 'bg-zinc-900' : 'bg-zinc-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: 4-Column Hairline Metrics Strip */}
        <div className="grid grid-cols-2 divide-y divide-zinc-100 border-b border-zinc-100 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {/* Metric 1: Total */}
          <div className="p-5">
            <span className="text-[11px] font-medium text-zinc-500">
              {order.matchedCount === 0
                ? 'Итоговая сумма'
                : order.isPreliminaryTotal
                  ? 'Предварительный итог'
                  : 'Итого по заявке'}
            </span>
            <div className="mt-1.5">
              {order.matchedCount === 0 ? (
                <p className="font-display text-xl font-bold text-zinc-400">Уточняется</p>
              ) : (
                <p className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-[26px]">
                  <AnimatedNumber
                    kopecks={order.evaluatedTotalKopecks}
                    fractionClassName="text-sm font-medium text-zinc-400"
                  />
                </p>
              )}
            </div>
            {order.pendingCount > 0 && order.matchedCount > 0 ? (
              <button
                type="button"
                onClick={onFocusPendingItem}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 hover:text-amber-900"
              >
                <span>Без учёта поз. №10</span>
                <ArrowDownRight className="h-3 w-3" />
              </button>
            ) : (
              <p className="mt-1.5 text-[11px] text-zinc-500">
                {order.matchedCount === 0
                  ? 'После подбора позиций'
                  : 'Без отдельного НДС'}
              </p>
            )}
          </div>

          {/* Metric 2: Readiness */}
          <div className="border-l border-zinc-100 p-5">
            <span className="text-[11px] font-medium text-zinc-500">Готовность подбора</span>
            <p className="font-display mt-1.5 text-xl font-bold tracking-tight text-zinc-950 tabular-nums sm:text-[22px]">
              {order.matchedCount} из {order.totalCount}
            </p>
            <div
              className="mt-2.5 grid max-w-[160px] grid-cols-10 gap-1"
              aria-label={`Подобрано ${order.matchedCount} из ${order.totalCount} позиций`}
            >
              {order.items.map((item) => {
                const isMatched = item.status === 'matched';
                const isActivePending = !isMatched && order.matchedCount > 0;
                return (
                  <span
                    key={item.id}
                    className={`h-1.5 rounded-full ${
                      isMatched
                        ? order.pendingCount === 0
                          ? 'bg-emerald-600'
                          : 'bg-zinc-900'
                        : isActivePending
                          ? 'amber-breathe bg-amber-500'
                          : 'bg-zinc-200'
                    }`}
                  />
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-500 tabular-nums">
              {order.matchedUnitsCount} из {order.totalUnitsCount} шт.
            </p>
          </div>

          {/* Metric 3: Shipping */}
          <div className="p-5">
            <span className="text-[11px] font-medium text-zinc-500">Сроки отгрузки</span>
            <p className="font-display mt-1.5 text-lg font-bold tracking-tight text-zinc-950 sm:text-xl">
              {order.earliestShippingEta}
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
              {order.matchedCount === 0
                ? 'Сроки уточняются у поставщиков'
                : order.pendingCount > 0
                  ? '7 поз. (2–3 дн.) · 2 поз. (5–7 дн.) · 1 в подборе'
                  : '7 поз. (2–3 дн.) · 3 поз. (5–7 дн.)'}
            </p>
          </div>

          {/* Metric 4: Invoice */}
          <div className="border-l border-zinc-100 p-5">
            <span className="text-[11px] font-medium text-zinc-500">Счёт на оплату</span>
            <p className="font-mono-code mt-2 text-base font-semibold text-zinc-950">
              {order.invoiceAvailable ? `№ ${order.invoice.number}` : 'Не выставлен'}
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              {order.invoiceAvailable
                ? `${order.invoiceTypeLabel} · ${paymentMeta.label}`
                : 'Будет доступен после подбора'}
            </p>
          </div>
        </div>

        {/* Row 3: Calm Executive Status Narrative */}
        <div className="bg-zinc-50/55 px-5 py-4 sm:px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${order.processingStatus}-${order.paymentStatus}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-zinc-950">{order.stageHeadline}</p>
                <p className="text-xs leading-relaxed text-zinc-600">{order.whatHappensNow}</p>
                <p className="flex items-center gap-1.5 pt-0.5 text-xs text-zinc-500">
                  <ArrowRight className="h-3 w-3 shrink-0 text-zinc-400" />
                  <span>
                    <strong className="font-medium text-zinc-700">Дальше:</strong>{' '}
                    {order.nextStepNote}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {order.processingStatus === 'matching' ? (
                  <button
                    type="button"
                    onClick={onSimulateItem10Match}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 shadow-2xs transition hover:border-zinc-400 hover:bg-zinc-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    <span>Симулировать подбор №10</span>
                  </button>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      order.buyerActionRequired
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
                        : 'border-zinc-200 bg-white text-zinc-600'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        order.buyerActionRequired ? 'text-indigo-600' : 'text-emerald-600'
                      }`}
                    />
                    <span>{order.buyerActionLabel}</span>
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
