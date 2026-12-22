import type { ItemCategoryId, OrderItem } from '../types/order';

export interface CategoryMeta {
  id: ItemCategoryId;
  label: string;
  shortLabel: string;
  barClass: string;
  dotClass: string;
  badgeClass: string;
  iconBgClass: string;
}

export const CATEGORY_META: Record<ItemCategoryId, CategoryMeta> = {
  pipes: {
    id: 'pipes',
    label: 'Трубы НПВХ',
    shortLabel: 'Трубы',
    barClass: 'bg-blue-600',
    dotClass: 'bg-blue-600',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-800',
    iconBgClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
  },
  fittings: {
    id: 'fittings',
    label: 'Фитинги',
    shortLabel: 'Фитинги',
    barClass: 'bg-cyan-500',
    dotClass: 'bg-cyan-500',
    badgeClass: 'border-cyan-200 bg-cyan-50 text-cyan-800',
    iconBgClass: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
  },
  valves: {
    id: 'valves',
    label: 'Арматура и клапаны',
    shortLabel: 'Арматура',
    barClass: 'bg-violet-600',
    dotClass: 'bg-violet-600',
    badgeClass: 'border-violet-200 bg-violet-50 text-violet-800',
    iconBgClass: 'bg-violet-50 text-violet-700 border-violet-200/80',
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
