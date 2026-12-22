import { useEffect, useMemo, useState } from 'react';
import { DemoToolbar } from './components/DemoToolbar';
import { Header } from './components/Header';
import { ItemsSection } from './components/ItemsSection';
import { OrderHeroCard } from './components/OrderHeroCard';
import { OrderSummarySidebar } from './components/OrderSummarySidebar';
import { OrderTimeline } from './components/OrderTimeline';
import { StatusGuideModal } from './components/StatusGuideModal';
import { buildOrderView } from './domain/scenarios';
import type { OrderProcessingStatus, PaymentStatus } from './types/order';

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

  function handleReset() {
    setScenarioId('matching');
    setPaymentOverride(null);
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0F172A]">
      <Header orderNumber={orderView.number} onOpenGuide={() => setGuideOpen(true)} />

      <DemoToolbar
        scenarioId={scenarioId}
        paymentOverride={paymentOverride}
        onSelectScenario={setScenarioId}
        onSelectPaymentOverride={setPaymentOverride}
        onReset={handleReset}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            <OrderHeroCard order={orderView} />
            <div className="lg:hidden">
              <OrderSummarySidebar order={orderView} />
            </div>
            <ItemsSection order={orderView} />
            <OrderTimeline events={orderView.timeline} />
          </div>

          <div className="hidden lg:col-span-4 lg:block">
            <OrderSummarySidebar order={orderView} />
          </div>
        </div>
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>Прототип кабинета покупателя · Заявка № {orderView.number}</span>
          <span>Все реквизиты и документы учебные; счёт не предназначен для оплаты.</span>
        </div>
      </footer>

      <StatusGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

export default App;
