import { motion } from 'framer-motion';
import { Clock3, Layers3, Truck } from 'lucide-react';
import { computeCategoryBreakdown } from '../domain/categories';
import type { ItemCategoryId, OrderScenarioView } from '../types/order';
import { formatMoneyKopecks, pluralizeRu } from '../utils/format';

interface OrderInsightsStripProps {
  order: OrderScenarioView;
  selectedCategory: ItemCategoryId | null;
  onSelectCategory: (cat: ItemCategoryId | null) => void;
}

export function OrderInsightsStrip({
  order,
  selectedCategory,
  onSelectCategory,
}: OrderInsightsStripProps) {
  const breakdown = computeCategoryBreakdown(order.items, order.evaluatedTotalKopecks);

  return (
    <section
      aria-label="Визуальная сводка по заказу"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      {/* Card 1: Interactive Category Cost Breakdown */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <Layers3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Структура заказа
              </h2>
              <p className="text-[11px] text-slate-500">
                Нажмите на категорию для фильтрации
              </p>
            </div>
          </div>

          {selectedCategory ? (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Все категории
            </button>
          ) : null}
        </div>

        {/* Multi-color stacked bar */}
        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
          {order.evaluatedTotalKopecks > 0 ? (
            breakdown.map((entry) => {
              if (entry.sharePercent <= 0) return null;
              return (
                <motion.button
                  key={entry.category.id}
                  type="button"
                  onClick={() =>
                    onSelectCategory(
                      selectedCategory === entry.category.id ? null : entry.category.id
                    )
                  }
                  initial={false}
                  animate={{ width: `${entry.sharePercent}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  title={`${entry.category.label}: ${formatMoneyKopecks(
                    entry.totalKopecks
                  )} (${entry.sharePercent}%)`}
                  className={`h-full transition-opacity hover:opacity-90 ${
                    entry.category.barClass
                  } ${
                    selectedCategory && selectedCategory !== entry.category.id
                      ? 'opacity-35'
                      : 'opacity-100'
                  }`}
                />
              );
            })
          ) : (
            <div className="stripe-amber h-full w-full opacity-75" />
          )}
        </div>

        {/* Clickable legend chips */}
        <div className="mt-4 space-y-2">
          {breakdown.map((entry) => {
            const isSelected = selectedCategory === entry.category.id;
            return (
              <button
                key={entry.category.id}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelected ? null : entry.category.id)
                }
                className={`flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  isSelected
                    ? 'border-blue-400 bg-blue-50/70 ring-2 ring-blue-100'
                    : 'border-slate-100 bg-slate-50/70 hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${entry.category.dotClass}`}
                  />
                  <span className="font-semibold text-slate-800">
                    {entry.category.label}
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-500 tabular-nums">
                    {entry.itemCount} поз.
                  </span>
                  {entry.pendingCount > 0 ? (
                    <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      +1 в подборе
                    </span>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-2 tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {order.evaluatedTotalKopecks > 0
                      ? formatMoneyKopecks(entry.totalKopecks)
                      : 'Уточняется'}
                  </span>
                  {order.evaluatedTotalKopecks > 0 ? (
                    <span className="w-8 text-right text-[11px] font-semibold text-slate-500">
                      {entry.sharePercent}%
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Card 2: Delivery Batches & Timelines */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Партии и сроки отгрузки
            </h2>
            <p className="text-[11px] text-slate-500">
              Распределение по срокам после оплаты
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3.5">
          {order.shippingGroups.map((group) => {
            const isFast = group.label.startsWith('2-3');
            const barClass = group.isPending
              ? 'stripe-amber'
              : isFast
                ? 'bg-emerald-500'
                : 'bg-blue-600';

            return (
              <div key={group.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {group.isPending ? (
                      <Clock3 className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    ) : null}
                    <span
                      className={`truncate font-medium ${
                        group.isPending ? 'text-amber-900' : 'text-slate-700'
                      }`}
                    >
                      {group.label}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                    {pluralizeRu(group.itemCount, 'позиция', 'позиции', 'позиций')} ·{' '}
                    <span className="font-normal text-slate-500">
                      {group.unitsCount} шт.
                    </span>
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    initial={false}
                    animate={{ width: `${Math.max(8, group.sharePercent)}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className={`h-full rounded-full ${barClass}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
