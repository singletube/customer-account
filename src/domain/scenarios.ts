import rawOrderJson from '../data/order.json';
import type {
  OrderItem,
  OrderProcessingStatus,
  OrderScenarioView,
  PaymentStatus,
  RawOrderData,
  ShippingEtaGroup,
  TimelineEvent,
} from '../types/order';
import { formatMoneyKopecks, pluralizeRu } from '../utils/format';
import { PROCESSING_STEP_MAP } from './statuses';

const rawOrder = rawOrderJson as RawOrderData;

export interface DemoScenarioOption {
  id: OrderProcessingStatus;
  label: string;
  badge?: string;
}

export const DEMO_SCENARIO_OPTIONS: DemoScenarioOption[] = [
  { id: 'received', label: 'Заявка принята' },
  { id: 'matching', label: 'Идёт подбор', badge: '9/10' },
  { id: 'proposal_ready', label: 'Предложение готово' },
  { id: 'fulfilling', label: 'В отгрузке' },
  { id: 'completed', label: 'Выполнен' },
];

const RESOLVED_ITEM_10: OrderItem = {
  id: 10,
  clientName: 'Тройник DN160/110 45°',
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  quantity: 4,
  unit: 'шт.',
  unitPriceKopecks: 148000,
  lineTotalKopecks: 592000,
  shippingEta: '5-7 рабочих дней после оплаты',
  status: 'matched',
};

function buildItemsForScenario(scenarioId: OrderProcessingStatus): OrderItem[] {
  if (scenarioId === 'received') {
    return rawOrder.items.map((item) => ({
      ...item,
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending',
    }));
  }

  if (scenarioId === 'matching') {
    return rawOrder.items.map((item) => ({ ...item }));
  }

  return rawOrder.items.map((item) =>
    item.id === 10 ? { ...RESOLVED_ITEM_10 } : { ...item }
  );
}

function getDefaultPaymentStatus(scenarioId: OrderProcessingStatus): PaymentStatus {
  switch (scenarioId) {
    case 'received':
      return 'not_invoiced';
    case 'matching':
      return rawOrder.paymentStatus;
    case 'proposal_ready':
      return 'unpaid';
    case 'fulfilling':
    case 'completed':
      return 'paid';
  }
}

function computeShippingGroups(items: OrderItem[]): ShippingEtaGroup[] {
  const counts = new Map<
    string,
    { count: number; units: number; isPending: boolean }
  >();
  const totalCount = items.length || 1;

  for (const item of items) {
    if (item.status === 'pending' || !item.shippingEta) {
      const key = 'Уточнится после подбора';
      const current = counts.get(key) ?? { count: 0, units: 0, isPending: true };
      current.count += 1;
      current.units += item.quantity;
      counts.set(key, current);
    } else {
      const key = item.shippingEta;
      const current = counts.get(key) ?? { count: 0, units: 0, isPending: false };
      current.count += 1;
      current.units += item.quantity;
      counts.set(key, current);
    }
  }

  return Array.from(counts.entries())
    .map(([label, meta]) => ({
      label,
      itemCount: meta.count,
      unitsCount: meta.units,
      sharePercent: Math.round((meta.count / totalCount) * 100),
      isPending: meta.isPending,
    }))
    .sort((a, b) => Number(a.isPending) - Number(b.isPending));
}

function computeEarliestShippingEta(
  scenarioId: OrderProcessingStatus,
  matchedItems: OrderItem[]
): string {
  if (scenarioId === 'completed') return 'Отгружено';
  if (matchedItems.length === 0) return 'Уточняется';
  const hasFastBatch = matchedItems.some((item) =>
    item.shippingEta?.startsWith('2-3')
  );
  if (hasFastBatch) return '2–3 раб. дня';
  return matchedItems[0]?.shippingEta ?? 'Уточняется';
}

function getStageHeadline(
  scenarioId: OrderProcessingStatus,
  matchedCount: number,
  totalCount: number
): string {
  switch (scenarioId) {
    case 'received':
      return 'Заявка получена — менеджер начинает подбор товаров';
    case 'matching':
      return `${matchedCount} из ${totalCount} позиций готовы — уточняем последнюю у поставщика`;
    case 'proposal_ready':
      return `Все ${totalCount} позиций подобраны — можно проверять и оплачивать счёт`;
    case 'fulfilling':
      return 'Оплата подтверждена — комплектуем и отгружаем заказ';
    case 'completed':
      return 'Заказ полностью отгружен, закрывающие документы переданы';
  }
}

