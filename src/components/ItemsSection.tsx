import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Cylinder,
  Download,
  Gauge,
  LayoutGrid,
  PackageSearch,
  Search,
  Sparkles,
  Table2,
  Wrench,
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

const CATEGORY_ICONS: Record<ItemCategoryId, typeof Cylinder> = {
  pipes: Cylinder,
  fittings: Wrench,
  valves: Gauge,
};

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
    activeBg: string;
  }> = [
    { id: 'all', label: `Все · ${order.totalCount}`, activeBg: 'bg-slate-900' },
    {
      id: 'matched',
      label: `Подобрано · ${order.matchedCount}`,
      activeBg: 'bg-emerald-700',
    },
    {
      id: 'pending',
      label: `Ожидает подбора · ${order.pendingCount}`,
      activeBg: 'bg-amber-700',
    },
  ];

  const firstPendingItem = order.items.find((i) => i.status === 'pending');

  return (
    <section
      id="items-section"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      {/* Pending Spotlight Banner */}
      {order.pendingCount > 0 && order.matchedCount > 0 && firstPendingItem ? (
        <div className="flex flex-col gap-2.5 border-b border-amber-200/80 bg-gradient-to-r from-amber-50/95 via-amber-50/70 to-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-2.5 text-xs">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed text-amber-950">
              <strong className="font-semibold">
                {pluralizeRu(order.pendingCount, 'позиция', 'позиции', 'позиций')} ожидает
                подбора:
              </strong>{' '}
              «{firstPendingItem.clientName}» ({firstPendingItem.quantity}{' '}
              {firstPendingItem.unit}) — цена уточняется и не входит в сумму{' '}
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
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300/80 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-50"
            >
              <span>К строке №{firstPendingItem.id}</span>
              <ArrowDownRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onSimulateItem10Match}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-700"
            >
              <Sparkles className="h-3 w-3" />
              <span>Подобрать</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Header + Filter & Search bar */}
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Товарные позиции
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
              {filteredItems.length}
              {filteredItems.length !== order.totalCount ? ` из ${order.totalCount}` : ''}
            </span>

            {selectedCategory ? (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition hover:opacity-85 ${CATEGORY_META[selectedCategory].badgeClass}`}
              >
                <span>{CATEGORY_META[selectedCategory].label}</span>
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Shared-element Filter pills */}
            <div
              className="flex flex-wrap gap-1 rounded-xl bg-slate-100/80 p-1"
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
                      active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="items-filter-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className={`absolute inset-0 rounded-lg shadow-2xs ${opt.activeBg}`}
                      />
                    ) : null}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Table / Cards View Switcher (desktop) */}
            <div
              className="hidden items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50/80 p-0.5 md:inline-flex"
              role="group"
              aria-label="Вид отображения"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Табличный вид"
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Таблица</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                title="Карточный вид"
                aria-pressed={viewMode === 'cards'}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-slate-400" />
              <span>CSV</span>
            </button>
          </div>
        </div>

        {/* Search + Sort bar */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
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

          <label className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs text-slate-600">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ItemSort)}
              aria-label="Сортировка позиций"
              className="bg-transparent font-medium text-slate-800 focus:outline-none"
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
              onFilterChange('all');
              onSelectCategory(null);
              setSearch('');
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          {viewMode === 'table' ? (
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="w-14 py-3 pr-2 pl-6">№</th>
                    <th className="py-3 pr-4">Позиция заявки → Предложение поставщика</th>
                    <th className="w-24 py-3 px-3 text-right">Кол-во</th>
                    <th className="w-28 py-3 px-3 text-right">Цена</th>
                    <th className="w-36 py-3 px-3 text-right">Сумма</th>
                    <th className="w-48 py-3 pr-6 pl-4">Отгрузка и статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const isPending = item.status === 'pending';
                    const isHighlighted = highlightedItemId === item.id;
                    const isExpanded = expandedId === item.id;
                    const catId = classifyOrderItem(item);
                    const catMeta = CATEGORY_META[catId];
                    const CatIcon = CATEGORY_ICONS[catId];
                    const exactSharePct =
                      item.lineTotalKopecks && order.evaluatedTotalKopecks > 0
                        ? (item.lineTotalKopecks / order.evaluatedTotalKopecks) * 100
                        : 0;
                    const barPct =
                      exactSharePct > 0 ? Math.max(5, Math.round(exactSharePct)) : 0;

                    return (
                      <Fragment key={item.id}>
                        <tr
                          id={`item-row-${item.id}`}
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className={`cursor-pointer align-top transition-colors ${
                            isPending
                              ? 'bg-amber-50/55 shadow-[inset_3px_0_0_0_#F59E0B] hover:bg-amber-50/85'
                              : 'hover:bg-slate-50/80'
                          } ${isHighlighted ? 'animate-highlight-row' : ''}`}
                        >
                          <td className="py-4 pr-2 pl-6 text-xs font-semibold text-slate-500 tabular-nums">
                            <div className="flex items-center gap-1">
                              <span>{item.id}</span>
                              <ChevronDown
                                className={`h-3 w-3 text-slate-400 transition-transform ${
                                  isExpanded ? 'rotate-180 text-blue-600' : ''
                                }`}
                              />
                            </div>
                          </td>

                          {/* Paired clientName -> supplierName with Category Icon */}
                          <td className="py-4 pr-4">
                            <div className="flex items-start gap-2.5">
                              <div
                                title={catMeta.label}
                                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                                  isPending
                                    ? 'border-amber-200 bg-amber-100/80 text-amber-800'
                                    : catMeta.iconBgClass
                                }`}
                              >
                                {isPending ? (
                                  <Clock3 className="h-3.5 w-3.5" />
                                ) : (
                                  <CatIcon className="h-3.5 w-3.5" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                    Из заявки
                                  </span>
                                  <span className="text-[10px] text-slate-300">·</span>
                                  <span className="text-[10px] font-medium text-slate-500">
                                    {catMeta.shortLabel}
                                  </span>
                                </div>
                                <p className="mt-0.5 font-medium leading-snug text-slate-900">
                                  {item.clientName}
                                </p>

                                <div className="mt-2 ml-0.5 flex items-start gap-2 border-l-2 border-slate-200 pl-2.5">
                                  {isPending ? (
                                    <div className="py-0.5">
                                      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200/80 bg-amber-100/80 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-900">
                                        <Clock3 className="h-3 w-3 shrink-0" />
                                        <span>Подбираем у поставщиков</span>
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
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleCopySku(item.supplierSku!);
                                            }}
                                            title="Скопировать артикул"
                                            className="font-mono-code inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 transition hover:bg-slate-200/80"
                                          >
                                            <span>{item.supplierSku}</span>
                                            {copiedSku === item.supplierSku ? (
                                              <Check className="h-2.5 w-2.5 text-emerald-600" />
                                            ) : null}
                                          </button>
                                        ) : null}
                                      </div>
                                      <p className="mt-0.5 text-[13px] leading-snug text-slate-700">
                                        {item.supplierName}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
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
                              <span className="inline-block rounded-md border border-amber-200/70 bg-amber-100/70 px-2 py-0.5 text-xs font-medium text-amber-900">
                                Уточняется
                              </span>
                            )}
                          </td>

                          <td className="py-4 px-3 text-right whitespace-nowrap tabular-nums">
                            {item.lineTotalKopecks !== null ? (
                              <div className="inline-flex flex-col items-end">
                                <span className="font-semibold text-slate-900">
                                  {formatMoneyKopecks(item.lineTotalKopecks)}
                                </span>
                                <div
                                  className="mt-1.5 h-1 w-16 overflow-hidden rounded-full bg-slate-100"
                                  title={`Доля в итоге: ${exactSharePct.toFixed(1)}%`}
                                >
                                  <motion.div
                                    initial={false}
                                    animate={{ width: `${barPct}%` }}
                                    transition={{ duration: 0.35 }}
                                    className={`h-full rounded-full ${catMeta.barClass}`}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs font-medium text-amber-800/90">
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

                        <AnimatePresence>
                          {isExpanded ? (
                            <tr className="bg-slate-50/70">
                              <td colSpan={6} className="p-0">
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/70 px-6 py-3.5 text-xs">
                                    {isPending ? (
                                      <>
                                        <div className="space-y-0.5 text-slate-700">
                                          <p className="font-semibold text-amber-900">
                                            Менеджер подбирает поставщика для «{item.clientName}» ({item.quantity} {item.unit})
                                          </p>
                                          <p className="text-slate-600">
                                            После подтверждения цены позиция автоматически попадёт в расчёт и итоговый счёт.
                                          </p>
                                        </div>
                                        {order.processingStatus === 'matching' ? (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onSimulateItem10Match();
                                            }}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-950 transition hover:bg-amber-200"
                                          >
                                            <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                                            <span>Симулировать подбор позиции №10</span>
                                          </button>
                                        ) : null}
                                      </>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-2 text-slate-700">
                                          <ArrowLeftRight className="h-3.5 w-3.5 text-blue-600" />
                                          <span>
                                            <strong>Расчёт:</strong> {item.quantity} {item.unit} ×{' '}
                                            {formatMoneyKopecks(item.unitPriceKopecks!, {
                                              showKopecks: true,
                                            })}{' '}
                                            ={' '}
                                            <strong>
                                              {formatMoneyKopecks(item.lineTotalKopecks!, {
                                                showKopecks: true,
                                              })}
                                            </strong>
                                          </span>
                                        </div>
                                        <span className="rounded-md border border-slate-200/80 bg-white px-2.5 py-1 font-medium text-slate-600 tabular-nums">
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
                    <td className="font-display py-4 px-3 text-right text-base font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                      {order.matchedCount === 0
                        ? '—'
                        : formatMoneyKopecks(order.evaluatedTotalKopecks)}
                    </td>
                    <td className="py-4 pr-6 pl-4" />
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : null}

          {/* Visual Cards View (always on mobile, optional toggle on desktop) */}
          <div
            className={
              viewMode === 'cards'
                ? 'grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2'
                : 'divide-y divide-slate-100 md:hidden'
            }
          >
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              const isHighlighted = highlightedItemId === item.id;
              const catId = classifyOrderItem(item);
              const catMeta = CATEGORY_META[catId];
              const CatIcon = CATEGORY_ICONS[catId];

              return (
                <article
                  key={item.id}
                  id={`item-card-${item.id}`}
                  className={`${
                    viewMode === 'cards'
                      ? 'rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition hover:border-slate-300'
                      : 'p-4'
                  } ${
                    isPending
                      ? 'bg-amber-50/45 shadow-[inset_3px_0_0_0_#F59E0B]'
                      : ''
                  } ${isHighlighted ? 'animate-highlight-row' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                          isPending
                            ? 'border-amber-200 bg-amber-100 text-amber-800'
                            : catMeta.iconBgClass
                        }`}
                      >
                        <CatIcon className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        Позиция №{item.id}
                      </span>
                    </div>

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
                        <p className="font-semibold">Подбираем у поставщиков</p>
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
                            <span className="font-mono-code rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-600">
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
                      {item.lineTotalKopecks !== null ? (
                        <span className="mt-0.5 block font-bold text-slate-900 tabular-nums">
                          {formatMoneyKopecks(item.lineTotalKopecks)}
                        </span>
                      ) : (
                        <span className="mt-0.5 block text-[11px] font-semibold text-amber-800">
                          После подбора
                        </span>
                      )}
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
