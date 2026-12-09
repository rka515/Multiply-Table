import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ACHIEVEMENTS } from './data/achievements';
import { AppSettings, AppView, ChallengeStats, StreakData, ToastMessage, ToastVariant } from './types/multiply';
import { getLocalDateKey } from './utils/dateUtils';
import { formatTableAsText, generateMultiplicationTable } from './utils/mathUtils';
import { soundEngine } from './utils/sound';
import {
  DEFAULT_STATS,
  DEFAULT_STREAK,
  loadChallengeStats,
  loadSettings,
  loadStreakData,
  recordQualifyingPractice,
  saveChallengeStats,
  saveSettings,
  saveStreakData,
} from './utils/storage';
import { AchievementSystem } from './components/AchievementSystem';
import { BackgroundField } from './components/BackgroundField';
import { ChallengeMode } from './components/ChallengeMode';
import { DailyStreak } from './components/DailyStreak';
import { Header } from './components/Header';
import { HeroInput } from './components/HeroInput';
import { MultiplicationTable } from './components/MultiplicationTable';
import { NumberExplosion } from './components/NumberExplosion';
import { NumberPersonality } from './components/NumberPersonality';
import { PosterGenerator } from './components/PosterGenerator';
import { SettingsPanel } from './components/SettingsPanel';
import { ToastNotifications } from './components/ToastNotifications';
import { VisualMultiplication } from './components/VisualMultiplication';

const TODAY_PROGRESS_KEY = 'multiply_today_progress_v1';

function loadTodayCorrectCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(TODAY_PROGRESS_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    if (parsed.date === getLocalDateKey() && typeof parsed.count === 'number' && parsed.count >= 0) {
      return parsed.count;
    }
  } catch {
    // ignore invalid storage
  }
  return 0;
}

