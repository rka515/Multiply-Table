import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Grid, Minus, Plus, RefreshCw } from 'lucide-react';

interface VisualMultiplicationProps {
  selectedNumber: number;
  animationsEnabled: boolean;
}

export const VisualMultiplication: React.FC<VisualMultiplicationProps> = ({
  selectedNumber,
  animationsEnabled,
}) => {
  const [factorA, setFactorA] = useState<number>(() =>
    Math.abs(selectedNumber) > 12 ? 4 : selectedNumber
  );
  const [factorB, setFactorB] = useState<number>(5);

  useEffect(() => {
    setFactorA(selectedNumber);
  }, [selectedNumber]);

  const product = factorA * factorB === 0 ? 0 : factorA * factorB;
  const absA = Math.abs(factorA);
  const absB = Math.abs(factorB);
  const totalDots = absA * absB;
  const isSimplified = absA > 12 || absB > 12 || totalDots > 144;

  const adjustFactorA = (val: number) => {
    const clamped = Math.max(-50, Math.min(50, val));
    setFactorA(clamped);
  };

  const adjustFactorB = (val: number) => {
    const clamped = Math.max(-50, Math.min(50, val));
    setFactorB(clamped);
  };

  // Sign explanation
  const signNote =
    factorA === 0 || factorB === 0
      ? 'Multiplying by zero means there are 0 items in total.'
      : factorA < 0 && factorB < 0
        ? 'Multiplying two negative numbers reverses direction twice, yielding a positive product.'
        : factorA < 0 || factorB < 0
          ? 'One negative factor reverses the sign of the repeated groups, producing a negative total.'
          : `${factorA} equal groups with ${factorB} dots inside each group combine into ${product} total dots.`;

  const repeatedAdditionPreview =
    absA === 0 || absB === 0
      ? '0'
      : absA <= 8
        ? Array.from({ length: absA }, () => factorB).join(' + ')
        : `${factorB} added ${absA} times`;

  return (
    <section className="surface-card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#A4B3A7]/12">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#E8F0E9] flex items-center gap-2.5">
            <Grid className="w-5 h-5 text-[#B6F36A]" aria-hidden="true" />
            Visual Multiplication
          </h2>
          <p className="text-sm text-[#A4B3A7] mt-1">
            See multiplication as structured groups of dots — adjust either factor to watch the groups update live.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFactorA(selectedNumber);
            setFactorB(5);
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/20 hover:border-[#36C98F]/60 text-xs font-medium text-[#E8F0E9] hover:text-[#B6F36A] transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Sync with {selectedNumber.toLocaleString('en-US')}
        </button>
      </div>

      {/* Interactive Equation & Factor Steppers */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Controls Deck */}
        <div className="lg:col-span-4 rounded-xl bg-[#0B1210]/85 border border-[#A4B3A7]/14 p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="text-xs font-medium text-[#A4B3A7] mb-2">
              Live Expression
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#E8F0E9]">
              <span>{factorA}</span>{' '}
              <span className="text-[#36C98F]">×</span>{' '}
              <span>{factorB}</span>{' '}
              <span className="text-[#A4B3A7]">=</span>{' '}
              <span className="text-[#B6F36A]">{product.toLocaleString('en-US')}</span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Factor A */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="visual-factor-a" className="font-medium text-[#E8F0E9]">
                  Groups (First Number)
                </label>
                <span className="font-mono tabular-nums text-[#36C98F]">{factorA}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustFactorA(factorA - 1)}
                  aria-label="Decrease groups"
                  className="w-10 h-10 rounded-lg bg-[#17251D] border border-[#A4B3A7]/20 hover:border-[#B6F36A]/50 flex items-center justify-center text-[#E8F0E9] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="visual-factor-a"
                  type="number"
                  min={-50}
                  max={50}
                  value={factorA}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isNaN(n)) adjustFactorA(Math.trunc(n));
                  }}
                  className="flex-1 h-10 px-3 rounded-lg bg-[#17251D] border border-[#A4B3A7]/20 text-center font-mono text-base font-bold tabular-nums text-[#E8F0E9] focus:outline-none focus:border-[#B6F36A]"
                />
                <button
                  type="button"
                  onClick={() => adjustFactorA(factorA + 1)}
                  aria-label="Increase groups"
                  className="w-10 h-10 rounded-lg bg-[#17251D] border border-[#A4B3A7]/20 hover:border-[#B6F36A]/50 flex items-center justify-center text-[#E8F0E9] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Factor B */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="visual-factor-b" className="font-medium text-[#E8F0E9]">
                  Dots per Group (Second Number)
                </label>
                <span className="font-mono tabular-nums text-[#36C98F]">{factorB}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustFactorB(factorB - 1)}
                  aria-label="Decrease dots per group"
                  className="w-10 h-10 rounded-lg bg-[#17251D] border border-[#A4B3A7]/20 hover:border-[#B6F36A]/50 flex items-center justify-center text-[#E8F0E9] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="visual-factor-b"
                  type="number"
                  min={-50}
                  max={50}
                  value={factorB}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (!Number.isNaN(n)) adjustFactorB(Math.trunc(n));
                  }}
                  className="flex-1 h-10 px-3 rounded-lg bg-[#17251D] border border-[#A4B3A7]/20 text-center font-mono text-base font-bold tabular-nums text-[#E8F0E9] focus:outline-none focus:border-[#B6F36A]"
                />
                <button
                  type="button"
                  onClick={() => adjustFactorB(factorB + 1)}
                  aria-label="Increase dots per group"
                  className="w-10 h-10 rounded-lg bg-[#17251D] border border-[#A4B3A7]/20 hover:border-[#B6F36A]/50 flex items-center justify-center text-[#E8F0E9] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#17251D]/80 border border-[#A4B3A7]/12 p-3.5 text-xs text-[#A4B3A7] space-y-1.5">
            <p className="text-[#E8F0E9] font-medium">{signNote}</p>
            <p className="font-mono text-[11px] text-[#36C98F] break-words">
              {factorA < 0 ? `-(${repeatedAdditionPreview})` : repeatedAdditionPreview} ={' '}
              {product.toLocaleString('en-US')}
            </p>
          </div>
        </div>

        {/* Visual Dot Stage */}
        <div className="lg:col-span-8 rounded-xl bg-[#0B1210]/85 border border-[#A4B3A7]/14 p-5 flex flex-col justify-between min-h-[280px]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-xs font-medium text-[#A4B3A7] tabular-nums">
              {absA} {absA === 1 ? 'Group' : 'Groups'} · {absB} {absB === 1 ? 'Dot' : 'Dots'} each
            </span>
            <span className="font-mono text-xs font-semibold text-[#B6F36A] tabular-nums">
              Total: {product.toLocaleString('en-US')} {Math.abs(product) === 1 ? 'unit' : 'units'}
            </span>
          </div>

          {totalDots === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 rounded-2xl border border-dashed border-[#A4B3A7]/30 flex items-center justify-center font-mono text-2xl font-bold text-[#A4B3A7]">
                0
              </div>
              <p className="mt-3 text-sm text-[#A4B3A7] max-w-sm">
                Zero groups or zero dots per group leaves an empty canvas — total count is always 0.
              </p>
            </div>
          ) : isSimplified ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-w-md w-full">
                {Array.from({ length: Math.min(absA, 12) }).map((_, groupIdx) => (
                  <motion.div
                    key={`${factorA}-${factorB}-${groupIdx}`}
                    initial={animationsEnabled ? { opacity: 0, scale: 0.85 } : false}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: animationsEnabled ? groupIdx * 0.025 : 0 }}
                    className="rounded-xl bg-[#17251D] border border-[#36C98F]/35 p-2.5 flex flex-col items-center justify-center"
                  >
                    <span className="font-mono text-sm font-bold text-[#B6F36A] tabular-nums">
                      {factorB}
                    </span>
                    <span className="text-[10px] text-[#A4B3A7]">dots</span>
                  </motion.div>
                ))}
              </div>
              <p className="mt-4 text-xs text-[#A4B3A7] max-w-md leading-relaxed">
                Showing a simplified block representation for smooth performance ({absA} groups × {absB} dots ={' '}
                <span className="text-[#E8F0E9] font-mono font-semibold">
                  {product.toLocaleString('en-US')}
                </span>{' '}
                total).
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-wrap items-start content-start gap-3">
              {Array.from({ length: absA }).map((_, groupIdx) => {
                const isNegativeGroup = (factorA < 0) !== (factorB < 0);
                return (
                  <motion.div
                    key={`${factorA}-${factorB}-g-${groupIdx}`}
                    initial={animationsEnabled ? { opacity: 0, scale: 0.9 } : false}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: 0.2,
                      delay: animationsEnabled ? groupIdx * 0.035 : 0,
                    }}
                    className={`rounded-xl border p-3 bg-[#17251D]/70 ${
                      isNegativeGroup ? 'border-amber-400/35' : 'border-[#36C98F]/30'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-[#A4B3A7] mb-2 tabular-nums">
                      Group {groupIdx + 1}
                    </div>
                    <div
                      className="grid gap-1.5"
                      style={{
                        gridTemplateColumns: `repeat(${Math.min(absB, 4)}, minmax(0, 1fr))`,
                      }}
                    >
                      {Array.from({ length: absB }).map((__, dotIdx) => (
                        <motion.span
                          key={dotIdx}
                          initial={animationsEnabled ? { scale: 0, opacity: 0 } : false}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            duration: 0.16,
                            delay: animationsEnabled
                              ? Math.min((groupIdx * absB + dotIdx) * 0.008, 0.45)
                              : 0,
                          }}
                          className={`w-3 h-3 rounded-full block ${
                            isNegativeGroup
                              ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.45)]'
                              : 'bg-[#B6F36A] shadow-[0_0_8px_rgba(182,243,106,0.5)]'
                          }`}
                        />
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
