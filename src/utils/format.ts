import type { OrderItem, PayerInfo } from '../types/order';

export function formatMoneyKopecks(
  kopecks: number,
  options?: { showKopecks?: boolean }
): string {
  const hasFraction = kopecks % 100 !== 0;
  const showDecimals = options?.showKopecks ?? hasFraction;
  const rubles = kopecks / 100;

  const formatted = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rubles);

  return `${formatted}\u00A0₽`;
}

export function splitMoneyKopecks(kopecks: number): {
  whole: string;
  fraction: string;
} {
  const wholePart = Math.trunc(kopecks / 100);
  const kopeckPart = Math.abs(kopecks % 100);

  const whole = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(wholePart);

  const fraction = `,${String(kopeckPart).padStart(2, '0')}`;
  return { whole, fraction };
}

export function pluralizeRu(
  n: number,
  one: string,
  few: string,
  many: string
): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  let word = many;
  if (abs < 11 || abs > 19) {
    if (last === 1) word = one;
    else if (last >= 2 && last <= 4) word = few;
  }
  return `${n} ${word}`;
}

export function formatPayerCopyText(orderNumber: string, payer: PayerInfo): string {
  return [
    `Заявка № ${orderNumber}`,
    `Плательщик: ${payer.name}`,
    `ИНН: ${payer.inn}`,
    `КПП: ${payer.kpp}`,
    `Адрес: ${payer.address}`,
    `Email: ${payer.email}`,
  ].join('\n');
}

function escapeCsvCell(value: string | number | null): string {
  if (value === null) return '';
  const str = String(value);
  if (/[;"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildItemsCsv(items: OrderItem[]): string {
  const header = [
    '№',
    'Позиция из заявки',
    'Предложение поставщика',
    'Артикул',
    'Количество',
    'Ед. изм.',
    'Цена, руб.',
    'Сумма, руб.',
    'Срок отгрузки',
    'Статус',
  ].join(';');

  const rows = items.map((item) => {
    const unitRub =
      item.unitPriceKopecks !== null
        ? (item.unitPriceKopecks / 100).toFixed(2).replace('.', ',')
        : 'Уточняется';
    const totalRub =
      item.lineTotalKopecks !== null
        ? (item.lineTotalKopecks / 100).toFixed(2).replace('.', ',')
        : 'После подбора';
    const statusLabel = item.status === 'matched' ? 'Подобрано' : 'Ожидает подбора';

    return [
      item.id,
      item.clientName,
      item.supplierName ?? 'Подбираем у поставщиков',
      item.supplierSku ?? '',
      item.quantity,
      item.unit,
      unitRub,
      totalRub,
      item.shippingEta ?? 'После подбора',
      statusLabel,
    ]
      .map(escapeCsvCell)
      .join(';');
  });

  return `\uFEFF${[header, ...rows].join('\r\n')}`;
}
