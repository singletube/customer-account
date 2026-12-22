import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, Sparkles } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info' | 'celebrate';
}

interface ToastStackProps {
  toasts: ToastMessage[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#0F172A]/95 px-4 py-2.5 text-xs font-medium text-slate-100 shadow-xl backdrop-blur-md"
          >
            {toast.tone === 'celebrate' ? (
              <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
            ) : toast.tone === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-sky-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
