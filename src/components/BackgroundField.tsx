import React from 'react';

interface BackgroundFieldProps {
  animationsEnabled: boolean;
}

const FLOATING_SYMBOLS = [
  { char: '×', top: '14%', left: '8%', size: 'text-5xl', delay: '0s', opacity: 'opacity-[0.06]' },
  { char: '+', top: '28%', left: '88%', size: 'text-4xl', delay: '2.5s', opacity: 'opacity-[0.05]' },
  { char: '=', top: '64%', left: '6%', size: 'text-4xl', delay: '4.2s', opacity: 'opacity-[0.05]' },
  { char: '×', top: '78%', left: '91%', size: 'text-6xl', delay: '1.6s', opacity: 'opacity-[0.06]' },
];

export const BackgroundField: React.FC<BackgroundFieldProps> = ({ animationsEnabled }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* Subtle top-left emerald ambient glow */}
      <div
        className={`absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full blur-[130px] bg-[#36C98F]/14 ${
          animationsEnabled ? 'animate-ambient-drift' : ''
        }`}
      />
      {/* Subtle bottom-right lime-emerald ambient glow */}
      <div
        className={`absolute -bottom-48 -right-32 w-[620px] h-[620px] rounded-full blur-[150px] bg-[#B6F36A]/9 ${
          animationsEnabled ? 'animate-ambient-drift' : ''
        }`}
        style={{ animationDelay: '-7s' }}
      />

      {/* Minimal hairline math grid vignette */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #36C98F 1px, transparent 1px), linear-gradient(to bottom, #36C98F 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }}
      />

      {/* A few subtle floating mathematical symbols */}
      {FLOATING_SYMBOLS.map((sym, idx) => (
        <span
          key={idx}
          className={`absolute font-display font-bold text-[#36C98F] ${sym.size} ${sym.opacity} ${
            animationsEnabled ? 'animate-float-slow' : ''
          }`}
          style={{
            top: sym.top,
            left: sym.left,
            animationDelay: sym.delay,
          }}
        >
          {sym.char}
        </span>
      ))}
    </div>
  );
};
