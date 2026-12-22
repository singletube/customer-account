import { BookOpen, MessageSquare } from 'lucide-react';

interface HeaderProps {
  orderNumber: string;
  onOpenGuide: () => void;
  onOpenSupport: () => void;
}

export function Header({ orderNumber, onOpenGuide, onOpenSupport }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <rect
                x="4"
                y="4"
                width="16"
                height="16"
                rx="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M8.5 9.5H15.5M8.5 13H13.5M8.5 16.5H11"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <nav
            aria-label="Навигация"
            className="flex min-w-0 items-center gap-1.5 text-xs sm:text-[13px]"
          >
            <span className="font-semibold tracking-tight text-zinc-950 truncate">
              Кабинет покупателя
            </span>
            <span className="hidden text-zinc-300 sm:inline">/</span>
            <span className="hidden text-zinc-500 sm:inline">Заявки</span>
            <span className="text-zinc-300">/</span>
            <span className="font-medium text-zinc-700 whitespace-nowrap">
              № {orderNumber}
            </span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 md:inline-flex">
            Учебные данные
          </span>

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
          >
            <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Схема статусов</span>
            <span className="sm:hidden">Статусы</span>
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs transition hover:bg-zinc-50"
          >
            <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
            <span className="hidden sm:inline">Вопрос менеджеру</span>
          </button>
        </div>
      </div>
    </header>
  );
}
