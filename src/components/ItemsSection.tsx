import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock3,
  CornerDownRight,
  Download,
  LayoutGrid,
  PackageSearch,
  Search,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { CATEGORY_META, classifyOrderItem } from '../domain/categories';
import type { ItemCategoryId, OrderItem, OrderScenarioView } from '../types/order';
import { buildItemsCsv, formatMoneyKopecks, pluralizeRu } from '../utils/format';

export type ItemFilter = 'all' | 'matched' | 'pending';
type ItemSort = 'id' | 'total_desc' | 'eta';
type ViewMode = 'table' | 'cards';

interface ItemsSectionProps {
  order: OrderScenarioView;
  filter: ItemFilter;
  onFilterChange: (filter: ItemFilter) => void;
  selectedCategory: ItemCategoryId | null;
  onSelectCategory: (cat: ItemCategoryId | null) => void;
  highlightedItemId: number | null;
  onFocusPendingItem: () => void;
  onSimulateItem10Match: () => void;
  onCopiedSku?: (sku: string) => void;
  onExportedCsv?: () => void;
}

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

export function ItemsSection({
  order,
  filter,
  onFilterChange,
  selectedCategory,
  onSelectCategory,
  highlightedItemId,
  onFocusPendingItem,
  onSimulateItem10Match,
  onCopiedSku,
  onExportedCsv,
}: ItemsSectionProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<ItemSort>('id');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    const filtered = order.items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (selectedCategory && classifyOrderItem(item) !== selectedCategory) return false;
      return matchesSearch(item, search);
    });

    if (sortBy === 'total_desc') {
      return [...filtered].sort(
        (a, b) => (b.lineTotalKopecks ?? -1) - (a.lineTotalKopecks ?? -1)
      );
    }

    if (sortBy === 'eta') {
      return [...filtered].sort((a, b) => {
        if (!a.shippingEta && !b.shippingEta) return a.id - b.id;
        if (!a.shippingEta) return 1;
        if (!b.shippingEta) return -1;
        return a.shippingEta.localeCompare(b.shippingEta, 'ru');
      });
    }

    return filtered;
  }, [order.items, filter, selectedCategory, search, sortBy]);

  function handleExportCsv() {
    const csv = buildItemsCsv(order.items);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `order-${order.number}-positions.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportedCsv?.();
  }

  async function handleCopySku(sku: string) {
    try {
      await navigator.clipboard.writeText(sku);
      setCopiedSku(sku);
      onCopiedSku?.(sku);
      window.setTimeout(() => setCopiedSku(null), 1500);
    } catch {
      setCopiedSku(null);
    }
  }

  const filterOptions: Array<{
    id: ItemFilter;
    label: string;
  }> = [
    { id: 'all', label: `Все · ${order.totalCount}` },
    { id: 'matched', label: `Подобрано · ${order.matchedCount}` },
    { id: 'pending', label: `В подборе · ${order.pendingCount}` },
  ];

  const firstPendingItem = order.items.find((i) => i.status === 'pending');

  return (
    <section
      id="items-section"
      className="overflow-hidden rounded-2xl border border-zinc-200/85 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-20px_rgba(0,0,0,0.08)]"
    >
      {/* Calm Pending Disclaimer Strip */}
      {order.pendingCount > 0 && order.matchedCount > 0 && firstPendingItem ? (
        <div className="flex flex-col gap-2 border-b border-amber-200/70 bg-amber-50/70 px-5 py-3 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-2">
            <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              <strong className="font-semibold">Позиция №{firstPendingItem.id}</strong>{' '}
              («{firstPendingItem.clientName}», {firstPendingItem.quantity}{' '}
              {firstPendingItem.unit}) ожидает подбора у поставщика и пока не входит в
              сумму{' '}
              <strong className="tabular-nums">
                {formatMoneyKopecks(order.evaluatedTotalKopecks)}
              </strong>
              .
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onFocusPendingItem}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300/80 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 transition hover:bg-amber-50"
            >
              <span>К строке №{firstPendingItem.id}</span>
              <ArrowDownRight className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onSimulateItem10Match}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-amber-700"
            >
              <Sparkles className="h-3 w-3" />
              <span>Подобрать (демо)</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Header + Filter & Search Toolbar */}
      <div className="flex flex-col gap-3.5 border-b border-zinc-100 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-base font-bold text-zinc-950 sm:text-lg">
              Товарные позиции
            </h2>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600 tabular-nums">
              {filteredItems.length}
              {filteredItems.length !== order.totalCount ? ` / ${order.totalCount}` : ''}
            </span>

            {selectedCategory ? (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition hover:opacity-85 ${CATEGORY_META[selectedCategory].badgeClass}`}
              >
                <span>{CATEGORY_META[selectedCategory].label}</span>
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex flex-wrap gap-0.5 rounded-xl bg-zinc-100 p-1"
              role="group"
              aria-label="Фильтр позиций"
            >
              {filterOptions.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onFilterChange(opt.id)}
                    className={`relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      active ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="items-filter-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-2xs"
                      />
                    ) : null}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="hidden items-center gap-0.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-0.5 md:inline-flex"
              role="group"
              aria-label="Вид отображения"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-white text-zinc-950 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Таблица</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                  viewMode === 'cards'
                    ? 'bg-white text-zinc-950 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Карточки</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              title="Выгрузить таблицу позиций в CSV"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <Download className="h-3.5 w-3.5 text-zinc-400" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию, товару поставщика или артикулу…"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-1.5 pr-8 pl-8.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none sm:text-[13px]"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Очистить поиск"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <label className="flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 py-1.5 text-xs text-zinc-600">
            <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ItemSort)}
              aria-label="Сортировка позиций"
              className="bg-transparent font-medium text-zinc-800 focus:outline-none"
            >
              <option value="id">По номеру</option>
              <option value="total_desc">Сначала дорогие</option>
              <option value="eta">По сроку отгрузки</option>
            </select>
          </label>
        </div>
      </div>

      {/* Empty state */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <PackageSearch className="h-9 w-9 text-zinc-300" />
          <p className="mt-3 text-sm font-medium text-zinc-800">
            По вашему запросу позиции не найдены
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Попробуйте изменить фильтр или сбросить поисковый запрос.
          </p>
          <button
            type="button"
            onClick={() => {
              onFilterChange('all');
              onSelectCategory(null);
              setSearch('');
            }}
            className="mt-4 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Full-Width Specification Table */}
          {viewMode === 'table' ? (
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200/80 bg-zinc-50/60 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                    <th className="w-14 py-3 pr-2 pl-6">№</th>
                    <th className="py-3 pr-4">Позиция заявки и предложение поставщика</th>
                    <th className="w-24 py-3 px-3 text-right">Кол-во</th>
                    <th className="w-28 py-3 px-3 text-right">Цена</th>
                    <th className="w-32 py-3 px-3 text-right">Сумма</th>
                    <th className="w-44 py-3 px-3">Отгрузка</th>
                    <th className="w-36 py-3 pr-6 pl-3 text-right">Статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredItems.map((item) => {
                    const isPending = item.status === 'pending';
                    const isHighlighted = highlightedItemId === item.id;
                    const isExpanded = expandedId === item.id;
                    const exactSharePct =
                      item.lineTotalKopecks && order.evaluatedTotalKopecks > 0
                        ? (item.lineTotalKopecks / order.evaluatedTotalKopecks) * 100
                        : 0;

                    return (
                      <Fragment key={item.id}>
                        <tr
                          id={`item-row-${item.id}`}
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className={`cursor-pointer align-top transition-colors ${
                            isPending
                              ? 'bg-amber-50/45 shadow-[inset_2px_0_0_0_#D97706] hover:bg-amber-50/75'
                              : 'hover:bg-zinc-50/70'
                          } ${isHighlighted ? 'animate-highlight-row' : ''}`}
                        >
                          <td className="py-4 pr-2 pl-6 text-xs font-medium text-zinc-400 tabular-nums">
                            <div className="flex items-center gap-1">
                              <span>{item.id}</span>
                              <ChevronDown
                                className={`h-3 w-3 text-zinc-400 transition-transform ${
                                  isExpanded ? 'rotate-180 text-zinc-900' : ''
                                }`}
                              />
                            </div>
                          </td>

                          {/* Clean typographic pairing */}
                          <td className="py-4 pr-4">
                            <p className="font-medium leading-snug text-zinc-950">
                              {item.clientName}
                            </p>

                            <div className="mt-1.5 flex items-start gap-1.5 text-[13px]">
                              <CornerDownRight
                                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                  isPending ? 'text-amber-600' : 'text-zinc-400'
                                }`}
                              />
                              {isPending ? (
                                <span className="text-xs font-medium text-amber-900">
                                  Подбираем товар у поставщиков — не включена в текущий расчёт
                                </span>
                              ) : (
                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <span className="text-zinc-600">{item.supplierName}</span>
                                  {item.supplierSku ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleCopySku(item.supplierSku!);
                                      }}
                                      title="Скопировать артикул"
                                      className="font-mono-code inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 transition hover:bg-zinc-200"
                                    >
                                      <span>{item.supplierSku}</span>
                                      {copiedSku === item.supplierSku ? (
                                        <Check className="h-2.5 w-2.5 text-emerald-600" />
                                      ) : null}
                                    </button>
                                  ) : null}
                                </div>
                              )}
                            </div>
                          </td>

                          <td className="py-4 px-3 text-right whitespace-nowrap text-zinc-700 tabular-nums">
                            <span className="font-medium text-zinc-900">{item.quantity}</span>{' '}
                            <span className="text-xs text-zinc-500">{item.unit}</span>
                          </td>

                          <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                            {item.unitPriceKopecks !== null ? (
                              <span className="text-zinc-600">
                                {formatMoneyKopecks(item.unitPriceKopecks)}
                              </span>
                            ) : (
                              <span className="inline-block rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                                Уточняется
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                            {item.lineTotalKopecks !== null ? (
                              <span className="font-semibold text-zinc-950">
                                {formatMoneyKopecks(item.lineTotalKopecks)}
                              </span>
                            ) : (
                              <span className="text-xs font-medium text-amber-800">
                                После подбора
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-3 text-xs leading-snug text-zinc-600">
                            {item.shippingEta ?? (
                              <span className="text-amber-800/85">После подбора</span>
                            )}
                          </td>

                          <td className="py-4 pr-6 pl-3 text-right whitespace-nowrap">
                            {isPending ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                Ожидает подбора
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Подобрано
                              </span>
                            )}
                          </td>
                        </tr>

                        <AnimatePresence>
                          {isExpanded ? (
                            <tr className="bg-zinc-50/60">
                              <td colSpan={7} className="p-0">
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.18 }}
                                  className="overflow-hidden"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 px-6 py-3 text-xs">
                                    {isPending ? (
                                      <>
                                        <p className="text-zinc-600">
                                          <strong className="font-semibold text-amber-900">
                                            В работе у менеджера:
                                          </strong>{' '}
                                          уточняем наличие и цену для «{item.clientName}» (
                                          {item.quantity} {item.unit}).
                                        </p>
                                        {order.processingStatus === 'matching' ? (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onSimulateItem10Match();
                                            }}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100/80 px-3 py-1 text-xs font-semibold text-amber-950 transition hover:bg-amber-200/80"
                                          >
                                            <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                                            <span>Симулировать подбор позиции №10</span>
                                          </button>
                                        ) : null}
                                      </>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-2 text-zinc-600">
                                          <ArrowLeftRight className="h-3.5 w-3.5 text-zinc-400" />
                                          <span>
                                            <strong>Расчёт:</strong> {item.quantity}{' '}
                                            {item.unit} ×{' '}
                                            {formatMoneyKopecks(item.unitPriceKopecks!, {
                                              showKopecks: true,
                                            })}{' '}
                                            ={' '}
                                            <strong className="text-zinc-950">
                                              {formatMoneyKopecks(item.lineTotalKopecks!, {
                                                showKopecks: true,
                                              })}
                                            </strong>
                                          </span>
                                        </div>
                                        <span className="rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-medium text-zinc-600 tabular-nums">
                                          Доля в оценённой сумме: {exactSharePct.toFixed(1)}%
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </motion.div>
                              </td>
                            </tr>
                          ) : null}
                        </AnimatePresence>
                      </Fragment>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-zinc-200/80 bg-zinc-50/70">
                    <td colSpan={4} className="py-3.5 pr-3 pl-6 text-right text-xs text-zinc-500">
                      {order.matchedCount === 0 ? (
                        'Итог будет рассчитан после подбора позиций'
                      ) : order.pendingCount > 0 ? (
                        <span>
                          Предварительный итог по {order.matchedCount} оценённым позициям{' '}
                          <span className="text-amber-800">
                            (без учёта {pluralizeRu(order.pendingCount, 'позиции', 'позиций', 'позиций')} в подборе)
                          </span>
                        </span>
                      ) : (
                        `Итого по всем ${order.totalCount} позициям`
                      )}
                    </td>
                    <td className="font-display py-3.5 px-3 text-right text-base font-bold text-zinc-950 tabular-nums whitespace-nowrap">
                      {order.matchedCount === 0
                        ? '—'
                        : formatMoneyKopecks(order.evaluatedTotalKopecks, {
                            showKopecks: true,
                          })}
                    </td>
                    <td colSpan={2} className="py-3.5 pr-6 pl-3" />
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : null}

          {/* Clean Cards View (desktop toggle & mobile) */}
          <div
            className={
              viewMode === 'cards'
                ? 'grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2'
                : 'divide-y divide-zinc-100 md:hidden'
            }
          >
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              const isHighlighted = highlightedItemId === item.id;

              return (
                <article
                  key={item.id}
                  id={`item-card-${item.id}`}
                  className={`${
                    viewMode === 'cards'
                      ? 'rounded-2xl border border-zinc-200/85 bg-white p-4 transition hover:border-zinc-300'
                      : 'p-4'
                  } ${
                    isPending
                      ? 'bg-amber-50/45 shadow-[inset_2px_0_0_0_#D97706]'
                      : ''
                  } ${isHighlighted ? 'animate-highlight-row' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-400 tabular-nums">
                      Позиция №{item.id}
                    </span>
                    {isPending ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Ожидает подбора
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Подобрано
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-semibold text-zinc-950">
                    {item.clientName}
                  </p>

                  <div className="mt-2 flex items-start gap-1.5 text-xs text-zinc-600">
                    <CornerDownRight
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isPending ? 'text-amber-600' : 'text-zinc-400'
                      }`}
                    />
                    {isPending ? (
                      <span className="font-medium text-amber-900">
                        Подбираем у поставщиков — не включена в текущий расчёт
                      </span>
                    ) : (
                      <span>
                        {item.supplierName}{' '}
                        {item.supplierSku ? (
                          <span className="font-mono-code ml-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">
                            {item.supplierSku}
                          </span>
                        ) : null}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-zinc-100 bg-zinc-50/70 p-2.5 text-xs">
                    <div>
                      <span className="block text-[10px] text-zinc-500">Кол-во</span>
                      <span className="mt-0.5 block font-semibold text-zinc-900 tabular-nums">
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-500">Цена</span>
                      <span className="mt-0.5 block font-medium text-zinc-700 tabular-nums">
                        {item.unitPriceKopecks !== null
                          ? formatMoneyKopecks(item.unitPriceKopecks)
                          : 'Уточняется'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-zinc-500">Сумма</span>
                      {item.lineTotalKopecks !== null ? (
                        <span className="mt-0.5 block font-bold text-zinc-950 tabular-nums">
                          {formatMoneyKopecks(item.lineTotalKopecks)}
                        </span>
                      ) : (
                        <span className="mt-0.5 block text-[11px] font-medium text-amber-800">
                          После подбора
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs text-zinc-500">
                    Отгрузка:{' '}
                    <span className="font-medium text-zinc-700">
                      {item.shippingEta ?? 'После подбора'}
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
