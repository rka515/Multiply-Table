import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Dices, RotateCcw, Zap } from 'lucide-react';
import { QuickNumberSelector } from './QuickNumberSelector';

interface HeroInputProps {
  selectedNumber: number;
  onGenerate: (num: number) => void;
  onRandom: () => void;
  onClear: () => void;
  animationsEnabled: boolean;
}

export const HeroInput: React.FC<HeroInputProps> = ({
  selectedNumber,
  onGenerate,
  onRandom,
  onClear,
  animationsEnabled,
}) => {
  const [inputValue, setInputValue] = useState<string>(String(selectedNumber));
  const [isFocused, setIsFocused] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setInputValue(String(selectedNumber));
    setErrorMessage(null);
  }, [selectedNumber]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow optional leading minus and digits
    if (/^-?\d{0,9}$/.test(raw)) {
      setInputValue(raw);
      setErrorMessage(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed === '' || trimmed === '-') {
      setErrorMessage('Enter any whole integer (for example: 7, 0, or -12).');
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || !Number.isSafeInteger(parsed)) {
      setErrorMessage('Please enter a valid whole integer.');
      return;
    }
    setErrorMessage(null);
    onGenerate(parsed === 0 ? 0 : parsed);
  };

  const handleClearClick = () => {
    setInputValue('');
    setErrorMessage(null);
    onClear();
  };

  return (
    <section className="relative pt-2 pb-0 sm:pt-5 sm:pb-1">
      <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1">
        <motion.h1
          initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold text-lg sm:text-3xl lg:text-[2.35rem] tracking-tight text-[#E8F0E9] leading-[1.12] text-balance"
        >
          Numbers made{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B6F36A] to-[#36C98F]">
            interesting.
          </span>
        </motion.h1>

        <motion.p
          initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: animationsEnabled ? 0.05 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="hidden sm:block text-xs sm:text-sm text-[#A4B3A7] leading-relaxed"
        >
          Your multiplication playground. Explore numbers, discover patterns, and master mathematics.
        </motion.p>
      </div>

      {/* Main Input Card */}
      <motion.div
        initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: animationsEnabled ? 0.08 : 0, ease: [0.16, 1, 0.3, 1] }}
        className="mt-1.5 sm:mt-3.5 surface-card rounded-xl sm:rounded-2xl p-2 sm:p-4"
      >
        <form onSubmit={handleSubmit} className="flex flex-row items-center gap-1.5 sm:gap-2.5">
          <div className="flex-1 min-w-0">
            <label htmlFor="main-number-input" className="sr-only">
              Enter any integer to generate its multiplication table
            </label>
            <div
              className={`relative flex items-center rounded-lg sm:rounded-xl bg-[#0B1210] border transition-all duration-200 ${
                isFocused
                  ? 'border-[#B6F36A] shadow-[0_0_0_2px_rgba(182,243,106,0.18),0_0_20px_-6px_rgba(54,201,143,0.4)]'
                  : 'border-[#A4B3A7]/20 hover:border-[#36C98F]/50'
              }`}
            >
              <span className="pl-2.5 sm:pl-3.5 pr-1 sm:pr-2 font-mono text-xs sm:text-sm font-semibold text-[#36C98F] select-none">
                ×
              </span>
              <input
                id="main-number-input"
                type="text"
                inputMode="numeric"
                value={inputValue}
                onChange={handleInputChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="Number"
                className="w-full min-w-0 bg-transparent py-1.5 sm:py-2.5 pr-2 sm:pr-3.5 font-mono text-lg sm:text-2xl font-bold tabular-nums text-[#E8F0E9] placeholder:text-[#A4B3A7]/40 placeholder:text-xs sm:placeholder:text-sm placeholder:font-sans placeholder:font-normal focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <motion.button
              type="submit"
              whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
              className="btn-lime-gloss inline-flex items-center justify-center gap-1.5 h-9.5 sm:h-auto px-3 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-display font-bold text-xs sm:text-sm transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A]"
            >
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" aria-hidden="true" />
              <span className="sm:hidden">Generate</span>
              <span className="hidden sm:inline">Generate Table</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
              onClick={onRandom}
              aria-label="Random Number"
              title="Random Number"
              className="inline-flex items-center justify-center gap-1.5 h-9.5 sm:h-auto px-2.5 sm:px-3.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#36C98F]/60 text-[#E8F0E9] hover:text-[#B6F36A] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A]"
            >
              <Dices className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Random Number</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
              onClick={handleClearClick}
              aria-label="Clear"
              title="Clear"
              className="inline-flex items-center justify-center gap-1.5 h-9.5 sm:h-auto px-2.5 sm:px-3.5 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#A4B3A7]/45 text-[#A4B3A7] hover:text-[#E8F0E9] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6F36A]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </motion.button>
          </div>
        </form>

        {errorMessage && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-amber-300">
            {errorMessage}
          </p>
        )}

        <QuickNumberSelector
          selectedNumber={selectedNumber}
          onSelect={onGenerate}
          animationsEnabled={animationsEnabled}
        />
      </motion.div>
    </section>
  );
};
