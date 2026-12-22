import { motion } from 'framer-motion';
import { Check, CircleDot, History } from 'lucide-react';
import type { TimelineEvent } from '../types/order';

interface OrderTimelineProps {
  events: TimelineEvent[];
}

export function OrderTimeline({ events }: OrderTimelineProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-slate-500" />
        <h2 className="font-display text-base font-bold text-slate-900">
          История обработки заявки
        </h2>
      </div>

      <ol className="mt-4 space-y-4">
        {events.map((event, idx) => {
          const isLast = idx === events.length - 1;
          return (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className="relative flex gap-3.5"
            >
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute top-6 left-3 -ml-px h-[calc(100%-8px)] w-0.5 bg-slate-200"
                />
              ) : null}

              <div
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  event.tone === 'done'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                {event.tone === 'done' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <CircleDot className="h-3.5 w-3.5" />
                )}
              </div>

              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">{event.title}</p>
                  <span className="text-xs text-slate-400">{event.timestamp}</span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {event.description}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </section>
  );
}
