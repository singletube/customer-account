import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DemoToolbar } from './components/DemoToolbar';
import { Header } from './components/Header';
import { InvoicePreviewModal } from './components/InvoicePreviewModal';
import { ItemsSection, type ItemFilter } from './components/ItemsSection';
import { OrderDetailsGrid } from './components/OrderDetailsGrid';
import { OrderHeroCard } from './components/OrderHeroCard';
import { StatusGuideModal } from './components/StatusGuideModal';
import { SupportQuestionModal } from './components/SupportQuestionModal';
import { ToastStack, type ToastMessage } from './components/ToastStack';
import { buildOrderView } from './domain/scenarios';
import type {
  ItemCategoryId,
  OrderProcessingStatus,
  PaymentStatus,
  TimelineEvent,
} from './types/order';

const VALID_SCENARIOS: OrderProcessingStatus[] = [
  'received',
  'matching',
  'proposal_ready',
  'fulfilling',
  'completed',
];

function getInitialScenarioFromUrl(): OrderProcessingStatus {
  const params = new URLSearchParams(window.location.search);
  const state = params.get('state');
  if (state && VALID_SCENARIOS.includes(state as OrderProcessingStatus)) {
    return state as OrderProcessingStatus;
  }
  return 'matching';
}

export function App() {
  const [scenarioId, setScenarioId] = useState<OrderProcessingStatus>(
    getInitialScenarioFromUrl
  );
  const [paymentOverride, setPaymentOverride] = useState<PaymentStatus | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [invoicePreviewOpen, setInvoicePreviewOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [itemFilter, setItemFilter] = useState<ItemFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<ItemCategoryId | null>(null);
  const [highlightedItemId, setHighlightedItemId] = useState<number | null>(null);
  const [userQuestions, setUserQuestions] = useState<TimelineEvent[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    if (scenarioId === 'matching') {
      url.searchParams.delete('state');
    } else {
      url.searchParams.set('state', scenarioId);
    }
    window.history.replaceState({}, '', url.toString());
  }, [scenarioId]);

  const orderView = useMemo(
    () => buildOrderView(scenarioId, paymentOverride),
    [scenarioId, paymentOverride]
  );

  const combinedTimeline = useMemo(
    () => [...orderView.timeline, ...userQuestions],
    [orderView.timeline, userQuestions]
  );

  function handleSelectScenario(next: OrderProcessingStatus) {
    setScenarioId(next);
    if (next === 'received' && itemFilter === 'matched') {
      setItemFilter('all');
    } else if (
      (next === 'proposal_ready' || next === 'fulfilling' || next === 'completed') &&
      itemFilter === 'pending'
    ) {
      setItemFilter('all');
    }
  }

  function handleReset() {
    setScenarioId('matching');
    setPaymentOverride(null);
    setItemFilter('all');
    setSelectedCategory(null);
    addToast('Восстановлено исходное состояние заявки (9 из 10)', 'info');
  }

  function handleSimulateItem10Match() {
    setScenarioId('proposal_ready');
    setItemFilter('all');
    setSelectedCategory(null);
    addToast('Позиция №10 подобрана · итоговая сумма 137 706 ₽', 'celebrate');
  }

  function handleSubmitQuestion(questionText: string) {
    const event: TimelineEvent = {
      id: `question-${Date.now()}`,
      timestamp: 'Только что',
      title: 'Ваш вопрос передан менеджеру Анне Смирновой',
      description: `«${questionText}»`,
      tone: 'current',
    };
    setUserQuestions((prev) => [...prev, event]);
    addToast('Вопрос отправлен менеджеру и добавлен в историю заявки');
  }

  function handleFocusPendingItem() {
    const firstPending = orderView.items.find((i) => i.status === 'pending');
    if (!firstPending) return;

    if (itemFilter === 'matched') {
      setItemFilter('all');
    }
    setSelectedCategory(null);

    window.setTimeout(() => {
      const target =
        document.getElementById(`item-row-${firstPending.id}`) ??
        document.getElementById(`item-card-${firstPending.id}`) ??
        document.getElementById('items-section');
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedItemId(firstPending.id);
      window.setTimeout(() => setHighlightedItemId(null), 1800);
    }, 60);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-portal-canvas min-h-screen text-[#09090B]">
        <Header
          orderNumber={orderView.number}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenSupport={() => setSupportModalOpen(true)}
        />

        <main className="mx-auto max-w-[1160px] space-y-6 px-4 py-8 pb-28 sm:px-6 lg:px-8">
          <OrderHeroCard
            order={orderView}
            onSelectStep={handleSelectScenario}
            onSimulateItem10Match={handleSimulateItem10Match}
            onFocusPendingItem={handleFocusPendingItem}
            onOpenInvoicePreview={() => setInvoicePreviewOpen(true)}
            onDownloadPdf={() =>
              addToast(`Скачивается счёт ${orderView.invoice.number}`, 'info')
            }
          />

          <ItemsSection
            order={orderView}
            filter={itemFilter}
            onFilterChange={setItemFilter}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            highlightedItemId={highlightedItemId}
            onFocusPendingItem={handleFocusPendingItem}
            onSimulateItem10Match={handleSimulateItem10Match}
            onCopiedSku={(sku) => addToast(`Артикул ${sku} скопирован`)}
            onExportedCsv={() => addToast('Таблица позиций выгружена в CSV')}
          />

          <OrderDetailsGrid
            order={orderView}
            timelineEvents={combinedTimeline}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onOpenInvoicePreview={() => setInvoicePreviewOpen(true)}
            onOpenSupportModal={() => setSupportModalOpen(true)}
            onCopiedPayer={() =>
              addToast(`Реквизиты ${orderView.payer.name} скопированы`)
            }
            onDownloadPdf={() =>
              addToast(`Скачивается счёт ${orderView.invoice.number}`, 'info')
            }
          />

          <footer className="flex flex-col justify-between gap-2 border-t border-zinc-200/80 pt-6 text-xs text-zinc-500 sm:flex-row">
            <span>Прототип кабинета покупателя · Заявка № {orderView.number}</span>
            <span>Все реквизиты и документы учебные; счёт не предназначен для оплаты.</span>
          </footer>
        </main>

        <DemoToolbar
          scenarioId={scenarioId}
          paymentOverride={paymentOverride}
          onSelectScenario={handleSelectScenario}
          onSelectPaymentOverride={setPaymentOverride}
          onReset={handleReset}
        />

        <StatusGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
        <InvoicePreviewModal
          open={invoicePreviewOpen}
          order={orderView}
          onClose={() => setInvoicePreviewOpen(false)}
          onDownloadPdf={() =>
            addToast(`Скачивается счёт ${orderView.invoice.number}`, 'info')
          }
        />
        <SupportQuestionModal
          open={supportModalOpen}
          orderNumber={orderView.number}
          onClose={() => setSupportModalOpen(false)}
          onSubmitQuestion={handleSubmitQuestion}
        />
        <ToastStack toasts={toasts} />
      </div>
    </MotionConfig>
  );
}

export default App;
