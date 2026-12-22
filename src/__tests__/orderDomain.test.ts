import { describe, expect, it } from 'vitest';
import { buildOrderView, DEMO_SCENARIO_OPTIONS } from '../domain/scenarios';
import { PROCESSING_STEPS, STATUS_TRANSITIONS } from '../domain/statuses';
import { formatMoneyKopecks, pluralizeRu } from '../utils/format';

describe('Order domain model & scenarios', () => {
  it('computes exact training dataset totals for default matching scenario', () => {
    const view = buildOrderView('matching');

    expect(view.number).toBe('853933');
    expect(view.matchedCount).toBe(9);
    expect(view.pendingCount).toBe(1);
    expect(view.totalCount).toBe(10);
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
});

describe('Formatting helpers', () => {
  it('formats kopecks cleanly into Russian rubles', () => {
    expect(formatMoneyKopecks(13178600)).toBe('131\u00A0786\u00A0₽');
    expect(formatMoneyKopecks(13178600, { showKopecks: true })).toBe(
      '131\u00A0786,00\u00A0₽'
    );
    expect(formatMoneyKopecks(12550)).toBe('125,50\u00A0₽');
  });

  it('pluralizes Russian nouns accurately', () => {
    expect(pluralizeRu(1, 'позиция', 'позиции', 'позиций')).toBe('1 позиция');
    expect(pluralizeRu(2, 'позиция', 'позиции', 'позиций')).toBe('2 позиции');
    expect(pluralizeRu(9, 'позиция', 'позиции', 'позиций')).toBe('9 позиций');
    expect(pluralizeRu(11, 'позиция', 'позиции', 'позиций')).toBe('11 позиций');
  });
});
