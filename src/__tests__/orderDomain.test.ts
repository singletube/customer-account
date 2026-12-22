import { describe, expect, it } from 'vitest';
import { classifyOrderItem, computeCategoryBreakdown } from '../domain/categories';
import { buildOrderView, DEMO_SCENARIO_OPTIONS } from '../domain/scenarios';
import { PROCESSING_STEPS, STATUS_TRANSITIONS } from '../domain/statuses';
import {
  buildItemsCsv,
  formatMoneyKopecks,
  pluralizeRu,
  splitMoneyKopecks,
} from '../utils/format';

describe('Order domain model & scenarios', () => {
  it('computes exact training dataset totals and unit counts for default matching scenario', () => {
    const view = buildOrderView('matching');

    expect(view.number).toBe('853933');
    expect(view.matchedCount).toBe(9);
    expect(view.pendingCount).toBe(1);
    expect(view.totalCount).toBe(10);
    expect(view.totalUnitsCount).toBe(106);
    expect(view.matchedUnitsCount).toBe(102);
    expect(view.pendingUnitsCount).toBe(4);
    expect(view.earliestShippingEta).toBe('2–3 раб. дня');
    expect(view.evaluatedTotalKopecks).toBe(13178600);
    expect(view.isPreliminaryTotal).toBe(true);
    expect(view.paymentStatus).toBe('unpaid');
    expect(view.invoiceAvailable).toBe(true);

    const item10 = view.items.find((i) => i.id === 10);
    expect(item10).toBeDefined();
    expect(item10?.status).toBe('pending');
    expect(item10?.unitPriceKopecks).toBeNull();
    expect(item10?.lineTotalKopecks).toBeNull();
    expect(item10?.shippingEta).toBeNull();
  });

  it('handles received scenario with zero matched items and no invoice', () => {
    const view = buildOrderView('received');

    expect(view.matchedCount).toBe(0);
    expect(view.pendingCount).toBe(10);
    expect(view.evaluatedTotalKopecks).toBe(0);
    expect(view.earliestShippingEta).toBe('Уточняется');
    expect(view.paymentStatus).toBe('not_invoiced');
    expect(view.invoiceAvailable).toBe(false);
    expect(view.buyerActionRequired).toBe(false);
  });

  it('resolves all 10 items in proposal_ready and requests buyer action', () => {
    const view = buildOrderView('proposal_ready');

    expect(view.matchedCount).toBe(10);
    expect(view.pendingCount).toBe(0);
    expect(view.isPreliminaryTotal).toBe(false);
    expect(view.evaluatedTotalKopecks).toBe(13178600 + 592000);
    expect(view.buyerActionRequired).toBe(true);
    expect(view.paymentStatus).toBe('unpaid');
  });

  it('keeps processing status decoupled from payment override', () => {
    const view = buildOrderView('matching', 'paid');

    expect(view.processingStatus).toBe('matching');
    expect(view.paymentStatus).toBe('paid');
    expect(view.pendingCount).toBe(1);
  });

  it('covers all 5 processing steps in demo options and transition rules', () => {
    expect(PROCESSING_STEPS).toHaveLength(5);
    expect(DEMO_SCENARIO_OPTIONS).toHaveLength(5);
    expect(STATUS_TRANSITIONS).toHaveLength(4);
  });

  it('computes accurate category breakdown summing to evaluatedTotalKopecks', () => {
    const view = buildOrderView('matching');
    const breakdown = computeCategoryBreakdown(view.items, view.evaluatedTotalKopecks);

    expect(breakdown).toHaveLength(3);
    const sum = breakdown.reduce((acc, b) => acc + b.totalKopecks, 0);
    expect(sum).toBe(13178600);
    expect(classifyOrderItem(view.items[0])).toBe('pipes');
    expect(classifyOrderItem(view.items[8])).toBe('valves');
    expect(classifyOrderItem(view.items[9])).toBe('fittings');
  });
});

describe('Formatting & CSV helpers', () => {
  it('formats kopecks cleanly into Russian rubles and splits whole/fraction', () => {
    expect(formatMoneyKopecks(13178600)).toBe('131\u00A0786\u00A0₽');
    expect(formatMoneyKopecks(13178600, { showKopecks: true })).toBe(
      '131\u00A0786,00\u00A0₽'
    );
    expect(formatMoneyKopecks(12550)).toBe('125,50\u00A0₽');

    expect(splitMoneyKopecks(13178600)).toEqual({
      whole: '131\u00A0786',
      fraction: ',00',
    });
  });

  it('pluralizes Russian nouns accurately', () => {
    expect(pluralizeRu(1, 'позиция', 'позиции', 'позиций')).toBe('1 позиция');
    expect(pluralizeRu(2, 'позиция', 'позиции', 'позиций')).toBe('2 позиции');
    expect(pluralizeRu(9, 'позиция', 'позиции', 'позиций')).toBe('9 позиций');
    expect(pluralizeRu(11, 'позиция', 'позиции', 'позиций')).toBe('11 позиций');
  });

  it('generates UTF-8 BOM semicolon CSV with all 10 items', () => {
    const view = buildOrderView('matching');
    const csv = buildItemsCsv(view.items);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(11);
    expect(lines[10]).toContain('Тройник DN160/110 45°');
    expect(lines[10]).toContain('Уточняется');
  });
});
