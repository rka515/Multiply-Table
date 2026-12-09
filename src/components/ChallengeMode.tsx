import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { ChallengeDifficulty, ChallengeStats } from '../types/multiply';

interface QuizQuestion {
  a: number;
  b: number;
  answer: number;
}

interface ChallengeModeProps {
  practicedToday: boolean;
  todayQualifyingCount: number;
  stats: ChallengeStats;
  onRecordAnswer: (isCorrect: boolean, currentAnswerStreak: number) => void;
  onCompleteSession: (results: {
    totalQuestions: number;
    correctCount: number;
    bestAnswerStreak: number;
  }) => void;
  onPlaySound: (type: 'click' | 'correct' | 'incorrect') => void;
  animationsEnabled: boolean;
}

const QUESTIONS_PER_SESSION = 10;

const DIFFICULTY_CONFIG: Record<
  ChallengeDifficulty,
  { label: string; min: number; max: number; description: string }
> = {
  easy: { label: 'Easy (1–5)', min: 1, max: 5, description: 'Foundational facts from 1 to 5' },
  medium: { label: 'Medium (1–10)', min: 1, max: 10, description: 'Classic 10×10 mastery' },
  hard: { label: 'Hard (1–20)', min: 1, max: 20, description: 'Advanced two-digit mental math' },
};

function generateQuestions(difficulty: ChallengeDifficulty): QuizQuestion[] {
  const { min, max } = DIFFICULTY_CONFIG[difficulty];
  const questions: QuizQuestion[] = [];
  let prevKey = '';

  for (let i = 0; i < QUESTIONS_PER_SESSION; i++) {
    let a = min;
    let b = min;
    let attempts = 0;
    do {
      a = Math.floor(Math.random() * (max - min + 1)) + min;
      b = Math.floor(Math.random() * (max - min + 1)) + min;
      attempts++;
    } while (`${a}x${b}` === prevKey && attempts < 8);
    prevKey = `${a}x${b}`;
    questions.push({ a, b, answer: a * b });
  }
  return questions;
}

