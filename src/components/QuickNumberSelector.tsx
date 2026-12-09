import React from 'react';
import { motion } from 'motion/react';

interface QuickNumberSelectorProps {
  selectedNumber: number;
  onSelect: (num: number) => void;
  animationsEnabled: boolean;
}

const QUICK_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const QuickNumberSelector: React.FC<QuickNumberSelectorProps> = ({
  selectedNumber,
  onSelect,
  animationsEnabled,
}) => {
  return (
    <div className="mt-1.5 sm:mt-3">
      <div className="hidden sm:flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-[#A4B3A7]">
          Quick Select (1 – 10)
        </span>
        <span className="text-xs text-[#A4B3A7]">
          Click any number to generate immediately
        </span>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 sm:gap-2">
        {QUICK_NUMBERS.map((num) => {
          const isSelected = selectedNumber === num;
          return (
            <motion.button
              key={num}
              type="button"
              whileTap={animationsEnabled ? { scale: 0.94 } : undefined}
              whileHover={animationsEnabled ? { y: -1 } : undefined}
              transition={{ duration: 0.14 }}
              onClick={() => onSelect(num)}
              aria-pressed={isSelected}
              className={`h-9 sm:h-10 rounded-lg sm:rounded-xl font-mono text-xs sm:text-base font-semibold tabular-nums transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A] ${
                isSelected
                  ? 'bg-[#B6F36A] text-[#0B1210] shadow-[0_6px_20px_-4px_rgba(182,243,106,0.5)]'
                  : 'bg-[#17251D] text-[#E8F0E9] border border-[#A4B3A7]/15 hover:border-[#36C98F]/60 hover:text-[#B6F36A]'
              }`}
            >
              {num}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
