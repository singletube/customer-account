import {
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  MessageSquare,
  Receipt,
} from 'lucide-react';
import { useState } from 'react';
import { PAYMENT_STATUS_META } from '../domain/statuses';
import type { ItemCategoryId, OrderScenarioView, TimelineEvent } from '../types/order';
import { formatPayerCopyText } from '../utils/format';
import { OrderInsightsStrip } from './OrderInsightsStrip';
import { OrderTimeline } from './OrderTimeline';

interface OrderDetailsGridProps {
  order: OrderScenarioView;
  timelineEvents: TimelineEvent[];
  selectedCategory: ItemCategoryId | null;
  onSelectCategory: (cat: ItemCategoryId | null) => void;
  onOpenInvoicePreview: () => void;
  onOpenSupportModal: () => void;
  onCopiedPayer?: () => void;
  onDownloadPdf?: () => void;
}

export function OrderDetailsGrid({
  order,
  timelineEvents,
  selectedCategory,
  onSelectCategory,
  onOpenInvoicePreview,
  onOpenSupportModal,
  onCopiedPayer,
  onDownloadPdf,
}: OrderDetailsGridProps) {
  const [copied, setCopied] = useState(false);
  const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];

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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left 7 cols: Insights + Timeline */}
      <div className="space-y-6 lg:col-span-7">
        <OrderInsightsStrip
          order={order}
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
        />
        <OrderTimeline events={timelineEvents} />
      </div>

      {/* Right 5 cols: Requisites + Documents + Manager */}
      <div className="space-y-6 lg:col-span-5">
        {/* Payer Requisites */}
        <section className="rounded-2xl border border-zinc-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-zinc-400" />
              <h2 className="font-display text-sm font-bold text-zinc-950">
                Реквизиты плательщика
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopyPayer}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-700">Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-zinc-400" />
                  <span>Копировать</span>
                </>
              )}
            </button>
          </div>

          <dl className="mt-4 divide-y divide-zinc-100 text-xs">
            <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
              <dt className="text-zinc-500">Организация</dt>
              <dd className="text-right font-medium text-zinc-950">{order.payer.name}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-zinc-500">ИНН / КПП</dt>
              <dd className="font-mono-code text-right text-zinc-800 tabular-nums">
                {order.payer.inn} / {order.payer.kpp}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-zinc-500">Адрес</dt>
              <dd className="text-right text-zinc-800">{order.payer.address}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
              <dt className="text-zinc-500">Email</dt>
              <dd className="text-right text-zinc-800">{order.payer.email}</dd>
            </div>
          </dl>

          <p className="mt-3.5 border-t border-zinc-100 pt-3 text-[11px] text-zinc-500">
            {order.payer.note}
          </p>
        </section>

        {/* Documents & Invoice */}
        <section className="rounded-2xl border border-zinc-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-zinc-400" />
              <h2 className="font-display text-sm font-bold text-zinc-950">
                Документы и счёт
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${paymentMeta.toneClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${paymentMeta.dotClass}`} />
              {paymentMeta.label}
            </span>
          </div>

          <div className="mt-3.5 flex items-center justify-between text-xs">
            <span className="font-mono-code font-semibold text-zinc-900">
              Счёт № {order.invoice.number}
            </span>
            <span className="text-zinc-500">{order.invoiceTypeLabel}</span>
          </div>

          {order.invoiceAvailable ? (
            <div className="mt-3.5 space-y-2">
              <a
                href={order.invoice.url}
                download={`invoice-${order.invoice.number}.pdf`}
                onClick={onDownloadPdf}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Скачать счёт PDF</span>
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenInvoicePreview}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                >
                  <Eye className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Предпросмотр</span>
                </button>
                <a
                  href={order.invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Новая вкладка</span>
                </a>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-zinc-500">{order.invoiceScopeNote}</p>
          )}

          {order.invoiceAvailable ? (
            <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
              {order.invoiceScopeNote}
            </p>
          ) : null}
        </section>

        {/* Order Manager */}
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-display text-xs font-bold text-white">
              АС
              <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-950">Анна Смирнова</p>
              <p className="text-xs text-zinc-500">Менеджер по комплектации</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSupportModal}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50"
          >
            <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
            <span>Вопрос</span>
          </button>
        </section>
      </div>
    </div>
  );
}
