import { motion } from 'framer-motion';
import { Check, CircleDot, History } from 'lucide-react';
import type { TimelineEvent } from '../types/order';

interface OrderTimelineProps {
  events: TimelineEvent[];
}

export function OrderTimeline({ events }: OrderTimelineProps) {
  return (
    <section className="rounded-2xl border border-zinc-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-zinc-400" />
        <h2 className="font-display text-sm font-bold text-zinc-950">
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
              transition={{ duration: 0.2, delay: idx * 0.03 }}
              className="relative flex gap-3.5"
            >
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="absolute top-6 left-2.5 -ml-px h-[calc(100%-6px)] w-px bg-zinc-200"
                />
              ) : null}

              <div
                className={`relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                  event.tone === 'done'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-zinc-900 text-white'
                }`}
              >
                {event.tone === 'done' ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <CircleDot className="h-3 w-3" />
                )}
              </div>

              <div className="min-w-0 flex-1 pb-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[13px] font-medium text-zinc-950">{event.title}</p>
                  <span className="text-[11px] text-zinc-400">{event.timestamp}</span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-600">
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
