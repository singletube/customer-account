import type { ItemCategoryId, OrderItem } from '../types/order';

export interface CategoryMeta {
  id: ItemCategoryId;
  label: string;
  shortLabel: string;
  barClass: string;
  dotClass: string;
  badgeClass: string;
}

export const CATEGORY_META: Record<ItemCategoryId, CategoryMeta> = {
  pipes: {
    id: 'pipes',
    label: 'Трубы НПВХ',
    shortLabel: 'Трубы',
    barClass: 'bg-zinc-900',
    dotClass: 'bg-zinc-900',
    badgeClass: 'border-zinc-300 bg-zinc-100 text-zinc-900',
  },
  fittings: {
    id: 'fittings',
    label: 'Фитинги',
    shortLabel: 'Фитинги',
    barClass: 'bg-blue-600',
    dotClass: 'bg-blue-600',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  valves: {
    id: 'valves',
    label: 'Арматура и клапаны',
    shortLabel: 'Арматура',
    barClass: 'bg-slate-400',
    dotClass: 'bg-slate-400',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

export function classifyOrderItem(item: OrderItem): ItemCategoryId {
  const name = item.clientName.toLowerCase();
  if (name.includes('труба')) return 'pipes';
  if (name.includes('клапан')) return 'valves';
  return 'fittings';
}

export interface CategoryBreakdownItem {
  category: CategoryMeta;
  totalKopecks: number;
  itemCount: number;
  pendingCount: number;
  unitsCount: number;
  sharePercent: number;
}

export function computeCategoryBreakdown(
  items: OrderItem[],
  evaluatedTotalKopecks: number
): CategoryBreakdownItem[] {
  const order: ItemCategoryId[] = ['pipes', 'fittings', 'valves'];

  return order.map((catId) => {
    const groupItems = items.filter((item) => classifyOrderItem(item) === catId);
    const totalKopecks = groupItems.reduce(
      (sum, item) => sum + (item.lineTotalKopecks ?? 0),
      0
    );
    const pendingCount = groupItems.filter((i) => i.status === 'pending').length;
    const unitsCount = groupItems.reduce((sum, item) => sum + item.quantity, 0);
    const sharePercent =
      evaluatedTotalKopecks > 0
        ? Math.round((totalKopecks / evaluatedTotalKopecks) * 100)
        : 0;

    return {
      category: CATEGORY_META[catId],
      totalKopecks,
      itemCount: groupItems.length,
      pendingCount,
      unitsCount,
      sharePercent,
    };
  });
}