function saveTodayCorrectCount(count: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      TODAY_PROGRESS_KEY,
      JSON.stringify({ date: getLocalDateKey(), count })
    );
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeView, setActiveView] = useState<AppView>('explore');
  const [selectedNumber, setSelectedNumber] = useState<number>(7);
  const [tableRange, setTableRange] = useState<number>(10);
  const [explosionActive, setExplosionActive] = useState<boolean>(false);
  const [explosionKey, setExplosionKey] = useState<number>(0);
  const [tableRevealKey, setTableRevealKey] = useState<number>(0);
  const [showUnlockedBanner, setShowUnlockedBanner] = useState<boolean>(false);
  const unlockedTimerRef = React.useRef<number | undefined>(undefined);

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [streak, setStreak] = useState<StreakData>(() => loadStreakData());
  const [challengeStats, setChallengeStats] = useState<ChallengeStats>(() => loadChallengeStats());
  const [todayCorrectCount, setTodayCorrectCount] = useState<number>(() => loadTodayCorrectCount());
  const [recentlyUnlockedIds, setRecentlyUnlockedIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const effectiveAnimations = settings.animationsEnabled && !prefersReducedMotion;
  const todayKey = getLocalDateKey();
  const practicedToday = streak.lastCompletedDate === todayKey;

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastVariant = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const rows = useMemo(
    () => generateMultiplicationTable(selectedNumber, tableRange),
    [selectedNumber, tableRange]
  );

  const triggerUnlockedCelebration = useCallback(() => {
    soundEngine.tableUnlocked(settings.soundEnabled);
    setShowUnlockedBanner(true);
    if (unlockedTimerRef.current !== undefined) {
      window.clearTimeout(unlockedTimerRef.current);
    }
    unlockedTimerRef.current = window.setTimeout(() => {
      setShowUnlockedBanner(false);
    }, 2800);
  }, [settings.soundEnabled]);

  const handleGenerateTable = useCallback(
    (nextNumber: number) => {
      const normalized = nextNumber === 0 ? 0 : Math.trunc(nextNumber);
      setSelectedNumber(normalized);
      setShowUnlockedBanner(false);
      setTableRevealKey((k) => k + 1);
      soundEngine.generate(settings.soundEnabled);
      if (effectiveAnimations) {
        setExplosionKey((k) => k + 1);
        setExplosionActive(true);
      } else {
        setExplosionActive(false);
        triggerUnlockedCelebration();
      }
    },
    [effectiveAnimations, settings.soundEnabled, triggerUnlockedCelebration]
  );

  const handleReplayAnimation = useCallback(() => {
    setShowUnlockedBanner(false);
    setTableRevealKey((k) => k + 1);
    if (effectiveAnimations) {
      soundEngine.generate(settings.soundEnabled);
      setExplosionKey((k) => k + 1);
      setExplosionActive(true);
    } else {
      triggerUnlockedCelebration();
      addToast('Animations disabled', 'Enable animations in Settings to view Number Explosion.', 'info');
    }
  }, [effectiveAnimations, settings.soundEnabled, triggerUnlockedCelebration, addToast]);

  const handleRandomNumber = useCallback(() => {
    // Generate an interesting integer between -20 and 99 (avoiding immediate repeat)
    let candidate = selectedNumber;
    while (candidate === selectedNumber) {
      const poolChoice = Math.random();
      if (poolChoice < 0.18) {
        candidate = -(Math.floor(Math.random() * 15) + 1);
      } else {
        candidate = Math.floor(Math.random() * 50) + 2;
      }
    }
    handleGenerateTable(candidate);
  }, [selectedNumber, handleGenerateTable]);

  const handleClear = useCallback(() => {
    soundEngine.click(settings.soundEnabled);
    setExplosionActive(false);
    setSelectedNumber(1);
    setTableRange(10);
  }, [settings.soundEnabled]);

  const handleStepNumber = useCallback(
    (delta: number) => {
      soundEngine.click(settings.soundEnabled);
      setExplosionActive(false);
      setSelectedNumber((prev) => prev + delta);
    },
    [settings.soundEnabled]
  );

  const handleCopyTable = useCallback(async () => {
    soundEngine.click(settings.soundEnabled);
    const text = formatTableAsText(selectedNumber, rows);
    try {
      await navigator.clipboard.writeText(text);
      addToast('Table copied', `Copied ${selectedNumber} × 1–${rows.length} to clipboard.`);
    } catch {
      addToast('Copy unavailable', 'Clipboard access was blocked by the browser.', 'warning');
    }
  }, [selectedNumber, rows, settings.soundEnabled, addToast]);

  const handleDownloadTxt = useCallback(() => {
    soundEngine.click(settings.soundEnabled);
    const text = formatTableAsText(selectedNumber, rows);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `multiply-table-${selectedNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast('TXT downloaded', `Saved multiply-table-${selectedNumber}.txt`);
  }, [selectedNumber, rows, settings.soundEnabled, addToast]);

  const handleRecordAnswer = useCallback(
    (isCorrect: boolean, currentAnswerStreak: number) => {
      if (!isCorrect) return;

      setChallengeStats((prev) => {
        const next: ChallengeStats = {
          ...prev,
          bestAnswerStreak: Math.max(prev.bestAnswerStreak, currentAnswerStreak),
        };
        saveChallengeStats(next);
        return next;
      });

      const nextTodayCount = todayCorrectCount + 1;
      setTodayCorrectCount(nextTodayCount);
      saveTodayCorrectCount(nextTodayCount);

      if (nextTodayCount >= 5 && streak.lastCompletedDate !== getLocalDateKey()) {
        const result = recordQualifyingPractice(streak);
        if (result.earnedToday) {
          setStreak(result.updated);
          if (result.newlyUnlocked.length > 0) {
            setRecentlyUnlockedIds((prev) => [...prev, ...result.newlyUnlocked]);
            soundEngine.achievement(settings.soundEnabled);
            const unlockedNames = ACHIEVEMENTS.filter((a) =>
              result.newlyUnlocked.includes(a.id)
            )
              .map((a) => a.title)
              .join(', ');
            addToast(
              `Milestone unlocked: ${unlockedNames}`,
              `Your daily streak is now ${result.updated.currentStreak} day${
                result.updated.currentStreak === 1 ? '' : 's'
              }!`,
              'achievement'
            );
          } else {
            soundEngine.achievement(settings.soundEnabled);
            addToast(
              `${result.updated.currentStreak} Day Streak Earned!`,
              "Today's qualifying practice is complete."
            );
          }
        }
      }
    },
    [todayCorrectCount, streak, settings.soundEnabled, addToast]
  );

  const handleCompleteSession = useCallback(
    (results: { totalQuestions: number; correctCount: number; bestAnswerStreak: number }) => {
      setChallengeStats((prev) => {
        const updated: ChallengeStats = {
          totalSessions: prev.totalSessions + 1,
          totalQuestions: prev.totalQuestions + results.totalQuestions,
          totalCorrect: prev.totalCorrect + results.correctCount,
          bestAnswerStreak: Math.max(prev.bestAnswerStreak, results.bestAnswerStreak),
          lastPlayedDate: getLocalDateKey(),
        };
        saveChallengeStats(updated);
        return updated;
      });
    },
    []
  );

  const handleToggleSound = useCallback(() => {
    setSettings((prev) => {
      const nextSound = !prev.soundEnabled;
      if (nextSound) {
        soundEngine.click(true);
      }
      return { ...prev, soundEnabled: nextSound };
    });
  }, []);

  const handleToggleAnimations = useCallback(() => {
    setSettings((prev) => {
      const nextAnim = !prev.animationsEnabled;
      soundEngine.click(prev.soundEnabled);
      if (!nextAnim) setExplosionActive(false);
      return { ...prev, animationsEnabled: nextAnim };
    });
  }, []);

  const handleResetStreak = useCallback(() => {
    soundEngine.click(settings.soundEnabled);
    setStreak(DEFAULT_STREAK);
    saveStreakData(DEFAULT_STREAK);
    setTodayCorrectCount(0);
    saveTodayCorrectCount(0);
    setRecentlyUnlockedIds([]);
    addToast('Streak reset', 'Your daily streak and milestone progress have been cleared.', 'info');
  }, [settings.soundEnabled, addToast]);

  const handleResetStats = useCallback(() => {
    soundEngine.click(settings.soundEnabled);
    setChallengeStats(DEFAULT_STATS);
    saveChallengeStats(DEFAULT_STATS);
    addToast('Statistics reset', 'Challenge Mode lifetime statistics have been cleared.', 'info');
  }, [settings.soundEnabled, addToast]);

  const handleChangeView = useCallback(
    (view: AppView) => {
      soundEngine.click(settings.soundEnabled);
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: effectiveAnimations ? 'smooth' : 'auto' });
    },
    [settings.soundEnabled, effectiveAnimations]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1210] text-[#E8F0E9] relative">
      <BackgroundField animationsEnabled={effectiveAnimations} />

      <Header
        activeView={activeView}
        onChangeView={handleChangeView}
        currentStreak={streak.currentStreak}
        practicedToday={practicedToday}
        soundEnabled={settings.soundEnabled}
        onToggleSound={handleToggleSound}
        animationsEnabled={effectiveAnimations}
      />

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-2.5 sm:px-6 pb-16">
        <AnimatePresence mode="wait">
          {activeView === 'explore' && (
            <motion.div
              key="view-explore"
              initial={effectiveAnimations ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveAnimations ? { opacity: 0, y: -6 } : undefined}
              transition={{ duration: 0.22 }}
              className="space-y-2 sm:space-y-4"
            >
              <HeroInput
                selectedNumber={selectedNumber}
                onGenerate={handleGenerateTable}
                onRandom={handleRandomNumber}
                onClear={handleClear}
                animationsEnabled={effectiveAnimations}
              />

              <NumberExplosion
                active={explosionActive}
                explosionKey={explosionKey}
                baseNumber={selectedNumber}
                rows={rows}
                onTableUnlocked={triggerUnlockedCelebration}
                onComplete={() => setExplosionActive(false)}
                onSkip={() => {
                  soundEngine.click(settings.soundEnabled);
                  setExplosionActive(false);
                }}
                onReplay={handleReplayAnimation}
                animationsEnabled={effectiveAnimations}
              />

              <MultiplicationTable
                selectedNumber={selectedNumber}
                range={tableRange}
                rows={rows}
                revealKey={tableRevealKey}
                showUnlockedBanner={showUnlockedBanner}
                onChangeRange={(next) => {
                  soundEngine.click(settings.soundEnabled);
                  setTableRange(next);
                }}
                onStepNumber={handleStepNumber}
                onReplayAnimation={handleReplayAnimation}
                onCopyTable={handleCopyTable}
                onDownloadTxt={handleDownloadTxt}
                onOpenPoster={() => handleChangeView('poster')}
                onOpenVisual={() => handleChangeView('visual')}
                animationsEnabled={effectiveAnimations}
              />

              <DailyStreak
                streak={streak}
                practicedToday={practicedToday}
                todayQualifyingCount={todayCorrectCount}
                onStartPractice={() => handleChangeView('challenge')}
                animationsEnabled={effectiveAnimations}
              />

              <AchievementSystem
                unlockedIds={streak.unlockedAchievements}
                currentStreak={streak.currentStreak}
                bestStreak={streak.bestStreak}
                recentlyUnlockedIds={recentlyUnlockedIds}
                onDismissCelebration={() => setRecentlyUnlockedIds([])}
                animationsEnabled={effectiveAnimations}
              />

              <NumberPersonality selectedNumber={selectedNumber} />
            </motion.div>
          )}

          {activeView === 'visual' && (
            <motion.div
              key="view-visual"
              initial={effectiveAnimations ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveAnimations ? { opacity: 0, y: -6 } : undefined}
              transition={{ duration: 0.22 }}
              className="pt-8 space-y-6"
            >
              <VisualMultiplication
                selectedNumber={selectedNumber}
                animationsEnabled={effectiveAnimations}
              />
              <NumberPersonality selectedNumber={selectedNumber} />
            </motion.div>
          )}

          {activeView === 'challenge' && (
            <motion.div
              key="view-challenge"
              initial={effectiveAnimations ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveAnimations ? { opacity: 0, y: -6 } : undefined}
              transition={{ duration: 0.22 }}
              className="pt-8 space-y-6"
            >
              <DailyStreak
                streak={streak}
                practicedToday={practicedToday}
                todayQualifyingCount={todayCorrectCount}
                animationsEnabled={effectiveAnimations}
              />

              <ChallengeMode
                practicedToday={practicedToday}
                todayQualifyingCount={todayCorrectCount}
                stats={challengeStats}
                onRecordAnswer={handleRecordAnswer}
                onCompleteSession={handleCompleteSession}
                onPlaySound={(type) => {
                  if (type === 'click') soundEngine.click(settings.soundEnabled);
                  else if (type === 'correct') soundEngine.correct(settings.soundEnabled);
                  else soundEngine.incorrect(settings.soundEnabled);
                }}
                animationsEnabled={effectiveAnimations}
              />

              <AchievementSystem
                unlockedIds={streak.unlockedAchievements}
                currentStreak={streak.currentStreak}
                bestStreak={streak.bestStreak}
                recentlyUnlockedIds={recentlyUnlockedIds}
                onDismissCelebration={() => setRecentlyUnlockedIds([])}
                animationsEnabled={effectiveAnimations}
              />
            </motion.div>
          )}

          {activeView === 'poster' && (
            <motion.div
              key="view-poster"
              initial={effectiveAnimations ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveAnimations ? { opacity: 0, y: -6 } : undefined}
              transition={{ duration: 0.22 }}
              className="pt-8 space-y-6"
            >
              <PosterGenerator
                selectedNumber={selectedNumber}
                rows={rows}
                onCopyText={handleCopyTable}
                onNotify={(title, desc) => addToast(title, desc)}
                onPlaySound={() => soundEngine.click(settings.soundEnabled)}
              />
            </motion.div>
          )}

          {activeView === 'settings' && (
            <motion.div
              key="view-settings"
              initial={effectiveAnimations ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveAnimations ? { opacity: 0, y: -6 } : undefined}
              transition={{ duration: 0.22 }}
              className="pt-8"
            >
              <SettingsPanel
                settings={settings}
                systemReducedMotion={prefersReducedMotion}
                onToggleAnimations={handleToggleAnimations}
                onToggleSound={handleToggleSound}
                onResetStreak={handleResetStreak}
                onResetStats={handleResetStats}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-[#A4B3A7]/12 bg-[#0B1210]/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A4B3A7]">
          <span>MULTIPLY — Learn • Practice • Master</span>
          <span>All calculations and progress stored locally in your browser.</span>
        </div>
      </footer>

      <ToastNotifications
        toasts={toasts}
        onDismiss={dismissToast}
        animationsEnabled={effectiveAnimations}
      />
    </div>
  );
}
