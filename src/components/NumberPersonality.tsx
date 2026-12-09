import React, { useMemo } from 'react';
import { Compass } from 'lucide-react';
import { analyzeNumber } from '../utils/mathUtils';

interface NumberPersonalityProps {
  selectedNumber: number;
}

export const NumberPersonality: React.FC<NumberPersonalityProps> = ({ selectedNumber }) => {
  const analysis = useMemo(() => analyzeNumber(selectedNumber), [selectedNumber]);

  return (
    <section aria-labelledby="discover-number-heading" className="surface-card rounded-2xl p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#A4B3A7]/12">
        <div>
          <h2
            id="discover-number-heading"
            className="font-display font-bold text-xl sm:text-2xl text-[#E8F0E9] flex items-center gap-2.5"
          >
            <Compass className="w-5 h-5 text-[#36C98F]" aria-hidden="true" />
            Discover This Number
          </h2>
          <p className="text-xs sm:text-sm text-[#A4B3A7] mt-1">
            Mathematical profile and verified properties of{' '}
            <span className="font-mono font-semibold text-[#B6F36A]">
              {analysis.value.toLocaleString('en-US')}
            </span>
          </p>
        </div>
      </div>

      {/* Key Properties Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-b border-[#A4B3A7]/12">
        <div>
          <span className="text-xs text-[#A4B3A7]">Classification</span>
          <p className="font-display font-semibold text-base text-[#B6F36A] mt-0.5">
            {analysis.classification}
          </p>
          <p className="text-xs text-[#A4B3A7] mt-1 leading-relaxed">
            {analysis.classificationDetail}
          </p>
        </div>

        <div>
          <span className="text-xs text-[#A4B3A7]">Parity & Prime Factors</span>
          <p className="font-display font-semibold text-base text-[#E8F0E9] mt-0.5">
            {analysis.parity} Integer
          </p>
          <p className="font-mono text-xs text-[#36C98F] mt-1 break-words">
            {analysis.primeFactors}
          </p>
        </div>

        <div>
          <span className="text-xs text-[#A4B3A7]">Positive Divisors</span>
          {analysis.value === 0 ? (
            <p className="text-xs text-[#A4B3A7] mt-1 leading-relaxed">
              Every non-zero integer divides 0 evenly (0 ÷ k = 0).
            </p>
          ) : (
            <p className="font-mono text-xs sm:text-sm text-[#E8F0E9] mt-1 leading-relaxed tabular-nums">
              {analysis.divisors.map((d) => d.toLocaleString('en-US')).join(', ')}
              {analysis.divisorsTruncated ? ', …' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Multiplication Patterns & Special Characteristics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
        <div>
          <h3 className="text-sm font-semibold text-[#E8F0E9] mb-2">
            Multiplication Patterns
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#A4B3A7]">
            {analysis.patterns.map((pattern, idx) => (
              <li key={idx} className="leading-relaxed">
                • {pattern}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#E8F0E9] mb-2">
            Special Characteristics
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#A4B3A7]">
            {analysis.specialFacts.map((fact, idx) => (
              <li key={idx} className="leading-relaxed">
                • {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
