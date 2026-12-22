import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Info,
  MessageSquare,
  Receipt,
} from 'lucide-react';
import { useState } from 'react';
import type { OrderScenarioView } from '../types/order';
import {
  formatMoneyKopecks,
  formatPayerCopyText,
  pluralizeRu,
} from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';

interface OrderSummarySidebarProps {
  order: OrderScenarioView;
  onFocusPendingItem: () => void;
  onOpenInvoicePreview: () => void;
  onOpenSupportModal: () => void;
  onCopiedPayer?: () => void;
  onDownloadPdf?: () => void;
}

export function OrderSummarySidebar({
  order,
  onFocusPendingItem,
  onOpenInvoicePreview,
  onOpenSupportModal,
  onCopiedPayer,
  onDownloadPdf,
}: OrderSummarySidebarProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyPayer() {
    try {
      await navigator.clipboard.writeText(
        formatPayerCopyText(order.number, order.payer)
      );
      setCopied(true);
      onCopiedPayer?.();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      {/* Card 1: Signature Split-Tone Executive Financial Vault */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_16px_36px_-14px_rgba(15,23,42,0.16)]">
        {/* Dark Obsidian-Sapphire Vault Header */}
        <div className="vault-obsidian relative overflow-hidden p-5 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-blue-500/20 blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
              {order.matchedCount === 0
                ? 'Расчёт формируется'
                : order.isPreliminaryTotal
                  ? 'Предварительный итог'
                  : 'Итого по заявке'}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs ${
                order.matchedCount === 0
                  ? 'border border-slate-600/80 bg-slate-800/70 text-slate-300'
                  : order.isPreliminaryTotal
                    ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                    : 'border border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
              }`}
            >
              {order.matchedCount === 0
                ? 'Оценка позиций'
                : order.isPreliminaryTotal
                  ? 'Может измениться'
                  : 'Окончательная сумма'}
            </span>
          </div>

          <div className="relative z-10 mt-3">
            {order.matchedCount === 0 ? (
              <p className="font-display text-2xl font-bold tracking-tight text-slate-300">
                Ожидает подбора
              </p>
            ) : (
              <p className="font-display text-4xl font-extrabold tracking-tight text-white">
                <AnimatedNumber
                  kopecks={order.evaluatedTotalKopecks}
                  fractionClassName="text-xl font-semibold text-slate-400"
                />
              </p>
            )}
            <p className="mt-1.5 text-xs text-slate-300/85">
              Оценено {order.matchedCount} из {order.totalCount} позиций · без отдельного НДС
            </p>
          </div>

          {/* 10-segment luminous progress bar */}
          <div className="relative z-10 mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-300">Готовность подбора</span>
              <span className="font-semibold text-white tabular-nums">
                {order.matchedCount} / {order.totalCount}
              </span>
            </div>
            <div
              className="grid grid-cols-10 gap-1"
              aria-label={`Подобрано ${order.matchedCount} из ${order.totalCount} позиций`}
            >
              {order.items.map((item) => {
                const isMatched = item.status === 'matched';
                const isActivePending = !isMatched && order.matchedCount > 0;
                return (
                  <motion.span
                    key={item.id}
                    layout
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    title={`Позиция №${item.id}: ${
                      isMatched ? 'подобрано' : 'ожидает подбора'
                    }`}
                    className={`h-2 rounded-full ${
                      isMatched
                        ? order.pendingCount === 0
                          ? 'bg-emerald-400'
                          : 'bg-sky-400'
                        : isActivePending
                          ? 'amber-breathe bg-amber-400'
                          : 'bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Primary Invoice Download CTA */}
          <div className="relative z-10 mt-5">
            {order.invoiceAvailable ? (
              <a
                href={order.invoice.url}
                download={`invoice-${order.invoice.number}.pdf`}
                onClick={onDownloadPdf}
                className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.75)] transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Download className="h-4 w-4" />
                <span>
                  {order.isPreliminaryTotal
                    ? 'Скачать предварительный счёт PDF'
                    : 'Скачать счёт PDF'}
                </span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-400"
              >
                <Download className="h-4 w-4" />
                <span>Счёт пока не сформирован</span>
              </button>
            )}
          </div>
        </div>

        {/* Lower Crisp White Body */}
        <div className="space-y-4 bg-white p-5">
          {order.pendingCount > 0 && order.matchedCount > 0 ? (
            <div className="rounded-xl border border-amber-200/90 bg-amber-50/75 p-3.5 text-xs leading-relaxed text-amber-950">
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
                    и текущий счёт.
                  </p>
                  <button
                    type="button"
                    onClick={onFocusPendingItem}
                    className="mt-2 inline-flex items-center gap-1 font-semibold text-amber-900 underline decoration-amber-400 underline-offset-2 transition hover:text-amber-950"
                  >
                    <span>Показать позицию №10</span>
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div>
            <div className="mb-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <Receipt className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  Счёт № <span className="font-mono-code">{order.invoice.number}</span>
                </span>
              </div>
              <span className="text-slate-500">{order.invoiceTypeLabel}</span>
            </div>

            {order.invoiceAvailable ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenInvoicePreview}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <Eye className="h-3.5 w-3.5 text-slate-500" />
                  <span>Предпросмотр</span>
                </button>
                <a
                  href={order.invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                  <span>В новой вкладке</span>
                </a>
              </div>
            ) : null}

            <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
              {order.invoiceScopeNote}
            </p>
          </div>
        </div>
      </section>

      {/* Card 2: Payer Requisites */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-slate-500" />
            <h2 className="font-display text-sm font-bold text-slate-900">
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
              <dd className="font-mono-code mt-0.5 text-slate-800 tabular-nums">
                {order.payer.inn}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">КПП</dt>
              <dd className="font-mono-code mt-0.5 text-slate-800 tabular-nums">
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

      {/* Card 3: Order Manager & Support */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 font-display text-sm font-bold text-white">
            АС
            <span
              title="На связи"
              className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-slate-900">
              Анна Смирнова
            </p>
            <p className="text-xs text-slate-500">Менеджер по комплектации</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSupportModal}
          className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800"
        >
          <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
          <span>Задать вопрос по заявке</span>
        </button>
      </section>
    </aside>
  );
}
