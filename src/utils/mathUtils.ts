import { MultiplicationRow, NumberAnalysis } from '../types/multiply';

export function generateMultiplicationTable(base: number, maxRange: number): MultiplicationRow[] {
  const safeRange = Math.max(1, Math.min(200, Math.floor(maxRange)));
  const rows: MultiplicationRow[] = [];
  for (let i = 1; i <= safeRange; i++) {
    rows.push({
      multiplier: i,
      base,
      product: base * i === 0 ? 0 : base * i, // avoid -0
    });
  }
  return rows;
}

export function formatSignedNumber(n: number): string {
  const normalized = n === 0 ? 0 : n;
  return normalized.toLocaleString('en-US');
}

export function formatTableAsText(base: number, rows: MultiplicationRow[]): string {
  const header = `MULTIPLY — Multiplication Table for ${base}\nRange: 1 to ${rows.length}\n${'─'.repeat(32)}`;
  const lines = rows.map(
    (r) => `${r.base} × ${String(r.multiplier).padStart(2, ' ')} = ${r.product}`
  );
  const sum = rows.reduce((acc, r) => acc + r.product, 0);
  const footer = `${'─'.repeat(32)}\nSum of products: ${sum.toLocaleString('en-US')}\nGenerated with MULTIPLY (Learn • Practice • Master)`;
  return `${header}\n${lines.join('\n')}\n${footer}`;
}

export function getCalculationExplanation(base: number, multiplier: number): {
  headline: string;
  steps: string[];
} {
  const product = base * multiplier === 0 ? 0 : base * multiplier;

  if (base === 0 || multiplier === 0) {
    return {
      headline: `${base} × ${multiplier} = 0 (Zero Property)`,
      steps: [
        'Any integer multiplied by 0 always equals 0.',
        `${base === 0 ? 'Zero groups' : `${base} groups of zero`} produce a total of 0.`,
      ],
    };
  }

  if (base === 1) {
    return {
      headline: `1 × ${multiplier} = ${multiplier} (Identity Property)`,
      steps: [
        'Multiplying any number by 1 leaves its value unchanged.',
        `One single group of ${multiplier} is simply ${multiplier}.`,
      ],
    };
  }

  if (multiplier === 1) {
    return {
      headline: `${base} × 1 = ${base} (Identity Property)`,
      steps: [
        'Multiplying any number by 1 preserves the original number.',
        `One group of ${base} equals ${base}.`,
      ],
    };
  }

  if (base < 0) {
    const absBase = Math.abs(base);
    const absProduct = absBase * multiplier;
    return {
      headline: `${base} × ${multiplier} = ${product}`,
      steps: [
        `Multiply the magnitudes first: ${absBase} × ${multiplier} = ${absProduct.toLocaleString('en-US')}.`,
        `A negative number times a positive number always gives a negative result: -${absProduct.toLocaleString('en-US')}.`,
        `Repeated subtraction: subtracting ${absBase} a total of ${multiplier} times lands at ${product.toLocaleString('en-US')}.`,
      ],
    };
  }

  if (multiplier <= 6) {
    const repeated = Array.from({ length: multiplier }, () => base).join(' + ');
    return {
      headline: `${base} × ${multiplier} = ${product.toLocaleString('en-US')}`,
      steps: [
        `Repeated addition: ${repeated} = ${product.toLocaleString('en-US')}.`,
        `Commutative property: ${base} × ${multiplier} gives the same result as ${multiplier} × ${base}.`,
      ],
    };
  }

  if (multiplier >= 11) {
    const tens = Math.floor(multiplier / 10) * 10;
    const ones = multiplier % 10;
    if (ones > 0) {
      const partA = base * tens;
      const partB = base * ones;
      return {
        headline: `${base} × ${multiplier} = ${product.toLocaleString('en-US')}`,
        steps: [
          `Split ${multiplier} using place value: ${tens} + ${ones}.`,
          `Distribute: (${base} × ${tens}) + (${base} × ${ones}) = ${partA.toLocaleString('en-US')} + ${partB.toLocaleString('en-US')}.`,
          `Combine the partial products: ${product.toLocaleString('en-US')}.`,
        ],
      };
    }
  }

  // Standard 7..10 or clean tens
  const prevProduct = base * (multiplier - 1);
  return {
    headline: `${base} × ${multiplier} = ${product.toLocaleString('en-US')}`,
    steps: [
      `Step from the previous multiple: (${base} × ${multiplier - 1}) + ${base} = ${prevProduct.toLocaleString('en-US')} + ${base} = ${product.toLocaleString('en-US')}.`,
      `Commutative pair: ${multiplier} groups of ${base} equals ${base} groups of ${multiplier}.`,
    ],
  };
}

