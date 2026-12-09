import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { ToastMessage } from '../types/multiply';

interface ToastNotificationsProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  animationsEnabled: boolean;
}

export const ToastNotifications: React.FC<ToastNotificationsProps> = ({
  toasts,
  onDismiss,
  animationsEnabled,
}) => {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const isAchievement = toast.variant === 'achievement';
          const isWarning = toast.variant === 'warning';
          const isInfo = toast.variant === 'info';

          const Icon = isAchievement
            ? Award
            : isWarning
              ? AlertTriangle
              : isInfo
                ? Info
                : CheckCircle2;

          const accentClass = isAchievement
            ? 'border-[#B6F36A]/50 bg-[#17251D]/95 text-[#B6F36A]'
            : isWarning
              ? 'border-amber-400/40 bg-[#17251D]/95 text-amber-300'
              : 'border-[#36C98F]/40 bg-[#17251D]/95 text-[#36C98F]';

          return (
            <motion.div
              key={toast.id}
              initial={animationsEnabled ? { opacity: 0, y: 16, scale: 0.96 } : { opacity: 1 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={animationsEnabled ? { opacity: 0, y: 8, scale: 0.96 } : { opacity: 0 }}
              transition={{ duration: animationsEnabled ? 0.22 : 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-xl backdrop-blur-md ${accentClass}`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#E8F0E9] leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-[#A4B3A7] mt-0.5 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#A4B3A7] hover:text-[#E8F0E9] p-1 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A]"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
