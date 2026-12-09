import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, FastForward, Play } from 'lucide-react';
import { MultiplicationRow } from '../types/multiply';

type ExplosionPhase = 'idle' | 'charging' | 'exploding' | 'celebrating';

interface NumberExplosionProps {
  active: boolean;
  explosionKey: number;
  baseNumber: number;
  rows: MultiplicationRow[];
  onTableUnlocked: () => void;
  onComplete: () => void;
  onSkip: () => void;
  onReplay: () => void;
  animationsEnabled: boolean;
}

interface ConfettiSpec {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  size: number;
  isLime: boolean;
  delay: number;
}

const CONFETTI_PARTICLES: ConfettiSpec[] = Array.from({ length: 18 }, (_, idx) => {
  const angle = (idx / 18) * Math.PI * 2;
  const distance = 44 + (idx % 3) * 24;
  return {
    id: idx,
    dx: Math.round(Math.cos(angle) * distance),
    dy: Math.round(Math.sin(angle) * distance * 0.7),
    rotate: (idx % 2 === 0 ? 1 : -1) * (90 + idx * 22),
    size: idx % 2 === 0 ? 6 : 5,
    isLime: idx % 2 === 0,
    delay: (idx % 4) * 0.02,
  };
});

export const NumberExplosion: React.FC<NumberExplosionProps> = ({
  active,
  explosionKey,
  baseNumber,
  rows,
  onTableUnlocked,
  onComplete,
  onSkip,
  onReplay,
  animationsEnabled,
}) => {
  // Always keep a compact 10-item burst strip so height stays constant and never pushes the table off-screen
  const previewRows = useMemo(() => rows.slice(0, 10), [rows]);
  const [phase, setPhase] = useState<ExplosionPhase>('idle');
  const [revealedCount, setRevealedCount] = useState<number>(previewRows.length);

  const onCompleteRef = useRef(onComplete);
  const onUnlockedRef = useRef(onTableUnlocked);
  onCompleteRef.current = onComplete;
  onUnlockedRef.current = onTableUnlocked;

  useEffect(() => {
    if (!active || !animationsEnabled) {
      setPhase('idle');
      setRevealedCount(previewRows.length);
      return;
    }

    setPhase('charging');
    setRevealedCount(0);

    const chargeMs = 340;
    const total = previewRows.length;
    const stepMs = 46;

    let stepInterval: number | undefined;
    let celebrateTimer: number | undefined;
    let completeTimer: number | undefined;

    const explodeTimer = window.setTimeout(() => {
      setPhase('exploding');
      let current = 0;
      stepInterval = window.setInterval(() => {
        current += 1;
        setRevealedCount(current);
        if (current >= total && stepInterval !== undefined) {
          window.clearInterval(stepInterval);
        }
      }, stepMs);

      const explosionDuration = total * stepMs + 160;
      celebrateTimer = window.setTimeout(() => {
        setPhase('celebrating');
        onUnlockedRef.current();

        completeTimer = window.setTimeout(() => {
          setPhase('idle');
          onCompleteRef.current();
        }, 1050);
      }, explosionDuration);
    }, chargeMs);

    return () => {
      window.clearTimeout(explodeTimer);
      if (stepInterval !== undefined) window.clearInterval(stepInterval);
      if (celebrateTimer !== undefined) window.clearTimeout(celebrateTimer);
      if (completeTimer !== undefined) window.clearTimeout(completeTimer);
    };
  }, [active, explosionKey, baseNumber, previewRows.length, animationsEnabled]);

  const isRunning = active && animationsEnabled && phase !== 'idle';

  return (
    <section
      aria-label="Number Explosion Animation Stage"
      className="relative overflow-hidden rounded-xl sm:rounded-2xl surface-card-elevated px-2.5 py-2 sm:px-5 sm:py-3.5"
    >
      {/* Subtle radial wave during explosion */}
      {phase === 'exploding' && animationsEnabled && (
        <motion.div
          key={`wave-${explosionKey}`}
          initial={{ scale: 0.4, opacity: 0.7 }}
          animate={{ scale: 4.5, opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          aria-hidden="true"
          className="pointer-events-none absolute left-8 sm:left-10 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-[#B6F36A]/60"
        />
      )}

      <div className="relative z-10 flex flex-row items-center gap-2.5 sm:gap-4">
        {/* Left: Compact Rotating Energy Ring Core + Confetti */}
        <div className="relative w-11 h-11 sm:w-16 sm:h-16 flex items-center justify-center shrink-0">
          {/* Confetti burst centered on core */}
          {phase === 'celebrating' && animationsEnabled && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
              {CONFETTI_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                  animate={{
                    x: p.dx,
                    y: p.dy,
                    scale: [0.7, 1.1, 0.75],
                    opacity: [1, 1, 0],
                    rotate: p.rotate,
                  }}
                  transition={{ duration: 0.75, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute block rounded-[2px] ${
                    p.isLime ? 'bg-[#B6F36A]' : 'bg-[#36C98F]'
                  }`}
                  style={{ width: `${p.size}px`, height: `${p.size * 1.5}px` }}
                />
              ))}
            </div>
          )}

          {/* Rotating Neon Lime Circular Energy Ring */}
          <motion.svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            animate={animationsEnabled ? { rotate: 360 } : undefined}
            transition={{
              duration: phase === 'charging' ? 1.1 : phase === 'exploding' ? 1.8 : 9,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute inset-0 w-full h-full"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#B6F36A"
              strokeWidth="2.5"
              strokeDasharray="54 20 14 20"
              strokeLinecap="round"
              opacity={isRunning ? 0.95 : 0.48}
            />
          </motion.svg>

          <motion.svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            animate={animationsEnabled ? { rotate: -360 } : undefined}
            transition={{
              duration: phase === 'charging' ? 1.4 : 11,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute inset-1 sm:inset-1.5 w-[calc(100%-0.5rem)] h-[calc(100%-0.5rem)] sm:w-[calc(100%-0.75rem)] sm:h-[calc(100%-0.75rem)]"
          >
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="#36C98F"
              strokeWidth="1.5"
              strokeDasharray="18 16"
              strokeLinecap="round"
              opacity={isRunning ? 0.8 : 0.35}
            />
          </motion.svg>

          <motion.div
            key={`core-${explosionKey}-${baseNumber}`}
            initial={animationsEnabled ? { scale: 0.78 } : false}
            animate={
              phase === 'charging'
                ? { scale: [0.94, 1.08, 1] }
                : phase === 'celebrating'
                  ? { scale: [1, 1.07, 1] }
                  : { scale: 1 }
            }
            transition={{ duration: 0.3 }}
            className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-[#0B1210] border border-[#B6F36A]/60 shadow-[0_0_24px_-4px_rgba(182,243,106,0.5)] flex items-center justify-center relative z-10"
          >
            <span className="font-mono text-xs sm:text-base font-bold tabular-nums text-[#B6F36A] truncate max-w-[88%]">
              {baseNumber.toLocaleString('en-US')}
            </span>
          </motion.div>
        </div>

        {/* Center: Status + Compact Horizontal Multiples Strip */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1 sm:mb-1.5">
            <AnimatePresence mode="wait">
              {phase === 'charging' && (
                <motion.span
                  key="status-charging"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-display font-bold text-[10px] sm:text-xs tracking-[0.14em] text-[#B6F36A] truncate"
                >
                  GET READY! · {baseNumber.toLocaleString('en-US')}
                </motion.span>
              )}
              {phase === 'exploding' && (
                <motion.span
                  key="status-exploding"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-display font-semibold text-[10px] sm:text-xs tracking-[0.1em] text-[#36C98F] truncate"
                >
                  EXPLODING · {baseNumber.toLocaleString('en-US')}
                </motion.span>
              )}
              {phase === 'celebrating' && (
                <motion.span
                  key="status-celebrating"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1 font-display font-bold text-[10px] sm:text-xs tracking-[0.12em] text-[#B6F36A] truncate"
                >
                  <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B6F36A] shrink-0" aria-hidden="true" />
                  TABLE UNLOCKED!
                </motion.span>
              )}
              {phase === 'idle' && (
                <span className="text-[11px] sm:text-xs font-medium text-[#A4B3A7] truncate">
                  Burst · {baseNumber.toLocaleString('en-US')} × 1–{previewRows.length}
                </span>
              )}
            </AnimatePresence>

            {/* Mobile inline Replay / Skip button */}
            <div className="md:hidden shrink-0">
              {isRunning ? (
                <button
                  type="button"
                  onClick={onSkip}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0B1210] border border-[#A4B3A7]/25 text-[10px] font-medium text-[#E8F0E9] cursor-pointer whitespace-nowrap"
                >
                  <FastForward className="w-3 h-3" aria-hidden="true" />
                  Skip
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onReplay}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0B1210] border border-[#36C98F]/45 text-[10px] font-semibold text-[#B6F36A] cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                  Replay
                </button>
              )}
            </div>
          </div>

          {/* Compact 10-chip row — constant height, zero layout shift */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 sm:gap-1.5">
            {previewRows.map((row, idx) => {
              const isRevealed =
                phase === 'idle' ||
                phase === 'celebrating' ||
                (phase === 'exploding' && idx < revealedCount);
              const isFinalPreview = idx === previewRows.length - 1;

              return (
                <motion.div
                  key={`${row.base}-${row.multiplier}`}
                  initial={false}
                  animate={
                    isRevealed
                      ? { opacity: 1, scale: 1, x: 0 }
                      : { opacity: 0.16, scale: 0.78, x: -10 }
                  }
                  transition={{
                    duration: animationsEnabled ? 0.22 : 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`rounded-md sm:rounded-lg px-1 py-0.5 sm:px-1.5 sm:py-1.5 border text-center transition-colors ${
                    isRevealed && isFinalPreview && (phase === 'celebrating' || phase === 'idle')
                      ? 'bg-[#B6F36A]/14 border-[#B6F36A]/65 shadow-[0_0_16px_-4px_rgba(182,243,106,0.45)]'
                      : isRevealed
                        ? 'bg-[#0B1210]/90 border-[#36C98F]/40'
                        : 'bg-[#0B1210]/40 border-[#A4B3A7]/10'
                  }`}
                >
                  <div className="font-mono text-[11px] sm:text-sm font-bold tabular-nums text-[#E8F0E9] truncate">
                    {row.product.toLocaleString('en-US')}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right: Desktop Replay / Skip Control */}
        <div className="hidden md:flex items-center shrink-0">
          {isRunning ? (
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1210] border border-[#A4B3A7]/25 hover:border-[#B6F36A]/60 text-xs font-medium text-[#E8F0E9] hover:text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
              Skip Animation
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1210] border border-[#36C98F]/45 hover:border-[#B6F36A] text-xs font-semibold text-[#B6F36A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              Replay Animation
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