const SMALL_COUNT_WORDS: Record<number, string> = {
  1: 'once',
  2: 'two times',
  3: 'three times',
  4: 'four times',
  5: 'five times',
  6: 'six times',
  7: 'seven times',
  8: 'eight times',
  9: 'nine times',
  10: 'ten times',
};

export function getInlineRowExplanation(base: number, multiplier: number): string {
  const product = base * multiplier === 0 ? 0 : base * multiplier;
  const timesPhrase = SMALL_COUNT_WORDS[multiplier] ?? `${multiplier} times`;

  if (base === 0) {
    return `0 × ${multiplier} means adding 0 ${timesPhrase} = 0.`;
  }
  if (multiplier === 1) {
    return `${base} × 1 means taking ${base} one time = ${product.toLocaleString('en-US')}.`;
  }
  if (base < 0) {
    return `${base} × ${multiplier} means subtracting ${Math.abs(base).toLocaleString('en-US')} ${timesPhrase} = ${product.toLocaleString('en-US')}.`;
  }
  if (multiplier <= 5) {
    const chain = Array.from({ length: multiplier }, () => base.toLocaleString('en-US')).join(' + ');
    return `${base} × ${multiplier} means adding ${base} ${timesPhrase} (${chain}) = ${product.toLocaleString('en-US')}.`;
  }
  return `${base} × ${multiplier} means adding ${base} ${timesPhrase} = ${product.toLocaleString('en-US')}.`;
}

