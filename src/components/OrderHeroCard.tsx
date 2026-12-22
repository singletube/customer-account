import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  FileCheck2,
  Package,
  PackageCheck,
  SearchCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  PAYMENT_STATUS_META,
  PROCESSING_STEP_MAP,
  PROCESSING_STEPS,
} from '../domain/statuses';
import type { OrderProcessingStatus, OrderScenarioView } from '../types/order';
import { pluralizeRu } from '../utils/format';

interface OrderHeroCardProps {
  order: OrderScenarioView;
  onSelectStep: (id: OrderProcessingStatus) => void;
  onSimulateItem10Match: () => void;
  onDownloadPdf?: () => void;
}

const PROCESSING_BADGE_STYLES: Record<OrderScenarioView['processingStatus'], string> = {
  received: 'border-slate-200 bg-slate-100 text-slate-800',
  matching: 'border-blue-200 bg-blue-50 text-blue-800',
  proposal_ready: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  fulfilling: 'border-sky-200 bg-sky-50 text-sky-800',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

const TOP_BAR_ACCENT: Record<OrderScenarioView['processingStatus'], string> = {
  received: 'from-slate-400 via-slate-500 to-slate-400',
  matching: 'from-blue-600 via-cyan-500 to-amber-500',
  proposal_ready: 'from-indigo-600 via-blue-600 to-violet-500',
  fulfilling: 'from-sky-500 via-blue-600 to-emerald-500',
  completed: 'from-emerald-500 via-teal-500 to-emerald-600',
};

const SPOTLIGHT_THEME: Record<OrderScenarioView['processingStatus'], string> = {
  received: 'border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100/50',
  matching: 'border-blue-200/80 bg-gradient-to-r from-blue-50/90 via-sky-50/50 to-amber-50/40',
  proposal_ready: 'border-indigo-200 bg-gradient-to-r from-indigo-50/90 to-violet-50/60',
  fulfilling: 'border-sky-200 bg-gradient-to-r from-sky-50/90 to-emerald-50/40',
  completed: 'border-emerald-200 bg-gradient-to-r from-emerald-50/90 to-teal-50/50',
};

const STEP_ICONS: Record<OrderProcessingStatus, typeof ClipboardList> = {
  received: ClipboardList,
  matching: SearchCheck,
  proposal_ready: FileCheck2,
  fulfilling: Truck,
  completed: PackageCheck,
};

export function OrderHeroCard({
  order,
  onSelectStep,
  onSimulateItem10Match,
  onDownloadPdf,
}: OrderHeroCardProps) {
  const currentStep = PROCESSING_STEP_MAP[order.processingStatus];
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];
  const beamPercent = ((currentStep.order - 1) / (PROCESSING_STEPS.length - 1)) * 100;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-14px_rgba(15,23,42,0.1)]">
      <div
        className={`h-1.5 w-full bg-gradient-to-r transition-all duration-500 ${
          TOP_BAR_ACCENT[order.processingStatus]
        }`}
      />

      <div className="p-5 sm:p-6">
        {/* Top row: Order ID + Dual independent statuses */}
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-[28px]">
                Заявка № {order.number}
              </h1>
              <span className="rounded-lg border border-blue-200/80 bg-blue-50/70 px-2.5 py-0.5 text-xs font-semibold text-blue-800 tabular-nums">
                {order.matchedCount} из {order.totalCount} подобрано
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate-600">
              Покупатель:{' '}
              <span className="font-semibold text-slate-900">{order.payer.name}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:items-stretch">
            <div className="flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2">
              <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Обработка заявки
              </span>
              <span
                className={`mt-1 inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                  PROCESSING_BADGE_STYLES[order.processingStatus]
                }`}
              >
                {order.processingStatus === 'completed' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Clock3 className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="whitespace-nowrap">{currentStep.title}</span>
              </span>
            </div>

            <div className="flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2">
              <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Статус оплаты
              </span>
              <span
                className={`mt-1 inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${paymentMeta.toneClass}`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${paymentMeta.dotClass}`} />
                <span className="whitespace-nowrap">{paymentMeta.label}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Expressive 5-step Icon Journey Map (desktop & tablet) */}
        <div className="py-5">
          <div className="relative hidden md:block">
            <div
              aria-hidden="true"
              className="absolute top-5 right-[10%] left-[10%] h-1 rounded-full bg-slate-100"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-500 to-blue-600"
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
                const StepIcon = STEP_ICONS[step.id];

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onSelectStep(step.id)}
                    title={`Посмотреть этап: ${step.title}`}
                    className="group relative flex flex-col items-center text-center focus-visible:outline-none"
                  >
                    <div className="relative flex items-center justify-center">
                      {isCurrent ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-2xl bg-blue-400/30 animate-ping"
                        />
                      ) : null}
                      <motion.div
                        whileHover={{ scale: 1.07, y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                          isCompleted
                            ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/25'
                            : isCurrent
                              ? 'border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100 shadow-md shadow-blue-600/25'
                              : 'border-slate-200 bg-white text-slate-400 group-hover:border-slate-300 group-hover:text-slate-600'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-4.5 w-4.5" />
                        ) : (
                          <StepIcon className="h-4.5 w-4.5" />
                        )}
                      </motion.div>
                    </div>

                    <p
                      className={`mt-2.5 px-1 text-xs font-semibold leading-snug transition-colors ${
                        isCurrent
                          ? 'text-blue-700'
                          : isCompleted
                            ? 'text-slate-900 group-hover:text-blue-700'
                            : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    >
                      {step.title}
                    </p>
                    <span
                      className={`mt-0.5 text-[10px] font-medium ${
                        isCurrent
                          ? 'text-blue-600'
                          : isCompleted
                            ? 'text-emerald-600'
                            : 'text-slate-400'
                      }`}
                    >
                      {isCompleted ? 'Пройдено' : isCurrent ? 'Сейчас здесь' : 'Далее'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact mobile stepper */}
          <div className="space-y-2.5 md:hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-blue-700">
                Этап {currentStep.order} из {PROCESSING_STEPS.length}: {currentStep.title}
              </span>
              <span className="font-semibold text-slate-500 tabular-nums">
                {Math.round((currentStep.order / PROCESSING_STEPS.length) * 100)}%
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {PROCESSING_STEPS.map((step) => {
                const active = step.order <= currentStep.order;
                return (
                  <button
                    key={step.id}
                    type="button"
                    aria-label={step.title}
                    onClick={() => onSelectStep(step.id)}
                    className={`h-2 rounded-full transition ${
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

        {/* KPI Micro-Strip */}
        <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 sm:gap-4 sm:px-4">
          <div className="flex items-start gap-2.5">
            <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-700 sm:flex">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Позиции
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-slate-900 tabular-nums sm:text-sm">
                {order.matchedCount} из {order.totalCount} подобрано
              </span>
            </div>
          </div>
          <div className="flex items-start gap-2.5 border-l border-slate-200/80 pl-2.5 sm:pl-4">
            <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-100/80 text-cyan-700 sm:flex">
              <Package className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Объём заявки
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-slate-900 tabular-nums sm:text-sm">
                {pluralizeRu(order.totalUnitsCount, 'единица', 'единицы', 'единиц')}{' '}
                <span className="hidden font-normal text-slate-500 sm:inline">
                  ({order.matchedUnitsCount} в расчёте)
                </span>
              </span>
            </div>
          </div>
          <div className="flex items-start gap-2.5 border-l border-slate-200/80 pl-2.5 sm:pl-4">
            <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100/80 text-emerald-700 sm:flex">
              <Truck className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Отгрузка от
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-slate-900 sm:text-sm">
                {order.earliestShippingEta}
              </span>
            </div>
          </div>
        </div>

        {/* Vivid Action Spotlight Card */}
        <div
          className={`rounded-xl border p-4 transition-colors ${
            SPOTLIGHT_THEME[order.processingStatus]
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${order.processingStatus}-${order.paymentStatus}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <p className="font-display text-sm font-bold text-slate-950 sm:text-base">
                    {order.stageHeadline}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {order.whatHappensNow}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      order.buyerActionRequired
                        ? 'border-indigo-300 bg-white text-indigo-700 shadow-2xs'
                        : 'border-white/90 bg-white/90 text-slate-700 shadow-2xs'
                    }`}
                  >
                    {order.buyerActionRequired ? (
                      <AlertCircle className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    <span>{order.buyerActionLabel}</span>
                  </span>

                  {order.processingStatus === 'matching' ? (
                    <button
                      type="button"
                      onClick={onSimulateItem10Match}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-100 to-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 shadow-xs transition hover:from-amber-200 hover:to-amber-100"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      <span>Симулировать подбор №10</span>
                    </button>
                  ) : null}

                  {order.processingStatus === 'received' ? (
                    <button
                      type="button"
                      onClick={() => onSelectStep('matching')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-xs transition hover:bg-blue-50"
                    >
                      <span>Показать этап подбора</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : null}

                  {order.buyerActionRequired && order.invoiceAvailable ? (
                    <a
                      href={order.invoice.url}
                      download={`invoice-${order.invoice.number}.pdf`}
                      onClick={onDownloadPdf}
                      className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Скачать счёт PDF</span>
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 border-t border-slate-200/70 pt-3 text-xs text-slate-600">
                <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  <strong className="font-medium text-slate-800">Что дальше:</strong>{' '}
                  {order.nextStepNote}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
