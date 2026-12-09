import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lightbulb } from 'lucide-react';
import { MultiplicationRow } from '../types/multiply';
import { getInlineRowExplanation } from '../utils/mathUtils';

interface MultiplicationCardProps {
  row: MultiplicationRow;
  index: number;
  revealKey: number;
  isFinalRow: boolean;
  isHighlighted: boolean;
  isInspected: boolean;
  celebratingFinal: boolean;
  onSelect: (multiplier: number) => void;
  animationsEnabled: boolean;
}

export const MultiplicationCard: React.FC<MultiplicationCardProps> = ({
  row,
  index,
  revealKey,
  isFinalRow,
  isHighlighted,
  isInspected,
  celebratingFinal,
  onSelect,
  animationsEnabled,
}) => {
  const staggerDelay = animationsEnabled ? Math.min(index * 0.028, 0.35) : 0;
  const inlineExplanation = getInlineRowExplanation(row.base, row.multiplier);

  return (
    <motion.div
      key={`card-${revealKey}-${row.base}-${row.multiplier}`}
      initial={animationsEnabled ? { opacity: 0, y: 8, scale: 0.98 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: animationsEnabled ? 0.22 : 0.04,
        delay: staggerDelay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`rounded-xl border transition-all ${
        isHighlighted
          ? 'bg-[#17251D] border-[#B6F36A]/80 shadow-[0_0_24px_-6px_rgba(182,243,106,0.45)]'
          : isFinalRow
            ? celebratingFinal
              ? 'bg-[#17251D] border-[#B6F36A] shadow-[0_0_26px_-4px_rgba(182,243,106,0.55)]'
              : 'bg-[#17251D]/85 border-[#36C98F]/55 shadow-[0_0_16px_-6px_rgba(54,201,143,0.3)]'
            : isInspected
              ? 'bg-[#17251D] border-[#36C98F]/60'
              : 'bg-[#0B1210]/80 border-[#A4B3A7]/14 hover:border-[#B6F36A]/50 hover:bg-[#17251D]/80'
      }`}
    >
      <motion.button
        type="button"
        whileHover={animationsEnabled ? { y: -1 } : undefined}
        whileTap={animationsEnabled ? { scale: 0.985 } : undefined}
        transition={{ duration: 0.14 }}
        onClick={() => onSelect(row.multiplier)}
        aria-pressed={isHighlighted}
        aria-expanded={isHighlighted}
        className="group w-full text-left px-2.5 py-1.5 sm:px-4 sm:py-3 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A]"
      >
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 sm:gap-2 font-mono text-xs sm:text-base tabular-nums text-[#A4B3A7] min-w-0">
            <span className="text-[#B6F36A]/90 font-semibold truncate">
              {row.base.toLocaleString('en-US')}
            </span>
            <span className="text-[#36C98F]" aria-hidden="true">
              ×
            </span>
            <span className="text-[#E8F0E9] font-medium">{row.multiplier}</span>
            <span className="text-[#A4B3A7]/70" aria-hidden="true">
              =
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isFinalRow && (
              <span className="hidden sm:inline text-[10px] font-medium tracking-wide text-[#36C98F]">
                Final
              </span>
            )}
            <motion.span
              initial={animationsEnabled ? { opacity: 0.4, scale: 0.92 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: animationsEnabled ? 0.2 : 0.04,
                delay: staggerDelay + (animationsEnabled ? 0.04 : 0),
              }}
              className={`font-mono text-sm sm:text-xl font-bold tabular-nums transition-colors ${
                isHighlighted || isFinalRow
                  ? 'text-[#B6F36A]'
                  : 'text-[#E8F0E9] group-hover:text-[#B6F36A]'
              }`}
            >
              {row.product.toLocaleString('en-US')}
            </motion.span>
          </div>
        </div>
      </motion.button>

      {/* Smooth inline explanation directly underneath the clicked row */}
      <AnimatePresence initial={false}>
        {isHighlighted && (
          <motion.div
            initial={animationsEnabled ? { opacity: 0, height: 0 } : { opacity: 1, height: 'auto' }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={animationsEnabled ? { opacity: 0, height: 0 } : { opacity: 0 }}
            transition={{ duration: animationsEnabled ? 0.2 : 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 pt-2 border-t border-[#A4B3A7]/12 flex items-start gap-2 text-xs text-[#A4B3A7]">
              <Lightbulb className="w-3.5 h-3.5 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed text-[#E8F0E9]/90">{inlineExplanation}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
