import {
  CheckCircle2,
  Clock3,
  CornerDownRight,
  PackageSearch,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { OrderItem, OrderScenarioView } from '../types/order';
import { formatMoneyKopecks, pluralizeRu } from '../utils/format';

interface ItemsSectionProps {
  order: OrderScenarioView;
}

type ItemFilter = 'all' | 'matched' | 'pending';

function matchesSearch(item: OrderItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    item.clientName.toLowerCase().includes(q) ||
    (item.supplierName?.toLowerCase().includes(q) ?? false) ||
    (item.supplierSku?.toLowerCase().includes(q) ?? false) ||
    String(item.id) === q
  );
}

export function ItemsSection({ order }: ItemsSectionProps) {
  const [filter, setFilter] = useState<ItemFilter>('all');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    return order.items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      return matchesSearch(item, search);
    });
  }, [order.items, filter, search]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Header + Filter & Search bar */}
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-slate-900">Товарные позиции</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
              {order.totalCount}
            </span>
          </div>

          {/* Filter pills */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Фильтр позиций">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Все · {order.totalCount}
            </button>
            <button
              type="button"
              onClick={() => setFilter('matched')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filter === 'matched'
                  ? 'bg-emerald-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Подобрано · {order.matchedCount}
            </button>
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filter === 'pending'
                  ? 'bg-amber-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Ожидает подбора · {order.pendingCount}
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию из заявки, товару поставщика или артикулу…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Очистить поиск"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Empty state */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <PackageSearch className="h-9 w-9 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-800">
            По вашему запросу позиции не найдены
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Попробуйте изменить фильтр или сбросить поисковый запрос.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearch('');
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="w-12 py-3 pr-2 pl-6">№</th>
                  <th className="py-3 pr-4">Позиция заявки → Предложение поставщика</th>
                  <th className="w-24 py-3 px-3 text-right">Кол-во</th>
                  <th className="w-28 py-3 px-3 text-right">Цена</th>
                  <th className="w-32 py-3 px-3 text-right">Сумма</th>
                  <th className="w-48 py-3 pr-6 pl-4">Отгрузка и статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending';
                  return (
                    <tr
                      key={item.id}
                      className={`align-top transition-colors ${
                        isPending
                          ? 'border-l-4 border-l-amber-400 bg-amber-50/45 hover:bg-amber-50/70'
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-4 pr-2 pl-6 text-xs font-semibold text-slate-500 tabular-nums">
                        {item.id}
                      </td>

                      {/* Paired clientName -> supplierName */}
                      <td className="py-4 pr-4">
                        <div>
                          <span className="inline-block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                            Из заявки
                          </span>
                          <p className="mt-0.5 font-medium leading-snug text-slate-900">
                            {item.clientName}
                          </p>
                        </div>

                        <div className="mt-2.5 flex items-start gap-1.5 border-l-2 border-slate-200 pl-2.5">
                          <CornerDownRight
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              isPending ? 'text-amber-500' : 'text-blue-500'
                            }`}
                          />
                          {isPending ? (
                            <div>
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100/80 px-2 py-0.5 text-xs font-semibold text-amber-900">
                                <Clock3 className="h-3 w-3" />
                                Подбираем товар у поставщиков
                              </span>
                              <p className="mt-1 text-xs text-slate-600">
                                Позиция в работе — не включена в текущий счёт и итог
                              </p>
                            </div>
                          ) : (
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-semibold tracking-wider text-blue-700 uppercase">
                                  Подобрано
                                </span>
                                {item.supplierSku ? (
                                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                                    {item.supplierSku}
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 text-[13px] leading-snug text-slate-700">
                                {item.supplierName}
                              </p>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap text-slate-800 tabular-nums">
                        <span className="font-medium">{item.quantity}</span>{' '}
                        <span className="text-xs text-slate-500">{item.unit}</span>
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                        {item.unitPriceKopecks !== null ? (
                          <span className="text-slate-700">
                            {formatMoneyKopecks(item.unitPriceKopecks)}
                          </span>
                        ) : (
                          <span className="inline-block rounded-md bg-amber-100/70 px-2 py-0.5 text-xs font-medium text-amber-900">
                            Уточняется
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                        {item.lineTotalKopecks !== null ? (
                          <span className="font-semibold text-slate-900">
                            {formatMoneyKopecks(item.lineTotalKopecks)}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-amber-800">
                            После подбора
                          </span>
                        )}
                      </td>

                      <td className="py-4 pr-6 pl-4">
                        {isPending ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              <Clock3 className="h-3 w-3" />
                              Ожидает подбора
                            </span>
                            <p className="text-xs text-slate-500">Срок: после подбора</p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              Подобрано
                            </span>
                            <p className="text-xs leading-snug text-slate-600">
                              {item.shippingEta}
                            </p>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50/90">
                  <td colSpan={4} className="py-4 pr-3 pl-6 text-right text-xs text-slate-600">
                    {order.matchedCount === 0 ? (
                      'Итог будет рассчитан после подбора позиций'
                    ) : order.pendingCount > 0 ? (
                      <span>
                        Итого по {order.matchedCount} оценённым позициям{' '}
                        <span className="text-amber-800">
                          (без учёта {pluralizeRu(order.pendingCount, 'позиции', 'позиций', 'позиций')} в подборе)
                        </span>
                      </span>
                    ) : (
                      `Итого по всем ${order.totalCount} позициям`
                    )}
                  </td>
                  <td className="py-4 px-3 text-right text-base font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {order.matchedCount === 0
                      ? '—'
                      : formatMoneyKopecks(order.evaluatedTotalKopecks)}
                  </td>
                  <td className="py-4 pr-6 pl-4" />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <article
                  key={item.id}
                  className={`p-4 ${
                    isPending ? 'border-l-4 border-l-amber-400 bg-amber-50/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      Позиция №{item.id}
                    </span>
                    {isPending ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        <Clock3 className="h-3 w-3" />
                        Ожидает подбора
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        Подобрано
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5">
                    <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Из заявки
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {item.clientName}
                    </p>
                  </div>

                  <div className="mt-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
                    {isPending ? (
                      <div className="text-xs text-amber-900">
                        <p className="font-semibold">Подбираем товар у поставщиков</p>
                        <p className="mt-0.5 text-amber-800/90">
                          Не включена в текущий счёт и предварительный итог.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold tracking-wider text-blue-700 uppercase">
                            Предложение поставщика
                          </span>
                          {item.supplierSku ? (
                            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                              {item.supplierSku}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {item.supplierName}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-500">Кол-во</span>
                      <span className="mt-0.5 block font-semibold text-slate-900 tabular-nums">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">Цена</span>
                      <span className="mt-0.5 block font-medium text-slate-800 tabular-nums">
                        {item.unitPriceKopecks !== null
                          ? formatMoneyKopecks(item.unitPriceKopecks)
                          : 'Уточняется'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-500">Сумма</span>
                      <span className="mt-0.5 block font-bold text-slate-900 tabular-nums">
                        {item.lineTotalKopecks !== null
                          ? formatMoneyKopecks(item.lineTotalKopecks)
                          : 'После подбора'}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-500">
                    Отгрузка:{' '}
                    <span className="font-medium text-slate-700">
                      {item.shippingEta ?? 'Уточнится после подбора'}
                    </span>
                  </p>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
