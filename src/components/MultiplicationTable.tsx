import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Image as ImageIcon,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import { MultiplicationRow, PresetRange } from '../types/multiply';
import { getCalculationExplanation } from '../utils/mathUtils';
import { MultiplicationCard } from './MultiplicationCard';

interface MultiplicationTableProps {
  selectedNumber: number;
  range: number;
  rows: MultiplicationRow[];
  revealKey: number;
  showUnlockedBanner: boolean;
  onChangeRange: (nextRange: number) => void;
  onStepNumber: (delta: number) => void;
  onReplayAnimation: () => void;
  onCopyTable: () => void;
  onDownloadTxt: () => void;
  onOpenPoster: () => void;
  onOpenVisual: () => void;
  animationsEnabled: boolean;
}

const PRESET_RANGES: PresetRange[] = [10, 12, 20, 50];

export const MultiplicationTable: React.FC<MultiplicationTableProps> = ({
  selectedNumber,
  range,
  rows,
  revealKey,
  showUnlockedBanner,
  onChangeRange,
  onStepNumber,
  onReplayAnimation,
  onCopyTable,
  onDownloadTxt,
  onOpenPoster,
  onOpenVisual,
  animationsEnabled,
}) => {
  const [highlightedMultipliers, setHighlightedMultipliers] = useState<number[]>([]);
  const [inspectedMultiplier, setInspectedMultiplier] = useState<number>(1);
  const [customRangeInput, setCustomRangeInput] = useState<string>(String(range));
  const [showCustomInput, setShowCustomInput] = useState<boolean>(
    !PRESET_RANGES.includes(range as PresetRange)
  );

  // Keep inspected multiplier valid if range shrinks
  const safeInspected = inspectedMultiplier <= rows.length ? inspectedMultiplier : 1;

  const handleCardSelect = (multiplier: number) => {
    setInspectedMultiplier(multiplier);
    setHighlightedMultipliers((prev) =>
      prev.includes(multiplier)
        ? prev.filter((item) => item !== multiplier)
        : [...prev, multiplier]
    );
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customRangeInput);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 200) {
      onChangeRange(parsed);
    }
  };

  const summary = useMemo(() => {
    const sum = rows.reduce((acc, r) => acc + r.product, 0);
    const first = rows[0]?.product ?? 0;
    const last = rows[rows.length - 1]?.product ?? 0;
    const minProduct = Math.min(first, last);
    const maxProduct = Math.max(first, last);
    return { sum, minProduct, maxProduct };
  }, [rows]);

  const explanation = useMemo(
    () => getCalculationExplanation(selectedNumber, safeInspected),
    [selectedNumber, safeInspected]
  );

  return (
    <section aria-labelledby="table-section-heading" className="surface-card rounded-xl sm:rounded-2xl p-2.5 sm:p-5">
      {/* Top Toolbar: Selected Number + Unlock Status + Prev/Next + Range Controls + Replay */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-3.5 pb-2.5 sm:pb-4 border-b border-[#A4B3A7]/12">
        <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-3.5">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="min-w-[2.75rem] sm:min-w-[3.75rem] h-9 sm:h-13 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#0B1210] border border-[#36C98F]/40 flex flex-col items-center justify-center shrink-0">
              <span className="hidden sm:block text-[10px] font-medium text-[#A4B3A7]">Number</span>
              <span className="font-mono text-base sm:text-xl font-bold tabular-nums text-[#B6F36A]">
                {selectedNumber.toLocaleString('en-US')}
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="table-section-heading"
                  className="font-display font-bold text-base sm:text-xl text-[#E8F0E9] truncate"
                >
                  Table of {selectedNumber.toLocaleString('en-US')}
                </h2>
                <AnimatePresence>
                  {showUnlockedBanner && (
                    <motion.span
                      initial={animationsEnabled ? { opacity: 0, scale: 0.9 } : false}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      role="status"
                      className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-display font-bold tracking-wide text-[#B6F36A]"
                    >
                      <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      UNLOCKED!
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <p className="text-[11px] sm:text-xs text-[#A4B3A7] tabular-nums truncate">
                1 to {rows.length} · Tap a row to explain
              </p>
            </div>
          </div>

          {/* Mobile inline Prev/Next */}
          <div className="inline-flex lg:hidden items-center rounded-lg bg-[#0B1210] border border-[#A4B3A7]/18 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onStepNumber(-1)}
              aria-label="Previous number"
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md text-[11px] font-medium text-[#E8F0E9] hover:text-[#B6F36A] cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <span className="w-px h-3 bg-[#A4B3A7]/15" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onStepNumber(1)}
              aria-label="Next number"
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md text-[11px] font-medium text-[#E8F0E9] hover:text-[#B6F36A] cursor-pointer whitespace-nowrap"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Previous / Next (desktop), Range Switcher & Replay Animation */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onReplayAnimation}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1210] border border-[#36C98F]/40 hover:border-[#B6F36A] text-xs font-semibold text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            Replay Animation
          </button>

          <div className="hidden lg:inline-flex items-center rounded-xl bg-[#0B1210] border border-[#A4B3A7]/18 p-1">
            <button
              type="button"
              onClick={() => onStepNumber(-1)}
              aria-label="Previous number"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#E8F0E9] hover:bg-[#17251D] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev
            </button>
            <span className="w-px h-3.5 bg-[#A4B3A7]/15 mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onStepNumber(1)}
              aria-label="Next number"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#E8F0E9] hover:bg-[#17251D] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Table range"
            className="w-full sm:w-auto flex sm:inline-flex items-center justify-between rounded-lg sm:rounded-xl bg-[#0B1210] border border-[#A4B3A7]/18 p-0.5 sm:p-1 gap-0.5"
          >
            {PRESET_RANGES.map((preset) => {
              const active = !showCustomInput && range === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setShowCustomInput(false);
                    onChangeRange(preset);
                  }}
                  className={`flex-1 sm:flex-initial px-2 sm:px-2.5 py-1 rounded-md sm:rounded-lg font-mono text-[11px] sm:text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#B6F36A] text-[#0B1210]'
                      : 'text-[#A4B3A7] hover:text-[#E8F0E9]'
                  }`}
                >
                  1–{preset}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setShowCustomInput((v) => !v);
                setCustomRangeInput(String(range));
              }}
              className={`flex-1 sm:flex-initial px-2 sm:px-2.5 py-1 rounded-md sm:rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showCustomInput
                  ? 'bg-[#B6F36A] text-[#0B1210]'
                  : 'text-[#A4B3A7] hover:text-[#E8F0E9]'
              }`}
            >
              Custom
            </button>
          </div>

          {showCustomInput && (
            <form onSubmit={handleCustomSubmit} className="inline-flex items-center gap-1.5">
              <label htmlFor="custom-range-input" className="sr-only">
                Custom maximum multiplier (1 to 200)
              </label>
              <input
                id="custom-range-input"
                type="number"
                min={1}
                max={200}
                value={customRangeInput}
                onChange={(e) => setCustomRangeInput(e.target.value)}
                className="w-18 px-2 py-1 rounded-lg bg-[#0B1210] border border-[#36C98F]/45 font-mono text-xs tabular-nums text-[#E8F0E9] focus:outline-none focus:border-[#B6F36A]"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-[#36C98F] text-[#0B1210] text-xs font-bold hover:bg-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Apply
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-3 py-1.5 sm:py-3 border-b border-[#A4B3A7]/12">
        <div>
          <span className="text-[10px] sm:text-[11px] text-[#A4B3A7]">Range</span>
          <p className="font-mono text-xs sm:text-base font-semibold tabular-nums text-[#E8F0E9]">
            1–{rows.length}
          </p>
        </div>
        <div>
          <span className="text-[10px] sm:text-[11px] text-[#A4B3A7]">Lowest</span>
          <p className="font-mono text-xs sm:text-base font-semibold tabular-nums text-[#E8F0E9] truncate">
            {summary.minProduct.toLocaleString('en-US')}
          </p>
        </div>
        <div>
          <span className="text-[10px] sm:text-[11px] text-[#A4B3A7]">Final</span>
          <p className="font-mono text-xs sm:text-base font-semibold tabular-nums text-[#36C98F] truncate">
            {summary.maxProduct.toLocaleString('en-US')}
          </p>
        </div>
        <div>
          <span className="text-[10px] sm:text-[11px] text-[#A4B3A7]">Sum</span>
          <p className="font-mono text-xs sm:text-base font-semibold tabular-nums text-[#B6F36A] truncate">
            {summary.sum.toLocaleString('en-US')}
          </p>
        </div>
      </div>

      {/* Multiplication Grid — always immediately rendered in 2 columns on mobile and up */}
      <div className="mt-2.5 sm:mt-4 grid grid-cols-2 gap-1.5 sm:gap-2 items-start">
        {rows.map((row, idx) => (
          <MultiplicationCard
            key={`${row.base}-${row.multiplier}`}
            row={row}
            index={idx}
            revealKey={revealKey}
            isFinalRow={idx === rows.length - 1}
            isHighlighted={highlightedMultipliers.includes(row.multiplier)}
            isInspected={safeInspected === row.multiplier}
            celebratingFinal={showUnlockedBanner}
            onSelect={handleCardSelect}
            animationsEnabled={animationsEnabled}
          />
        ))}
      </div>

      {/* Calculation Explanation Box */}
      <motion.div
        key={`${selectedNumber}-${safeInspected}`}
        initial={animationsEnabled ? { opacity: 0.6, y: 4 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mt-4 rounded-xl bg-[#0B1210]/85 border border-[#36C98F]/25 p-4"
      >
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-[#B6F36A] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-sm sm:text-base text-[#E8F0E9]">
                Calculation Breakdown ·{' '}
                <span className="font-mono text-[#B6F36A] tabular-nums">
                  {explanation.headline}
                </span>
              </h3>
              {highlightedMultipliers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHighlightedMultipliers([])}
                  className="text-xs text-[#A4B3A7] hover:text-[#E8F0E9] underline underline-offset-4 cursor-pointer"
                >
                  Clear {highlightedMultipliers.length} highlighted
                </button>
              )}
            </div>
            <ul className="mt-2 space-y-1 text-xs sm:text-sm text-[#A4B3A7]">
              {explanation.steps.map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Export & Workspace Action Row */}
      <div className="mt-6 pt-5 border-t border-[#A4B3A7]/12 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCopyTable}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#36C98F]/60 text-xs sm:text-sm font-medium text-[#E8F0E9] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            Copy Complete Table
          </button>

          <button
            type="button"
            onClick={onDownloadTxt}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#36C98F]/60 text-xs sm:text-sm font-medium text-[#E8F0E9] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download TXT
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenVisual}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1210] border border-[#36C98F]/35 hover:border-[#B6F36A] text-xs sm:text-sm font-medium text-[#36C98F] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Visualize Groups
          </button>

          <button
            type="button"
            onClick={onOpenPoster}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6F36A]/14 border border-[#B6F36A]/40 hover:bg-[#B6F36A]/22 text-xs sm:text-sm font-semibold text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="w-4 h-4" aria-hidden="true" />
            Poster Mode
          </button>
        </div>
      </div>
    </section>
  );
};
