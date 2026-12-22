import {
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  Receipt,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import type { OrderScenarioView } from '../types/order';
import {
  formatMoneyKopecks,
  formatPayerCopyText,
  pluralizeRu,
} from '../utils/format';

interface OrderSummarySidebarProps {
  order: OrderScenarioView;
}

export function OrderSummarySidebar({ order }: OrderSummarySidebarProps) {
  const [copied, setCopied] = useState(false);

  const progressPercent = Math.round((order.matchedCount / order.totalCount) * 100);

  async function handleCopyPayer() {
    try {
      await navigator.clipboard.writeText(
        formatPayerCopyText(order.number, order.payer)
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      {/* Card 1: Financial Summary & Invoice PDF */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {order.matchedCount === 0
              ? 'Расчёт формируется'
              : order.isPreliminaryTotal
                ? 'Предварительный итог'
                : 'Итого по заявке'}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              order.isPreliminaryTotal
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {order.matchedCount === 0
              ? 'Оценка позиций'
              : order.isPreliminaryTotal
                ? 'Может измениться'
                : 'Окончательная сумма'}
          </span>
        </div>

        <div className="mt-2">
          {order.matchedCount === 0 ? (
            <p className="text-2xl font-bold tracking-tight text-slate-400">
              Ожидает подбора
            </p>
          ) : (
            <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatMoneyKopecks(order.evaluatedTotalKopecks)}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            Оценено {order.matchedCount} из {order.totalCount} позиций · без отдельного НДС
          </p>
        </div>

        {/* Matched positions progress bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-600">Готовность подбора</span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {order.matchedCount} / {order.totalCount}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                order.pendingCount === 0 ? 'bg-emerald-500' : 'bg-blue-600'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Preliminary total explanation callout */}
        {order.pendingCount > 0 && order.matchedCount > 0 ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold text-amber-900">
                  Итоговая сумма ещё изменится
                </p>
                <p className="mt-1 text-amber-900/90">
                  {pluralizeRu(order.pendingCount, 'позиция', 'позиции', 'позиций')} пока
                  ожидает подбора и не включена в сумму{' '}
                  <strong className="tabular-nums">
                    {formatMoneyKopecks(order.evaluatedTotalKopecks)}
                  </strong>{' '}
                  и текущий счёт. После подбора мы обновим расчёт и сформируем финальный счёт.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Invoice Download Actions */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-medium text-slate-700">
              <Receipt className="h-3.5 w-3.5 text-slate-400" />
              <span>Счёт № {order.invoice.number}</span>
            </div>
            <span className="text-slate-500">{order.invoiceTypeLabel}</span>
          </div>

          {order.invoiceAvailable ? (
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
              <a
                href={order.invoice.url}
                download={`invoice-${order.invoice.number}.pdf`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Download className="h-4 w-4" />
                <span>
                  {order.isPreliminaryTotal
                    ? 'Скачать предварительный счёт PDF'
                    : 'Скачать счёт PDF'}
                </span>
              </a>
              <a
                href={order.invoice.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Открыть PDF в новой вкладке</span>
              </a>
            </div>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-400"
            >
              <Download className="h-4 w-4" />
              <span>Счёт пока не сформирован</span>
            </button>
          )}

          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
            {order.invoiceScopeNote}
          </p>
        </div>
      </section>

      {/* Card 2: Shipping ETAs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">Сроки отгрузки</h2>
        </div>
        <ul className="mt-3 space-y-2.5">
          {order.shippingGroups.map((group) => (
            <li
              key={group.label}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span
                className={
                  group.isPending ? 'font-medium text-amber-800' : 'text-slate-600'
                }
              >
                {group.label}
              </span>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 font-semibold tabular-nums ${
                  group.isPending
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {pluralizeRu(group.itemCount, 'позиция', 'позиции', 'позиций')}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Card 3: Payer Requisites */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900">
              Реквизиты плательщика
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyPayer}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600" />
                <span className="text-emerald-700">Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-slate-400" />
                <span>Копировать</span>
              </>
            )}
          </button>
        </div>

        <dl className="mt-3.5 space-y-2.5 text-xs">
          <div>
            <dt className="text-slate-500">Организация</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{order.payer.name}</dd>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-slate-500">ИНН</dt>
              <dd className="mt-0.5 font-mono text-slate-800 tabular-nums">
                {order.payer.inn}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">КПП</dt>
              <dd className="mt-0.5 font-mono text-slate-800 tabular-nums">
                {order.payer.kpp}
              </dd>
            </div>
          </div>
          <div>
            <dt className="text-slate-500">Адрес</dt>
            <dd className="mt-0.5 text-slate-800">{order.payer.address}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email для документов</dt>
            <dd className="mt-0.5 text-slate-800">{order.payer.email}</dd>
          </div>
        </dl>

        <p className="mt-3.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          {order.payer.note}
        </p>
      </section>
    </aside>
  );
}
