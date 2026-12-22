import { motion } from 'framer-motion';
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
      aria-label="Структура заказа и партии отгрузки"
      className="rounded-2xl border border-zinc-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6"
    >
      {/* Part 1: Category Breakdown */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-zinc-950">
              Структура заказа по категориям
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Нажмите на категорию, чтобы отфильтровать таблицу выше
            </p>
          </div>
          {selectedCategory ? (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Сбросить фильтр
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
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
                  className={`h-full transition-opacity hover:opacity-85 ${
                    entry.category.barClass
                  } ${
                    selectedCategory && selectedCategory !== entry.category.id
                      ? 'opacity-30'
                      : 'opacity-100'
                  }`}
                />
              );
            })
          ) : (
            <div className="stripe-amber h-full w-full opacity-75" />
          )}
        </div>

        <div className="mt-3.5 space-y-1.5">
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
                    ? 'border-zinc-900 bg-zinc-50 ring-2 ring-zinc-900/10'
                    : 'border-zinc-100 bg-zinc-50/50 hover:border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${entry.category.dotClass}`} />
                  <span className="font-medium text-zinc-900">{entry.category.label}</span>
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {entry.itemCount} поз.
                  </span>
                  {entry.pendingCount > 0 ? (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                      +1 в подборе
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-semibold text-zinc-950">
                    {order.evaluatedTotalKopecks > 0
                      ? formatMoneyKopecks(entry.totalKopecks)
                      : 'Уточняется'}
                  </span>
                  {order.evaluatedTotalKopecks > 0 ? (
                    <span className="w-8 text-right text-[11px] text-zinc-500">
                      {entry.sharePercent}%
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Part 2: Shipping Batches */}
      <div className="mt-5 border-t border-zinc-100 pt-5">
        <h3 className="font-display text-sm font-bold text-zinc-950">
          Партии отгрузки после оплаты
        </h3>

        <div className="mt-3.5 space-y-3">
          {order.shippingGroups.map((group) => {
            const isFast = group.label.startsWith('2-3');
            const barClass = group.isPending
              ? 'stripe-amber'
              : isFast
                ? 'bg-emerald-600'
                : 'bg-zinc-800';

            return (
              <div key={group.label} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={
                      group.isPending ? 'font-medium text-amber-800' : 'text-zinc-700'
                    }
                  >
                    {group.label}
                  </span>
                  <span className="font-medium text-zinc-900 tabular-nums">
                    {pluralizeRu(group.itemCount, 'позиция', 'позиции', 'позиций')} ·{' '}
                    <span className="text-zinc-500">{group.unitsCount} шт.</span>
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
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
