import type { OrderProcessingStatus, PaymentStatus } from '../types/order';

export interface ProcessingStepMeta {
  id: OrderProcessingStatus;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  buyerActionRequired: boolean;
  buyerActionSummary: string;
  nextStageSummary: string;
}

export const PROCESSING_STEPS: ProcessingStepMeta[] = [
  {
    id: 'received',
    order: 1,
    title: 'Заявка принята',
    shortTitle: 'Принята',
    description:
      'Заявка зарегистрирована в системе торговой компании. Менеджер приступает к подбору аналогов и предложений поставщиков.',
    buyerActionRequired: false,
    buyerActionSummary: 'Действий не требуется',
    nextStageSummary: 'Менеджер подберёт товары и выставит предварительный расчёт.',
  },
  {
    id: 'matching',
    order: 2,
    title: 'Идёт подбор товаров',
    shortTitle: 'Подбор',
    description:
      'Часть позиций уже подобрана и оценена, остальные уточняются у поставщиков. Доступен предварительный счёт по оценённым позициям.',
    buyerActionRequired: false,
    buyerActionSummary: 'Ожидаем завершения подбора',
    nextStageSummary:
      'После подбора оставшихся позиций обновим сумму и подготовим итоговый счёт.',
  },
  {
    id: 'proposal_ready',
    order: 3,
    title: 'Предложение готово',
    shortTitle: 'Предложение',
    description:
      'Все позиции заявки подобраны, цены и сроки отгрузки подтверждены. Итоговый счёт сформирован и готов к проверке.',
    buyerActionRequired: true,
    buyerActionSummary: 'Проверьте позиции и оплатите счёт',
    nextStageSummary:
      'После поступления оплаты заказ перейдёт в комплектацию и отгрузку.',
  },
  {
    id: 'fulfilling',
    order: 4,
    title: 'Комплектация и отгрузка',
    shortTitle: 'Отгрузка',
    description:
      'Оплата подтверждена. Товары комплектуются на складе и отгружаются партиями согласно срокам поставщиков.',
    buyerActionRequired: false,
    buyerActionSummary: 'Уведомим о готовности к выдаче',
    nextStageSummary:
      'Когда все позиции будут отгружены и документы переданы, заявка закроется.',
  },
  {
    id: 'completed',
    order: 5,
    title: 'Заказ выполнен',
    shortTitle: 'Выполнен',
    description:
      'Все товары по заявке отгружены, закрывающие документы переданы покупателю.',
    buyerActionRequired: false,
    buyerActionSummary: 'Заявка закрыта',
    nextStageSummary: 'Вы можете скачать копию счёта и историю заказа в любое время.',
  },
];

export const PROCESSING_STEP_MAP: Record<OrderProcessingStatus, ProcessingStepMeta> =
  PROCESSING_STEPS.reduce(
    (acc, step) => {
      acc[step.id] = step;
      return acc;
    },
    {} as Record<OrderProcessingStatus, ProcessingStepMeta>
  );

export interface PaymentStatusMeta {
  id: PaymentStatus;
  label: string;
  description: string;
  toneClass: string;
  dotClass: string;
}

export const PAYMENT_STATUS_META: Record<PaymentStatus, PaymentStatusMeta> = {
  not_invoiced: {
    id: 'not_invoiced',
    label: 'Счёт не выставлен',
    description: 'Цены по позициям ещё не сформированы.',
    toneClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
  unpaid: {
    id: 'unpaid',
    label: 'Не оплачен',
    description: 'Оплата по выставленному счёту ещё не поступила.',
    toneClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  partially_paid: {
    id: 'partially_paid',
    label: 'Частично оплачен',
    description: 'Поступила часть оплаты, ожидается доплата по счёту.',
    toneClass: 'bg-blue-50 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  paid: {
    id: 'paid',
    label: 'Оплачен',
    description: 'Оплата подтверждена бухгалтерией в полном объёме.',
    toneClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
};

export interface StatusTransitionRule {
  from: OrderProcessingStatus;
  to: OrderProcessingStatus;
  trigger: string;
}

export const STATUS_TRANSITIONS: StatusTransitionRule[] = [
  {
    from: 'received',
    to: 'matching',
    trigger: 'Менеджер подобрал первую часть позиций и зафиксировал цены поставщиков.',
  },
  {
    from: 'matching',
    to: 'proposal_ready',
    trigger: 'Подобрана последняя ожидающая позиция (10 из 10), сформирован итоговый счёт.',
  },
  {
    from: 'proposal_ready',
    to: 'fulfilling',
    trigger: 'Покупатель оплатил счёт, оплата подтверждена в учётной системе.',
  },
  {
    from: 'fulfilling',
    to: 'completed',
    trigger: 'Все товарные позиции отгружены и закрывающие документы переданы.',
  },
];
