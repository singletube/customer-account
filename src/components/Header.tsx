import { BookOpen } from 'lucide-react';

interface HeaderProps {
  orderNumber: string;
  onOpenGuide: () => void;
}

export function Header({ orderNumber, onOpenGuide }: HeaderProps) {
  return (
    <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-800 text-white shadow-xs">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5"
              aria-hidden="true"
            >
              <rect
                x="4"
                y="4"
                width="16"
                height="16"
                rx="3.5"
                stroke="currentColor"
                strokeWidth="1.9"
              />
              <path
                d="M8.5 9.5H15.5M8.5 13H13.5M8.5 16.5H11.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Кабинет покупателя
              </span>
              <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-flex">
                Учебный стенд
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Заявки <span className="mx-1 text-slate-300">/</span>{' '}
              <span className="font-medium text-slate-700">№ {orderNumber}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <BookOpen className="h-3.5 w-3.5 text-blue-600" />
          <span>Как работают статусы</span>
        </button>
      </div>
    </header>
  );
}
