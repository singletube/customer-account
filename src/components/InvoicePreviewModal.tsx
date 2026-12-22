import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import type { OrderScenarioView } from '../types/order';
import { formatMoneyKopecks } from '../utils/format';

interface InvoicePreviewModalProps {
  open: boolean;
  order: OrderScenarioView;
  onClose: () => void;
  onDownloadPdf?: () => void;
}

export function InvoicePreviewModal({
  open,
  order,
  onClose,
  onDownloadPdf,
}: InvoicePreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const matchedItems = order.items.filter((i) => i.status === 'matched');
  const pendingItems = order.items.filter((i) => i.status === 'pending');

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-preview-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2
                    id="invoice-preview-title"
                    className="font-display text-sm font-bold text-slate-900 sm:text-base"
                  >
                    Счёт № {order.invoice.number} · {order.invoiceTypeLabel}
                  </h2>
                  <p className="text-xs text-slate-500">{order.invoice.note}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={order.invoice.url}
                  download={`invoice-${order.invoice.number}.pdf`}
                  onClick={onDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Скачать PDF</span>
                </a>
                <a
                  href={order.invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Открыть PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть предпросмотр"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Clean A4-inspired document preview */}
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6">
              <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                      УЧЕБНЫЙ СЧЁТ
                    </h3>
                    <p className="font-mono-code mt-0.5 text-xs text-slate-500">
                      {order.invoice.number} / Заявка №{order.number}
                    </p>
                  </div>
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                    ВЫМЫШЛЕННЫЕ ДАННЫЕ · НЕ ДЛЯ ОПЛАТЫ
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-xs text-slate-700 sm:grid-cols-2">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="font-semibold text-slate-900">Поставщик</p>
                    <p className="mt-1">ООО Учебный поставщик (вымышленная организация)</p>
                    <p className="mt-1 text-slate-500">Банковские реквизиты не указаны</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="font-semibold text-slate-900">Плательщик</p>
                    <p className="mt-1">{order.payer.name}</p>
                    <p className="font-mono-code mt-0.5 text-slate-600">
                      ИНН {order.payer.inn} / КПП {order.payer.kpp}
                    </p>
                    <p className="mt-0.5 text-slate-500">
                      {order.payer.address} · {order.payer.email}
                    </p>
                  </div>
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                        <th className="py-2 px-2">№</th>
                        <th className="py-2 px-2">Товар поставщика</th>
                        <th className="py-2 px-2 text-right">Кол-во</th>
                        <th className="py-2 px-2 text-right">Цена</th>
                        <th className="py-2 px-2 text-right">Сумма</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {matchedItems.map((item, idx) => (
                        <tr key={item.id}>
                          <td className="py-2 px-2 text-slate-500 tabular-nums">{idx + 1}</td>
                          <td className="py-2 px-2 text-slate-800">{item.supplierName}</td>
                          <td className="py-2 px-2 text-right whitespace-nowrap tabular-nums">
                            {item.quantity} {item.unit}
                          </td>
                          <td className="py-2 px-2 text-right whitespace-nowrap tabular-nums">
                            {formatMoneyKopecks(item.unitPriceKopecks!, { showKopecks: true })}
                          </td>
                          <td className="py-2 px-2 text-right font-semibold whitespace-nowrap tabular-nums">
                            {formatMoneyKopecks(item.lineTotalKopecks!, { showKopecks: true })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-col items-end border-t border-slate-200 pt-4">
                  <p className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                    Итого к оплате:{' '}
                    {formatMoneyKopecks(order.evaluatedTotalKopecks, { showKopecks: true })}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Учебная сумма; отдельное начисление НДС не предусмотрено.
                  </p>
                </div>

                {pendingItems.length > 0 ? (
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                    Позиция {pendingItems[0].id}: {pendingItems[0].clientName},{' '}
                    {pendingItems[0].quantity} {pendingItems[0].unit} — ожидает подбора, в
                    счёт и итог не включена.
                  </div>
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
