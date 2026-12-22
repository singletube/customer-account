import type { PayerInfo } from '../types/order';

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
