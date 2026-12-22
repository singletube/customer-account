import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SupportQuestionModalProps {
  open: boolean;
  orderNumber: string;
  onClose: () => void;
  onSubmitQuestion: (question: string) => void;
}

const QUICK_PROMPTS = [
  'Уточните, пожалуйста, срок подбора по позиции №10 (Тройник DN160/110 45°).',
  'Можно ли отгрузить 7 позиций со сроком 2–3 дня первой партией?',
  'Проверьте, пожалуйста, реквизиты плательщика в счёте.',
];

export function SupportQuestionModal({
  open,
  orderNumber,
  onClose,
  onSubmitQuestion,
}: SupportQuestionModalProps) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmitQuestion(trimmed);
    setText('');
    onClose();
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-question-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                  <MessageSquare className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2
                    id="support-question-title"
                    className="font-display text-base font-bold text-zinc-950"
                  >
                    Вопрос менеджеру по заявке № {orderNumber}
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Анна Смирнова · Отдел комплектации (демо-обращение)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Быстрые темы
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setText(prompt)}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-left text-xs text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-100/70"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700">
                  Ваше сообщение
                  <textarea
                    rows={3}
                    required
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Напишите вопрос по позициям, срокам отгрузки или счёту…"
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Отправить в историю заявки</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