function isPrimePositive(n: number): boolean {
  if (n <= 1 || !Number.isInteger(n)) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function getPrimeFactorization(n: number): string {
  if (n <= 1) return 'None';
  let remaining = n;
  const factors: string[] = [];

  let count2 = 0;
  while (remaining % 2 === 0) {
    count2++;
    remaining /= 2;
  }
  if (count2 > 0) factors.push(count2 > 1 ? `2^${count2}` : '2');

  for (let d = 3; d * d <= remaining; d += 2) {
    let count = 0;
    while (remaining % d === 0) {
      count++;
      remaining /= d;
    }
    if (count > 0) factors.push(count > 1 ? `${d}^${count}` : `${d}`);
  }

  if (remaining > 1) {
    factors.push(`${remaining}`);
  }

  return factors.join(' × ');
}

function isBigIntPerfectSquare(val: bigint): boolean {
  if (val < 0n) return false;
  if (val === 0n || val === 1n) return true;
  let low = 1n;
  let high = val;
  while (low <= high) {
    const mid = (low + high) >> 1n;
    const sq = mid * mid;
    if (sq === val) return true;
    if (sq < val) low = mid + 1n;
    else high = mid - 1n;
  }
  return false;
}

function isFibonacciNumber(n: number): boolean {
  if (n < 0 || !Number.isSafeInteger(n)) return false;
  const bn = BigInt(n);
  const fiveNSq = 5n * bn * bn;
  return isBigIntPerfectSquare(fiveNSq + 4n) || isBigIntPerfectSquare(fiveNSq - 4n);
}

function isTriangularNumber(n: number): boolean {
  if (n < 1 || !Number.isSafeInteger(n)) return false;
  const bn = BigInt(n);
  return isBigIntPerfectSquare(8n * bn + 1n);
}

function getDivisors(absVal: number): { divisors: number[]; truncated: boolean } {
  if (absVal === 0) return { divisors: [], truncated: false };
  if (absVal > 1_000_000) {
    // Collect small divisors up to 10,000 for large numbers without blocking UI
    const small: number[] = [];
    for (let i = 1; i <= 10_000; i++) {
      if (absVal % i === 0) small.push(i);
    }
    return { divisors: small.slice(0, 18), truncated: true };
  }

  const lows: number[] = [];
  const highs: number[] = [];
  const limit = Math.floor(Math.sqrt(absVal));
  for (let i = 1; i <= limit; i++) {
    if (absVal % i === 0) {
      lows.push(i);
      const pair = absVal / i;
      if (pair !== i) highs.push(pair);
    }
  }
  const all = [...lows, ...highs.reverse()];
  if (all.length > 24) {
    return { divisors: all.slice(0, 24), truncated: true };
  }
  return { divisors: all, truncated: false };
}

export function analyzeNumber(rawValue: number): NumberAnalysis {
  const value = rawValue === 0 ? 0 : Math.trunc(rawValue);
  const absValue = Math.abs(value);
  const parity: 'Even' | 'Odd' = absValue % 2 === 0 ? 'Even' : 'Odd';

  let classification: NumberAnalysis['classification'] = 'Composite';
  let classificationDetail = '';

  if (value === 0) {
    classification = 'Zero';
    classificationDetail =
      'Zero is the additive identity and is neither prime nor composite. Every non-zero integer divides 0.';
  } else if (value === 1) {
    classification = 'Unit';
    classificationDetail =
      '1 is the multiplicative identity (a unit). By modern definition, 1 is neither prime nor composite because it has only one positive divisor.';
  } else if (value < 0) {
    classification = 'Negative Integer';
    const absPrime = isPrimePositive(absValue);
    classificationDetail =
      value === -1
        ? '-1 is the negative unit; multiplying any number by -1 reverses its sign.'
        : absPrime
          ? `${value} is a negative integer whose magnitude (${absValue}) is prime.`
          : `${value} is a negative integer whose magnitude (${absValue}) is composite.`;
  } else if (isPrimePositive(value)) {
    classification = 'Prime';
    classificationDetail = `${value} has exactly two positive divisors: 1 and ${value}.`;
  } else {
    classification = 'Composite';
    classificationDetail = `${value} has more than two positive divisors and can be factored into smaller primes.`;
  }

  const { divisors, truncated } = getDivisors(absValue);
  const primeFactors =
    value === 0
      ? 'Undefined (0 has infinitely many factors)'
      : absValue === 1
        ? 'Empty product (unit)'
        : value < 0
          ? `-1 × ${getPrimeFactorization(absValue)}`
          : getPrimeFactorization(absValue);

  const sqrtFloor = Math.floor(Math.sqrt(absValue));
  const isPerfectSquare = value >= 0 && sqrtFloor * sqrtFloor === value;

  const cbrtRound = Math.round(Math.cbrt(value));
  const isPerfectCube = cbrtRound * cbrtRound * cbrtRound === value;

  const isFibonacci = value >= 0 && isFibonacciNumber(value);
  const isTriangular = value >= 1 && isTriangularNumber(value);
  const digitsStr = String(absValue);
  const isPalindrome = digitsStr.length > 1 && digitsStr === digitsStr.split('').reverse().join('');

  const patterns: string[] = [];

  if (value === 0) {
    patterns.push('Every product in the 0 times table is 0 (0 × n = 0).');
    patterns.push('Zero absorbs any finite factor, making it the fastest mental check in multiplication.');
  } else if (value === 1) {
    patterns.push('Every product equals the multiplier itself (1 × n = n).');
    patterns.push('1 is the starting point of counting and every multiplication table.');
  } else if (value < 0) {
    patterns.push(`Every positive multiple of ${value} is negative, matching -(${absValue} × n).`);
    patterns.push(`Consecutive products decrease by ${absValue} each step on the number line.`);
  } else {
    if (absValue === 2) {
      patterns.push('Multiplying by 2 simply doubles the other number.');
      patterns.push('Every multiple of 2 ends in an even digit: 0, 2, 4, 6, or 8.');
    } else if (absValue === 3) {
      patterns.push('The digits of every multiple of 3 always sum to a multiple of 3.');
      patterns.push('Results alternate strictly between odd and even numbers.');
    } else if (absValue === 4) {
      patterns.push('To multiply by 4 mentally, double the number twice.');
      patterns.push('All multiples of 4 are even, and their last two digits are divisible by 4.');
    } else if (absValue === 5) {
      patterns.push('Every multiple of 5 ends in either 5 (odd step) or 0 (even step).');
      patterns.push('Multiplying by 5 is the same as multiplying by 10 and dividing by 2.');
    } else if (absValue === 6) {
      patterns.push('6 × any even number ends in the exact same last digit (e.g., 6 × 4 = 24, 6 × 8 = 48).');
      patterns.push('Every multiple of 6 is divisible by both 2 and 3.');
    } else if (absValue === 7) {
      patterns.push('The ones digits of 7×1 through 7×10 visit every single digit 0–9 without repeating.');
      patterns.push('7 × n can be split cleanly into (5 × n) + (2 × n) for quick mental math.');
    } else if (absValue === 8) {
      patterns.push('To multiply by 8, double the number three times (× 2 × 2 × 2).');
      patterns.push('The ones digits cycle every five steps: 8, 6, 4, 2, 0.');
    } else if (absValue === 9) {
      patterns.push('For 9 × 1 through 9 × 10, the tens digit rises 0→9 while the ones digit falls 9→0.');
      patterns.push('All multiples of 9 have digits that sum to a multiple of 9.');
    } else if (absValue === 10) {
      patterns.push('Multiplying any integer by 10 shifts its digits one place left and appends a 0.');
    } else if (absValue === 11) {
      patterns.push('For single-digit multipliers 1–9, 11 simply repeats the digit (e.g., 11 × 7 = 77).');
    } else if (absValue === 12) {
      patterns.push('Think of ×12 as (×10) + (×2) — add ten times the number to double the number.');
    } else {
      if (absValue % 10 === 0) {
        patterns.push(`Every multiple of ${value} ends in 0 because ${value} is a multiple of 10.`);
      } else if (absValue % 5 === 0) {
        patterns.push(`Multiples of ${value} alternate endings between 5 and 0.`);
      } else if (parity === 'Even') {
        patterns.push(`Because ${value} is even, every single product in its table is also even.`);
      } else {
        patterns.push(`Because ${value} is odd, products alternate between odd and even values.`);
      }
      patterns.push(`Each step in the table adds ${value} to the previous product.`);
    }
  }

  const specialFacts: string[] = [];
  if (isPerfectSquare && value > 0) {
    specialFacts.push(`Perfect square: ${sqrtFloor} × ${sqrtFloor} = ${value}.`);
  }
  if (isPerfectCube && value !== 0 && Math.abs(value) !== 1) {
    specialFacts.push(`Perfect cube: ${cbrtRound}³ = ${value}.`);
  }
  if (isFibonacci && value > 0) {
    specialFacts.push(`${value} belongs to the Fibonacci sequence.`);
  }
  if (isTriangular && value > 1) {
    const k = (-1 + Math.sqrt(1 + 8 * value)) / 2;
    specialFacts.push(`${value} is the ${k}th triangular number (sum of 1 through ${k}).`);
  }
  if (isPalindrome) {
    specialFacts.push(`${absValue} reads the same forwards and backwards (palindromic digits).`);
  }
  if (value === 2) {
    specialFacts.push('2 is the only even prime number.');
  }
  if (value === 0) {
    specialFacts.push('0 is both a perfect square (0²) and a perfect cube (0³).');
  }
  if (specialFacts.length === 0) {
    specialFacts.push(
      value < 0
        ? `Absolute distance from zero is ${absValue.toLocaleString('en-US')} units.`
        : `Square of ${value} is ${(value * value).toLocaleString('en-US')}.`
    );
  }

  return {
    value,
    absValue,
    parity,
    classification,
    classificationDetail,
    divisors,
    divisorsTruncated: truncated,
    primeFactors,
    isPerfectSquare,
    isPerfectCube,
    isFibonacci,
    isTriangular,
    isPalindrome,
    patterns,
    specialFacts,
  };
}
