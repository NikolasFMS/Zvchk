import React, {useEffect, useRef, useState} from 'react';
import {ArrowRight, Check, Fingerprint, HeartCrack, ShieldAlert, Star} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {NUMBERED_TOKENS, PLAYER_COLORS} from '../data/cards';
import {getT} from '../data/i18n';
import {feedback} from '../utils/audioHaptics';

interface SecretAssignScreenProps {
  language: Language;
  match: ActiveMatch;
  onMarkRevealed: (assignIndex: number) => void;
  onNextActor: () => void;
}

const HOLD_DURATION_MS = 420;

export const SecretAssignScreen: React.FC<SecretAssignScreenProps> = ({
  language,
  match,
  onMarkRevealed,
  onNextActor,
}) => {
  const t = getT(language);
  const assignIdx = match.currentAssignIndex;
  const assignment = match.assignments[assignIdx];
  const player = match.players.find((p) => p.id === assignment?.playerId);
  const totalActors = match.assignments.length;
  const isLastActor = assignIdx >= totalActors - 1;

  const [holdProgress, setHoldProgress] = useState(0); // 0..1
  const [isHolding, setIsHolding] = useState(false);
  const [isSecretOpen, setIsSecretOpen] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Cleanly reset hold state when switching to the next player
  useEffect(() => {
    setHoldProgress(0);
    setIsHolding(false);
    setIsSecretOpen(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [assignIdx]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  if (!assignment || !player) return null;

  const color = PLAYER_COLORS[player.colorIndex % PLAYER_COLORS.length];

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }
    if (isHolding) return;
    setIsHolding(true);
    feedback.holdStart();
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        setIsSecretOpen(true);
        feedback.holdReveal();
        if (!assignment.revealed) {
          onMarkRevealed(assignIdx);
        }
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const endHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    setIsSecretOpen(false);
    setHoldProgress(0);
  };

  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - holdProgress);

  return (
    <main className="animate-screen-enter relative mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe select-none-touch">
      {/* Progress Dots */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold text-[#5E748E] dark:text-[#96AFCB]">
          <span>{t.passPhoneTo}</span>
          <span className="font-mono-num">
            {assignIdx + 1} / {totalActors}
          </span>
        </div>
        <div className="mt-2 flex gap-1.5">
          {match.assignments.map((a, idx) => (
            <div
              key={a.playerId}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx < assignIdx
                  ? 'bg-[#2C9C79]'
                  : idx === assignIdx
                    ? 'bg-[#EB5E3C]'
                    : 'bg-[#142B47]/12 dark:bg-white/15'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Center Player Callout + Press & Hold Circle */}
      <section className="flex flex-1 flex-col items-center justify-center text-center">
        <div
          className={`mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl font-display text-2xl font-black shadow-md ${color.bg} ${color.text}`}
        >
          {player.name.slice(0, 1).toUpperCase()}
        </div>
        <h1 className="font-display text-3xl font-black text-[#142B47] dark:text-[#F4F7FB]">
          {player.name}
        </h1>
        <p className="mt-1 text-sm font-bold text-[#4B93D4] dark:text-[#74BAF6]">
          {assignment.tokens.length > 1 ? t.secretRoleHint2 : t.secretRoleHint1}
        </p>

        {/* Tactile Hold-to-Reveal Interactive Circle */}
        <div className="relative my-6 flex items-center justify-center">
          <svg className="h-[176px] w-[176px] -rotate-90" viewBox="0 0 176 176" aria-hidden="true">
            <circle
              cx="88"
              cy="88"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-[#E3EBF4] dark:text-[#1B314C]"
            />
            <circle
              cx="88"
              cy="88"
              r={radius}
              stroke="#EB5E3C"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>

          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
            onContextMenu={(e) => e.preventDefault()}
            className={`absolute flex h-[142px] w-[142px] flex-col items-center justify-center rounded-full shadow-xl transition-transform duration-150 cursor-pointer touch-none select-none-touch ${
              isHolding
                ? 'scale-95 bg-[#EB5E3C] text-white'
                : 'bg-[#142B47] dark:bg-[#1C3655] text-white hover:scale-[1.02]'
            }`}
          >
            <Fingerprint className="h-11 w-11 mb-1.5" />
            <span className="max-w-[110px] px-2 text-center font-display text-xs font-extrabold leading-tight">
              {isHolding ? t.holdingNow : t.holdToReveal}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#607690] dark:text-[#90A9C4]">
          {assignment.revealed ? (
            <>
              <Check className="h-4 w-4 text-[#2C9C79]" />
              <span className="text-[#2C9C79]">{t.viewedBadge}</span>
            </>
          ) : (
            <>
              <ShieldAlert className="h-4 w-4 text-[#E8A025]" />
              <span>{t.secretWarning}</span>
            </>
          )}
        </div>
      </section>

      {/* Next Player Button (enabled after viewing secret card) */}
      <div className="pt-2">
        <button
          type="button"
          disabled={!assignment.revealed}
          onClick={() => {
            feedback.softPop();
            onNextActor();
          }}
          className="flex w-full min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] disabled:bg-[#C9D4E0] dark:disabled:bg-[#1E334B] disabled:text-[#7E92A8] px-6 py-4 font-display text-base font-extrabold text-white shadow-lg disabled:shadow-none active:scale-[0.97] transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          <span>{isLastActor ? t.allReadyToTimer : t.nextPlayer}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      {/* Full-Screen Secret Sound Reveal Overlay (visible ONLY while holding!) */}
      {isSecretOpen && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0C1D32]/96 backdrop-blur-md p-6"
          aria-live="polite"
        >
          <div className="animate-secret-reveal w-full max-w-sm space-y-4 text-center">
            <div className="text-xs font-bold tracking-wide text-[#74BAF6]">
              {player.name} · {t.yourSecretSounds}
            </div>

            <div className="space-y-3">
              {assignment.tokens.map((num) => {
                const card = match.boardCards[num];
                const token = NUMBERED_TOKENS[num];
                const title = card ? (language === 'ru' ? card.ru : card.en) : `#${num}`;
                return (
                  <div
                    key={num}
                    className="relative overflow-hidden rounded-3xl bg-white p-5 text-[#142B47] shadow-2xl"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EB5E3C] font-mono-num text-xl font-black text-white shadow-md">
                        {num}
                      </span>
                      <div className="flex items-center gap-1 text-[#EB5E3C]">
                        {Array.from({length: token?.brokenHearts ?? 1}).map((_, idx) => (
                          <HeartCrack key={idx} className="h-4 w-4" />
                        ))}
                        <span className="ml-1 text-[11px] font-bold text-[#607690]">
                          {t.brokenHeartRisk}
                        </span>
                      </div>
                    </div>

                    <div className="font-display text-2xl sm:text-3xl font-black leading-tight text-[#142B47] text-balance">
                      {title}
                    </div>

                    {card?.isKids && (
                      <div className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#D18B12]">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span>★</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-xs font-bold text-white/70">{t.holdingNow}</p>
          </div>
        </div>
      )}
    </main>
  );
};
