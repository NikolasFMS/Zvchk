import React, {useEffect, useRef, useState} from 'react';
import {ArrowRight, EyeOff, Fingerprint, HeartCrack, ShieldAlert, Star} from 'lucide-react';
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

const HOLD_DURATION_MS = 450;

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

  // Two distinct stages per player:
  // 1) 'locked': Pass phone + press-and-hold button to unlock next screen
  // 2) 'viewing': Dedicated secret cards screen + Next Player button
  const [stage, setStage] = useState<'locked' | 'viewing'>('locked');
  const [holdProgress, setHoldProgress] = useState(0); // 0..1
  const [isHolding, setIsHolding] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Reset cleanly back to Stage 1 ('locked') whenever moving to the next player
  useEffect(() => {
    setStage('locked');
    setHoldProgress(0);
    setIsHolding(false);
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
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (stage !== 'locked' || isHolding) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }
    setIsHolding(true);
    feedback.holdStart();
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        rafRef.current = null;
        setIsHolding(false);
        setHoldProgress(0);
        setStage('viewing');
        feedback.holdReveal();
        if (!assignment.revealed) {
          onMarkRevealed(assignIdx);
        }
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    setHoldProgress(0);
  };

  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - holdProgress);

  // STAGE 1: Hand-off & Press-and-Hold Lock Screen
  if (stage === 'locked') {
    return (
      <main
        key={`locked-${assignIdx}`}
        className="animate-screen-enter relative mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe select-none-touch"
      >
        {/* Top Progress */}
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

        {/* Center Player Name & Hold-to-Open Circle */}
        <section className="flex flex-1 flex-col items-center justify-center text-center">
          <div
            className={`mb-3 flex h-16 w-16 items-center justify-center rounded-2xl font-display text-2xl font-black shadow-md ${color.bg} ${color.text}`}
          >
            {player.name.slice(0, 1).toUpperCase()}
          </div>
          <h1 className="font-display text-3xl font-black text-[#142B47] dark:text-[#F4F7FB]">
            {player.name}
          </h1>
          <p className="mt-1 text-sm font-bold text-[#4B93D4] dark:text-[#74BAF6]">
            {assignment.tokens.length > 1 ? t.secretRoleHint2 : t.secretRoleHint1}
          </p>

          {/* Tactile Press-and-Hold Circle */}
          <div className="relative my-7 flex items-center justify-center">
            <svg className="h-[184px] w-[184px] -rotate-90" viewBox="0 0 184 184" aria-hidden="true">
              <circle
                cx="92"
                cy="92"
                r={radius}
                stroke="currentColor"
                strokeWidth="9"
                fill="none"
                className="text-[#E3EBF4] dark:text-[#1B314C]"
              />
              <circle
                cx="92"
                cy="92"
                r={radius}
                stroke="#EB5E3C"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>

            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onContextMenu={(e) => e.preventDefault()}
              className={`absolute flex h-[148px] w-[148px] flex-col items-center justify-center rounded-full shadow-xl transition-transform duration-150 cursor-pointer touch-none select-none-touch ${
                isHolding
                  ? 'scale-95 bg-[#EB5E3C] text-white'
                  : 'bg-[#142B47] dark:bg-[#1C3655] text-white hover:scale-[1.02]'
              }`}
            >
              <Fingerprint className="h-11 w-11 mb-1.5" />
              <span className="max-w-[116px] px-2 text-center font-display text-xs font-extrabold leading-tight">
                {isHolding ? t.holdingNow : t.holdToReveal}
              </span>
            </button>
          </div>
        </section>

        {/* Bottom Privacy Reminder */}
        <div className="flex min-h-[44px] items-center justify-center gap-1.5 text-center text-xs font-semibold text-[#607690] dark:text-[#90A9C4]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#E8A025]" />
          <span>{t.secretWarning}</span>
        </div>
      </main>
    );
  }

  // STAGE 2: Dedicated Secret Card View Screen + Next Player Button
  return (
    <main
      key={`viewing-${assignIdx}`}
      className="animate-secret-reveal relative mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe"
    >
      {/* Top Player Identity & Progress */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-sm font-black ${color.bg} ${color.text}`}
            >
              {player.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="truncate font-display text-base font-black text-[#142B47] dark:text-[#F4F7FB]">
                {player.name}
              </div>
              <div className="text-[11px] font-bold text-[#4B93D4] dark:text-[#74BAF6]">
                {t.yourSecretSounds}
              </div>
            </div>
          </div>

          <span className="shrink-0 font-mono-num text-xs font-bold text-[#5E748E] dark:text-[#96AFCB]">
            {assignIdx + 1} / {totalActors}
          </span>
        </div>

        <div className="mt-2.5 flex gap-1.5">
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

      {/* Center Secret Sound Card(s) */}
      <section className="my-3 flex flex-1 min-h-0 flex-col justify-center gap-3">
        {assignment.tokens.map((num) => {
          const card = match.boardCards[num];
          const token = NUMBERED_TOKENS[num];
          const title = card ? (language === 'ru' ? card.ru : card.en) : `#${num}`;
          const isDouble = assignment.tokens.length > 1;

          return (
            <div
              key={num}
              className={`relative overflow-hidden rounded-3xl bg-white dark:bg-[#152840] border-2 border-[#EB5E3C]/30 dark:border-[#EB5E3C]/40 shadow-lg ${
                isDouble ? 'p-4' : 'p-6'
              }`}
            >
              {/* Decorative Sound Box corner wedge */}
              <div
                className="pointer-events-none absolute -top-3 -right-3 h-12 w-12 rounded-bl-3xl bg-[#4B93D4]/15 dark:bg-[#4B93D4]/25"
                aria-hidden="true"
              />

              <div className="flex items-center justify-between mb-3">
                <span
                  className={`flex items-center justify-center rounded-full bg-[#EB5E3C] font-mono-num font-black text-white shadow-md ${
                    isDouble ? 'h-10 w-10 text-lg' : 'h-12 w-12 text-xl'
                  }`}
                >
                  {num}
                </span>

                <div className="flex items-center gap-1 text-[#EB5E3C]">
                  {Array.from({length: token?.brokenHearts ?? 1}).map((_, idx) => (
                    <HeartCrack key={idx} className="h-4 w-4" />
                  ))}
                  <span className="ml-1 text-[11px] font-bold text-[#607690] dark:text-[#96AFCB]">
                    {t.brokenHeartRisk}
                  </span>
                </div>
              </div>

              <div
                className={`text-center font-display font-black leading-tight text-[#142B47] dark:text-white text-balance ${
                  isDouble ? 'text-2xl py-1' : 'text-3xl py-3'
                }`}
              >
                {title}
              </div>

              {card?.isKids && (
                <div className="mt-2 flex justify-center">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D18B12] dark:text-[#F5B23E]">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <span>{t.deckKids}</span>
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Bottom Hint + Next Player CTA */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-[#607690] dark:text-[#90A9C4]">
          <EyeOff className="h-3.5 w-3.5 shrink-0 text-[#4B93D4]" />
          <span>
            {assignment.tokens.length > 1 ? t.doubleSoundPlayBothHint : t.memorizeHint}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onNextActor();
          }}
          className="flex w-full min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 py-4 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
        >
          <span>{isLastActor ? t.allReadyToTimer : t.nextPlayer}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </main>
  );
};