export const ChallengeMode: React.FC<ChallengeModeProps> = ({
  practicedToday,
  todayQualifyingCount,
  stats,
  onRecordAnswer,
  onCompleteSession,
  onPlaySound,
  animationsEnabled,
}) => {
  const [difficulty, setDifficulty] = useState<ChallengeDifficulty>('medium');
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => generateQuestions('medium'));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    expected: number;
    submitted: number;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [answerStreak, setAnswerStreak] = useState(0);
  const [bestSessionStreak, setBestSessionStreak] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isCompleted && !feedback) {
      inputRef.current?.focus();
    }
  }, [currentIndex, isCompleted, feedback]);

  const startNewSession = (nextDifficulty: ChallengeDifficulty = difficulty) => {
    onPlaySound('click');
    setDifficulty(nextDifficulty);
    setQuestions(generateQuestions(nextDifficulty));
    setCurrentIndex(0);
    setAnswerInput('');
    setFeedback(null);
    setCorrectCount(0);
    setScore(0);
    setAnswerStreak(0);
    setBestSessionStreak(0);
    setIsCompleted(false);
  };

  const currentQuestion = questions[currentIndex];

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback || isCompleted) return;

    const trimmed = answerInput.trim();
    if (trimmed === '' || trimmed === '-') return;
    const numericAnswer = Number(trimmed);
    if (!Number.isInteger(numericAnswer)) return;

    const isCorrect = numericAnswer === currentQuestion.answer;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    const nextStreak = isCorrect ? answerStreak + 1 : 0;
    const nextBestStreak = Math.max(bestSessionStreak, nextStreak);
    const pointsEarned = isCorrect ? 10 + Math.min(nextStreak - 1, 5) * 2 : 0;

    setFeedback({
      isCorrect,
      expected: currentQuestion.answer,
      submitted: numericAnswer,
    });
    setCorrectCount(nextCorrect);
    setAnswerStreak(nextStreak);
    setBestSessionStreak(nextBestStreak);
    setScore((prev) => prev + pointsEarned);

    onPlaySound(isCorrect ? 'correct' : 'incorrect');
    onRecordAnswer(isCorrect, nextStreak);
  };

  const handleNextQuestion = () => {
    onPlaySound('click');
    if (currentIndex + 1 >= QUESTIONS_PER_SESSION) {
      setIsCompleted(true);
      onCompleteSession({
        totalQuestions: QUESTIONS_PER_SESSION,
        correctCount,
        bestAnswerStreak: bestSessionStreak,
      });
    } else {
      setCurrentIndex((i) => i + 1);
      setAnswerInput('');
      setFeedback(null);
    }
  };

  const accuracyPct = Math.round((correctCount / QUESTIONS_PER_SESSION) * 100);
  const progressPct = isCompleted
    ? 100
    : Math.round(((currentIndex + (feedback ? 1 : 0)) / QUESTIONS_PER_SESSION) * 100);

  const lifetimeAccuracy =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

  return (
    <section aria-labelledby="challenge-heading" className="surface-card rounded-2xl p-5 sm:p-7">
      {/* Header & Difficulty Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#A4B3A7]/12">
        <div>
          <h2
            id="challenge-heading"
            className="font-display font-bold text-2xl text-[#E8F0E9] flex items-center gap-2.5"
          >
            <Target className="w-5 h-5 text-[#B6F36A]" aria-hidden="true" />
            Challenge Mode
          </h2>
          <p className="text-xs sm:text-sm text-[#A4B3A7] mt-1">
            Answer 5 or more questions correctly to qualify for today&apos;s daily streak.
          </p>
        </div>

        <div
          role="group"
          aria-label="Difficulty level"
          className="inline-flex flex-wrap items-center rounded-xl bg-[#0B1210] border border-[#A4B3A7]/18 p-1 gap-1 self-start lg:self-auto"
        >
          {(Object.keys(DIFFICULTY_CONFIG) as ChallengeDifficulty[]).map((key) => {
            const active = difficulty === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => startNewSession(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#B6F36A] text-[#0B1210]'
                    : 'text-[#A4B3A7] hover:text-[#E8F0E9]'
                }`}
              >
                {DIFFICULTY_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-[#A4B3A7]/12">
        <div>
          <span className="text-xs text-[#A4B3A7]">Score</span>
          <p className="font-mono text-lg font-bold tabular-nums text-[#B6F36A] mt-0.5">
            {score} pts
          </p>
        </div>
        <div>
          <span className="text-xs text-[#A4B3A7]">Correct Answers</span>
          <p className="font-mono text-lg font-bold tabular-nums text-[#E8F0E9] mt-0.5">
            {correctCount} / {QUESTIONS_PER_SESSION}
          </p>
        </div>
        <div>
          <span className="text-xs text-[#A4B3A7]">Answer Streak</span>
          <p className="font-mono text-lg font-bold tabular-nums text-[#36C98F] mt-0.5">
            {answerStreak} in a row
          </p>
        </div>
        <div>
          <span className="text-xs text-[#A4B3A7]">Daily Streak Goal</span>
          <p className="font-mono text-sm font-semibold tabular-nums text-[#E8F0E9] mt-1">
            {practicedToday ? (
              <span className="text-[#B6F36A]">Earned today</span>
            ) : (
              `${Math.min(5, todayQualifyingCount)} / 5 qualified`
            )}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-[#A4B3A7] mb-1.5 tabular-nums">
          <span>
            {isCompleted
              ? 'Session Complete'
              : `Question ${currentIndex + 1} of ${QUESTIONS_PER_SESSION}`}
          </span>
          <span className="font-mono">{progressPct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#0B1210] overflow-hidden">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: animationsEnabled ? 0.25 : 0.05, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-[#36C98F] to-[#B6F36A]"
          />
        </div>
      </div>

      {/* Quiz Stage or Result Screen */}
      <AnimatePresence mode="wait">
        {!isCompleted ? (
          <motion.div
            key={`q-${currentIndex}`}
            initial={animationsEnabled ? { opacity: 0, y: 12 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={animationsEnabled ? { opacity: 0, y: -10 } : undefined}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 rounded-2xl bg-[#0B1210]/90 border border-[#A4B3A7]/15 p-6 sm:p-10 text-center"
          >
            <p className="text-xs font-medium text-[#A4B3A7] mb-2">
              {DIFFICULTY_CONFIG[difficulty].description}
            </p>
            <div className="font-mono text-4xl sm:text-6xl font-bold tabular-nums text-[#E8F0E9] my-4">
              <span>{currentQuestion.a}</span>{' '}
              <span className="text-[#36C98F]">×</span>{' '}
              <span>{currentQuestion.b}</span>{' '}
              <span className="text-[#A4B3A7]">=</span>{' '}
              <span className="text-[#B6F36A]">
                {feedback ? currentQuestion.answer : '?'}
              </span>
            </div>

            <form
              onSubmit={handleSubmitAnswer}
              className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md mx-auto"
            >
              <label htmlFor="challenge-answer-input" className="sr-only">
                Enter your multiplication answer
              </label>
              <input
                ref={inputRef}
                id="challenge-answer-input"
                type="text"
                inputMode="numeric"
                disabled={Boolean(feedback)}
                value={answerInput}
                onChange={(e) => {
                  if (/^-?\d{0,6}$/.test(e.target.value)) {
                    setAnswerInput(e.target.value);
                  }
                }}
                placeholder="Your answer"
                className="flex-1 h-12 px-4 rounded-xl bg-[#17251D] border border-[#A4B3A7]/25 focus:border-[#B6F36A] focus:outline-none text-center font-mono text-xl font-bold tabular-nums text-[#E8F0E9] placeholder:text-sm placeholder:font-sans placeholder:font-normal placeholder:text-[#A4B3A7]/50 disabled:opacity-60"
              />

              {!feedback ? (
                <motion.button
                  type="submit"
                  whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
                  className="btn-lime-gloss h-12 px-6 rounded-xl font-display font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  Submit Answer
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
                  onClick={handleNextQuestion}
                  className="btn-lime-gloss h-12 px-6 rounded-xl font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {currentIndex + 1 >= QUESTIONS_PER_SESSION ? 'See Results' : 'Next Question'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              )}
            </form>

            {/* Instant Feedback */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={animationsEnabled ? { opacity: 0, y: 8, scale: 0.97 } : false}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  role="status"
                  className={`mt-5 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm font-medium ${
                    feedback.isCorrect
                      ? 'bg-[#36C98F]/14 border-[#36C98F]/45 text-[#B6F36A]'
                      : 'bg-amber-400/10 border-amber-400/35 text-amber-200'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        Correct! {currentQuestion.a} × {currentQuestion.b} = {feedback.expected}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        You answered {feedback.submitted}. {currentQuestion.a} × {currentQuestion.b}{' '}
                        = {feedback.expected}
                      </span>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="challenge-results"
            initial={animationsEnabled ? { opacity: 0, scale: 0.96, y: 12 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 rounded-2xl bg-[#0B1210]/90 border border-[#36C98F]/35 p-6 sm:p-8 text-center"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#B6F36A]/16 border border-[#B6F36A]/45 flex items-center justify-center text-[#B6F36A] mb-4">
              <Award className="w-7 h-7" aria-hidden="true" />
            </div>

            <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#E8F0E9]">
              {accuracyPct >= 90
                ? 'Outstanding Mastery!'
                : accuracyPct >= 70
                  ? 'Strong Practice Session!'
                  : accuracyPct >= 50
                    ? 'Solid Progress — Keep Going!'
                    : 'Great Warm-Up — Try Another Round!'}
            </h3>
            <p className="text-sm text-[#A4B3A7] mt-1.5 max-w-md mx-auto">
              {practicedToday
                ? "Today's daily streak is secured. Every extra round sharpens your recall speed."
                : 'Reach 5 or more correct answers in a round to lock in today’s daily streak.'}
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left max-w-2xl mx-auto">
              <div className="rounded-xl bg-[#17251D] border border-[#A4B3A7]/12 p-4">
                <span className="text-xs text-[#A4B3A7]">Questions</span>
                <p className="font-mono text-xl font-bold tabular-nums text-[#E8F0E9] mt-1">
                  {QUESTIONS_PER_SESSION}
                </p>
              </div>
              <div className="rounded-xl bg-[#17251D] border border-[#A4B3A7]/12 p-4">
                <span className="text-xs text-[#A4B3A7]">Correct</span>
                <p className="font-mono text-xl font-bold tabular-nums text-[#B6F36A] mt-1">
                  {correctCount}
                </p>
              </div>
              <div className="rounded-xl bg-[#17251D] border border-[#A4B3A7]/12 p-4">
                <span className="text-xs text-[#A4B3A7]">Accuracy</span>
                <p className="font-mono text-xl font-bold tabular-nums text-[#36C98F] mt-1">
                  {accuracyPct}%
                </p>
              </div>
              <div className="rounded-xl bg-[#17251D] border border-[#A4B3A7]/12 p-4">
                <span className="text-xs text-[#A4B3A7]">Best Streak</span>
                <p className="font-mono text-xl font-bold tabular-nums text-[#E8F0E9] mt-1">
                  {bestSessionStreak}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startNewSession(difficulty)}
                className="btn-lime-gloss inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Play Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lifetime Practice Summary */}
      <div className="mt-5 pt-4 border-t border-[#A4B3A7]/12 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A4B3A7]">
        <div className="flex items-center gap-2">
          <Flame className="w-3.5 h-3.5 text-[#36C98F]" aria-hidden="true" />
          <span>
            Lifetime stats: {stats.totalSessions} sessions · {stats.totalCorrect}/
            {stats.totalQuestions} correct ({lifetimeAccuracy}% accuracy)
          </span>
        </div>
        <span className="font-mono tabular-nums">
          All-time answer streak: {stats.bestAnswerStreak}
        </span>
      </div>
    </section>
  );
};
