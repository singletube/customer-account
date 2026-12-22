import { BookOpen, FileText } from 'lucide-react';

interface HeaderProps {
  orderNumber: string;
  onOpenGuide: () => void;
}

export function Header({ orderNumber, onOpenGuide }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white shadow-xs">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                Кабинет покупателя
              </span>
              <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-flex">
                Учебные данные
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Заявки <span className="mx-1 text-slate-300">/</span> Заявка № {orderNumber}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <BookOpen className="h-3.5 w-3.5 text-blue-600" />
          <span>Как работают статусы</span>
        </button>
      </div>
    </header>
  );
}
