export type OrderItemStatus = 'matched' | 'pending';

export type OrderProcessingStatus =
  | 'received'
  | 'matching'
  | 'proposal_ready'
  | 'fulfilling'
  | 'completed';

export type PaymentStatus =
  | 'not_invoiced'
  | 'unpaid'
  | 'partially_paid'
  | 'paid';

export type ItemCategoryId = 'pipes' | 'fittings' | 'valves';

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: OrderItemStatus;
}

export interface RawOrderData {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  tone: 'done' | 'current' | 'info';
}

export interface ShippingEtaGroup {
  label: string;
  itemCount: number;
  unitsCount: number;
  sharePercent: number;
  isPending: boolean;
}

export interface OrderScenarioView {
  scenarioId: OrderProcessingStatus;
  number: string;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  processingStatus: OrderProcessingStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  matchedCount: number;
  pendingCount: number;
  totalCount: number;
  totalUnitsCount: number;
  matchedUnitsCount: number;
  pendingUnitsCount: number;
  earliestShippingEta: string;
  evaluatedTotalKopecks: number;
  isPreliminaryTotal: boolean;
  invoiceAvailable: boolean;
  invoiceTypeLabel: string;
  invoiceScopeNote: string;
  stageHeadline: string;
  whatHappensNow: string;
  nextStepNote: string;
  buyerActionRequired: boolean;
  buyerActionLabel: string;
  timeline: TimelineEvent[];
  shippingGroups: ShippingEtaGroup[];
}
