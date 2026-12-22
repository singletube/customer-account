import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  PAYMENT_STATUS_META,
  PROCESSING_STEP_MAP,
  PROCESSING_STEPS,
  STATUS_TRANSITIONS,
} from '../domain/statuses';

interface StatusGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function StatusGuideModal({ open, onClose }: StatusGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-guide-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2
                  id="status-guide-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  Как устроены статусы заявки и оплаты
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Процесс подбора и отгрузки отделён от финансового статуса оплаты счёта.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-6 text-sm">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  1. Этапы обработки заявки (глазами покупателя)
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  {PROCESSING_STEPS.map((step) => (
                    <div
                      key={step.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {step.order}. {step.title}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            step.buyerActionRequired
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-slate-200/70 text-slate-700'
                          }`}
                        >
                          {step.buyerActionSummary}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  2. Переходы между этапами
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                  {STATUS_TRANSITIONS.map((t) => (
                    <li
                      key={`${t.from}-${t.to}`}
                      className="flex flex-col gap-1 rounded-lg border border-slate-100 bg-white p-2.5"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <span>{PROCESSING_STEP_MAP[t.from].shortTitle}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                        <span>{PROCESSING_STEP_MAP[t.to].shortTitle}</span>
                      </div>
                      <span className="text-slate-600">{t.trigger}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  3. Независимый статус оплаты
                </h3>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {Object.values(PAYMENT_STATUS_META).map((pm) => (
                    <div
                      key={pm.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-3"
                    >
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pm.toneClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${pm.dotClass}`} />
                        {pm.label}
                      </span>
                      <p className="mt-1.5 text-xs text-slate-600">{pm.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