function buildTimeline(
  scenarioId: OrderProcessingStatus,
  matchedCount: number,
  totalCount: number,
  evaluatedTotalKopecks: number
): TimelineEvent[] {
  const totalFormatted = formatMoneyKopecks(evaluatedTotalKopecks);

  const events: TimelineEvent[] = [
    {
      id: 'created',
      timestamp: 'Сегодня, 09:15',
      title: 'Заявка № 853933 получена от ООО Учебный покупатель',
      description: `Зафиксировано ${pluralizeRu(totalCount, 'позиция', 'позиции', 'позиций')} к подбору у поставщиков.`,
      tone: scenarioId === 'received' ? 'current' : 'done',
    },
  ];

  if (scenarioId === 'received') {
    return events;
  }

  events.push({
    id: 'partial-match',
    timestamp: 'Сегодня, 11:40',
    title:
      scenarioId === 'matching'
        ? `Подобрано ${matchedCount} из ${totalCount} позиций`
        : `Подобрано 9 из ${totalCount} позиций`,
    description:
      scenarioId === 'matching'
        ? `Предварительный расчёт составил ${totalFormatted}. Позиция №10 («Тройник DN160/110 45°») уточняется у поставщика.`
        : 'Сформирован предварительный расчёт и учебный счёт DEMO-853933.',
    tone: scenarioId === 'matching' ? 'current' : 'done',
  });

  if (scenarioId === 'matching') {
    return events;
  }

  events.push({
    id: 'all-matched',
    timestamp: 'Сегодня, 14:20',
    title: `Подобраны все ${totalCount} из ${totalCount} позиций`,
    description: `Позиция №10 добавлена в предложение. Итоговая сумма заявки — ${totalFormatted}.`,
    tone: scenarioId === 'proposal_ready' ? 'current' : 'done',
  });

  if (scenarioId === 'proposal_ready') {
    return events;
  }

  events.push({
    id: 'paid-fulfilling',
    timestamp: 'Сегодня, 16:05',
    title: 'Оплата подтверждена, запущена комплектация',
    description:
      'Первая партия (7 позиций со сроком 2–3 рабочих дня) передана в отгрузку.',
    tone: scenarioId === 'fulfilling' ? 'current' : 'done',
  });

  if (scenarioId === 'fulfilling') {
    return events;
  }

  events.push({
    id: 'completed',
    timestamp: 'Через 6 раб. дней',
    title: 'Все позиции отгружены, документы переданы',
    description: 'Заявка полностью выполнена и закрыта.',
    tone: 'done',
  });

  return events;
}

export function buildOrderView(
  scenarioId: OrderProcessingStatus,
  paymentOverride?: PaymentStatus | null
): OrderScenarioView {
  const items = buildItemsForScenario(scenarioId);
  const matchedItems = items.filter((item) => item.status === 'matched');
  const pendingItems = items.filter((item) => item.status === 'pending');

  const evaluatedTotalKopecks = matchedItems.reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0
  );

  const matchedCount = matchedItems.length;
  const pendingCount = pendingItems.length;
  const totalCount = items.length;
  const totalUnitsCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const matchedUnitsCount = matchedItems.reduce((sum, item) => sum + item.quantity, 0);
  const pendingUnitsCount = pendingItems.reduce((sum, item) => sum + item.quantity, 0);
  const isPreliminaryTotal = pendingCount > 0;
  const paymentStatus = paymentOverride ?? getDefaultPaymentStatus(scenarioId);
  const stepMeta = PROCESSING_STEP_MAP[scenarioId];

  const invoiceAvailable = scenarioId !== 'received';
  const invoiceTypeLabel =
    scenarioId === 'matching' ? 'Предварительный счёт' : 'Итоговый счёт';

  let invoiceScopeNote = '';
  if (scenarioId === 'received') {
    invoiceScopeNote =
      'Счёт будет сформирован после подбора первых товарных позиций.';
  } else if (scenarioId === 'matching') {
    invoiceScopeNote = `В текущий счёт включены только ${matchedCount} подобранных позиций. Позиция №10 будет добавлена после подбора.`;
  } else if (scenarioId === 'proposal_ready') {
    invoiceScopeNote =
      'В демо-режиме скачивается приложенный учебный PDF (9 позиций из order.json); в рабочей системе PDF переформируется на все 10 позиций.';
  } else {
    invoiceScopeNote = 'Учебный PDF-документ по заявке № 853933.';
  }

  let whatHappensNow = stepMeta.description;
  if (scenarioId === 'matching') {
    whatHappensNow = `Подобрано ${matchedCount} из ${totalCount} позиций на предварительную сумму ${formatMoneyKopecks(
      evaluatedTotalKopecks
    )}. По позиции №10 («${pendingItems[0]?.clientName ?? 'Тройник'}», ${
      pendingItems[0]?.quantity ?? 4
    } ${pendingItems[0]?.unit ?? 'шт.'}) менеджер уточняет наличие и цену у поставщика.`;
  } else if (scenarioId === 'proposal_ready') {
    whatHappensNow = `Подобраны все ${totalCount} позиций на итоговую сумму ${formatMoneyKopecks(
      evaluatedTotalKopecks
    )}. Проверьте предложенные товары и сроки отгрузки, затем оплатите счёт.`;
  }

  const buyerActionRequired =
    scenarioId === 'proposal_ready' && paymentStatus !== 'paid';

  const buyerActionLabel = buyerActionRequired
    ? 'Требуется ваше действие: проверьте предложение и оплатите счёт'
    : paymentStatus === 'paid' && scenarioId === 'proposal_ready'
      ? 'Оплата отмечена, готовим отгрузку'
      : stepMeta.buyerActionSummary;

  const pdfUrl = `${import.meta.env.BASE_URL}invoice-demo.pdf`;

  return {
    scenarioId,
    number: rawOrder.number,
    payer: rawOrder.payer,
    invoice: {
      ...rawOrder.invoice,
      url: pdfUrl,
    },
    processingStatus: scenarioId,
    paymentStatus,
    items,
    matchedCount,
    pendingCount,
    totalCount,
    totalUnitsCount,
    matchedUnitsCount,
    pendingUnitsCount,
    earliestShippingEta: computeEarliestShippingEta(scenarioId, matchedItems),
    evaluatedTotalKopecks,
    isPreliminaryTotal,
    invoiceAvailable,
    invoiceTypeLabel,
    invoiceScopeNote,
    stageHeadline: getStageHeadline(scenarioId, matchedCount, totalCount),
    whatHappensNow,
    nextStepNote: stepMeta.nextStageSummary,
    buyerActionRequired,
    buyerActionLabel,
    timeline: buildTimeline(
      scenarioId,
      matchedCount,
      totalCount,
      evaluatedTotalKopecks
    ),
    shippingGroups: computeShippingGroups(items),
  };
}
