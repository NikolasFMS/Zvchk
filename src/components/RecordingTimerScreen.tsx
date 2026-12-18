import React, {useEffect, useRef, useState} from 'react';
import {ArrowRight, Play, RotateCcw, Volume2} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {getT} from '../data/i18n';
import {ConfirmModal} from './ConfirmModal';
import {feedback} from '../utils/audioHaptics';

interface RecordingTimerScreenProps {
  language: Language;
  match: ActiveMatch;
  onProceedToGuessing: () => void;
}

export const RecordingTimerScreen: React.FC<RecordingTimerScreenProps> = ({
  language,
  match,
  onProceedToGuessing,
}) => {
  const t = getT(language);
  const durationMs = match.config.timerSeconds * 1000;

  const [status, setStatus] = useState<'ready' | 'running' | 'finished'>('ready');
  const [remainingMs, setRemainingMs] = useState<number>(durationMs);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const rafRef = useRef<number | null>(null);
  const endTimeRef = useRef<number>(0);
  const lastWholeSecRef = useRef<number>(match.config.timerSeconds);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startTimer = () => {
    if (status === 'running') return;
    setStatus('running');
    feedback.timerStart();
    endTimeRef.current = performance.now() + durationMs;
    lastWholeSecRef.current = match.config.timerSeconds;

    const tick = (now: number) => {
      const left = Math.max(0, endTimeRef.current - now);
      setRemainingMs(left);

      const wholeSec = Math.ceil(left / 1000);
      if (wholeSec < lastWholeSecRef.current && wholeSec > 0) {
        lastWholeSecRef.current = wholeSec;
        if (wholeSec <= 3) {
          feedback.timerTick(true);
        } else if (wholeSec === Math.ceil(match.config.timerSeconds / 2)) {
          feedback.timerTick(false);
        }
      }

      if (left <= 0) {
        setStatus('finished');
        feedback.timerStop();
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const resetTimer = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setStatus('ready');
    setRemainingMs(durationMs);
    lastWholeSecRef.current = match.config.timerSeconds;
    setShowResetConfirm(false);
    feedback.tap();
  };

  const progress = Math.max(0, Math.min(1, remainingMs / durationMs));
  const secondsDisplay = (remainingMs / 1000).toFixed(1);
  const isUrgent = status === 'running' && remainingMs <= 3500;

  const radius = 94;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const funnyReminder =
    match.config.funnyMode === 'whos_talking'
      ? t.funnyReminderWhosTalking
      : match.config.funnyMode === 'intermittent'
        ? t.funnyReminderIntermittent
        : null;

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-display text-2xl font-black text-[#142B47] dark:text-[#F4F7FB]">
          {status === 'finished' ? t.timerFinishedTitle : t.timerScreenTitle}
        </h1>
        <p className="mt-1 text-xs font-semibold text-[#5A718B] dark:text-[#96AFCB]">
          {status === 'ready'
            ? t.timerReadyHint
            : status === 'running'
              ? t.timerRunningHint
              : t.timerFinishedHint}
        </p>

        {funnyReminder && (
          <div className="mt-2.5 rounded-2xl bg-[#E8A025]/15 dark:bg-[#E8A025]/20 px-3.5 py-2 text-xs font-bold text-[#9C6607] dark:text-[#FAD07A]">
            {funnyReminder}
          </div>
        )}
      </div>

      {/* Central Acoustic Ring Visualizer */}
      <section className="flex flex-1 flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* Concentric pulsing rings while recording */}
          {status === 'running' && (
            <>
              <div
                className={`animate-pulse-ring absolute h-[220px] w-[220px] rounded-full border-2 ${
                  isUrgent ? 'border-[#DC3D2E]' : 'border-[#EB5E3C]'
                }`}
              />
              <div
                style={{animationDelay: '450ms'}}
                className="animate-pulse-ring absolute h-[220px] w-[220px] rounded-full border-2 border-[#4B93D4]"
              />
            </>
          )}

          <svg className="h-[224px] w-[224px] -rotate-90" viewBox="0 0 224 224" aria-hidden="true">
            <circle
              cx="112"
              cy="112"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              className="text-[#E5EDF6] dark:text-[#192F49]"
            />
            <circle
              cx="112"
              cy="112"
              r={radius}
              stroke={
                status === 'finished' ? '#2C9C79' : isUrgent ? '#DC3D2E' : '#EB5E3C'
              }
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          <div
            className={`absolute flex h-[176px] w-[176px] flex-col items-center justify-center rounded-full bg-white dark:bg-[#14263D] shadow-lg border border-[#142B47]/8 dark:border-white/10 ${
              status === 'finished' ? 'animate-pop' : ''
            }`}
          >
            <span
              className={`font-mono-num text-5xl font-bold tracking-tight ${
                status === 'finished'
                  ? 'text-[#2C9C79]'
                  : isUrgent
                    ? 'text-[#DC3D2E]'
                    : 'text-[#142B47] dark:text-white'
              }`}
            >
              {secondsDisplay}
            </span>
            <span className="mt-1 text-xs font-bold text-[#6A8099] dark:text-[#91AAC6]">
              {t.sec}
            </span>

            {/* Animated audio equalizer bars */}
            <div className="mt-3 flex h-5 items-center gap-1" aria-hidden="true">
              {[0, 140, 280, 90, 220, 340, 110].map((delay, idx) => (
                <span
                  key={idx}
                  style={{
                    animationDelay: `${delay}ms`,
                    animationPlayState: status === 'running' ? 'running' : 'paused',
                  }}
                  className={`w-1 rounded-full transition-all ${
                    status === 'running'
                      ? 'animate-wave-bar h-5 bg-[#EB5E3C]'
                      : 'h-1.5 bg-[#CBD6E2] dark:bg-[#2A4361]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {match.directorIndex !== null && (
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#4B93D4] dark:text-[#74BAF6]">
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>{t.directorListeningNote}</span>
          </div>
        )}
      </section>

      {/* Bottom Controls */}
      <div className="space-y-2.5">
        {status === 'ready' && (
          <button
            type="button"
            onClick={startTimer}
            className="flex w-full min-h-[58px] items-center justify-center gap-2.5 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 py-4 font-display text-lg font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current" />
            {t.startTimer}
          </button>
        )}

        {status === 'running' && (
          <button
            type="button"
            onClick={() => {
              feedback.tap();
              setShowResetConfirm(true);
            }}
            className="flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#E8EEF6] dark:bg-[#192F49] px-6 py-3.5 font-display text-sm font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-[0.97] transition-transform cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {t.resetTimer}
          </button>
        )}

        {status === 'finished' && (
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                feedback.tap();
                setShowResetConfirm(true);
              }}
              className="flex min-h-[56px] items-center justify-center gap-1.5 rounded-2xl bg-[#E8EEF6] dark:bg-[#192F49] px-3 font-display text-sm font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-[0.97] transition-transform cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              {t.resetTimer}
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.softPop();
                onProceedToGuessing();
              }}
              className="col-span-2 flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#2C9C79] hover:bg-[#248668] px-5 font-display text-base font-extrabold text-white shadow-lg shadow-[#2C9C79]/25 active:scale-[0.97] transition-transform cursor-pointer"
            >
              <span>{t.toGuessing}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        open={showResetConfirm}
        title={t.confirmResetTimerTitle}
        body={t.confirmResetTimerBody}
        confirmLabel={t.confirmResetTimerAction}
        cancelLabel={t.cancel}
        onConfirm={resetTimer}
        onCancel={() => setShowResetConfirm(false)}
      />
    </main>
  );
};
