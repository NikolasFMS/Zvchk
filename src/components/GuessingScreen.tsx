import React, {useState} from 'react';
import {ArrowRight, Check, Star, X} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {getT} from '../data/i18n';
import {findPlayerForToken, getAllAssignedNumbers} from '../utils/gameEngine';
import {ConfirmModal} from './ConfirmModal';
import {feedback} from '../utils/audioHaptics';

interface GuessingScreenProps {
  language: Language;
  match: ActiveMatch;
  onConfirmGuess: (slotNumber: number) => void;
  onFinishGuessing: () => void;
}

export const GuessingScreen: React.FC<GuessingScreenProps> = ({
  language,
  match,
  onConfirmGuess,
  onFinishGuessing,
}) => {
  const t = getT(language);
  const [page, setPage] = useState<0 | 1>(0);
  const [pendingSlot, setPendingSlot] = useState<number | null>(null);
  const [lastFeedback, setLastFeedback] = useState<{
    type: 'correct' | 'wrong';
    slot: number;
    actorName?: string;
  } | null>(null);

  const assignedNumbers = getAllAssignedNumbers(match.assignments);
  const totalTargets = assignedNumbers.length;
  const guessedSet = new Set(match.guessedNumbers);
  const allGuessed = match.guessedNumbers.length >= totalTargets && totalTargets > 0;
  const hasEnded = match.mistakeCardNumber !== null || allGuessed;

  const hasSecondPage = match.unlockedMaxSlot > 10;
  const startSlot = page === 0 ? 1 : 11;
  const endSlot = page === 0 ? 10 : match.unlockedMaxSlot;
  const slots = Array.from({length: endSlot - startSlot + 1}, (_, i) => startSlot + i);

  const pendingCard = pendingSlot !== null ? match.boardCards[pendingSlot] : null;

  const handleCardTap = (slot: number) => {
    if (hasEnded || guessedSet.has(slot)) return;
    feedback.tap();
    setPendingSlot(slot);
  };

  const handleConfirm = () => {
    if (pendingSlot === null) return;
    const slot = pendingSlot;
    setPendingSlot(null);

    const isCorrect = assignedNumbers.includes(slot);
    if (isCorrect) {
      feedback.correctGuess();
      const actor = findPlayerForToken(match, slot);
      setLastFeedback({type: 'correct', slot, actorName: actor?.name});
    } else {
      feedback.wrongGuess();
      setLastFeedback({type: 'wrong', slot});
    }
    onConfirmGuess(slot);
  };

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-4 pt-1 pb-safe">
      {/* Top Status */}
      <div className="px-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-xl font-black text-[#142B47] dark:text-[#F4F7FB]">
            {t.guessingTitle}
          </h1>
          <div className="font-mono-num text-sm font-extrabold text-[#EB5E3C]">
            {t.guessedProgress}: {match.guessedNumbers.length} {t.of} {totalTargets}
          </div>
        </div>

        {/* Dynamic feedback or helper prompt */}
        {allGuessed ? (
          <p className="animate-pop mt-0.5 text-xs font-extrabold text-[#2C9C79]">
            {t.allGuessedShout}
          </p>
        ) : match.mistakeCardNumber !== null ? (
          <p className="animate-shake mt-0.5 text-xs font-extrabold text-[#DC3D2E]">
            {t.wrongShout}
          </p>
        ) : lastFeedback?.type === 'correct' ? (
          <p className="animate-pop mt-0.5 text-xs font-extrabold text-[#2C9C79]">
            {t.correctShout} #{lastFeedback.slot} · {t.voicedBy}: {lastFeedback.actorName}
          </p>
        ) : (
          <p className="mt-0.5 text-xs font-medium text-[#5A718B] dark:text-[#96AFCB]">
            {match.directorIndex !== null ? t.directorRepeatHint : t.guessingHint}
          </p>
        )}

        {/* Paginated switcher if >10 cards are unlocked */}
        {hasSecondPage && (
          <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl bg-[#E8EEF6] dark:bg-[#0D1A2B] p-1">
            <button
              type="button"
              onClick={() => {
                feedback.tap();
                setPage(0);
              }}
              className={`min-h-[34px] rounded-lg font-mono-num text-xs font-bold transition-all cursor-pointer ${
                page === 0
                  ? 'bg-white dark:bg-[#1E3755] text-[#142B47] dark:text-white shadow-xs'
                  : 'text-[#607690] dark:text-[#8DA5C0]'
              }`}
            >
              {t.cardsRange} 1–10
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.tap();
                setPage(1);
              }}
              className={`min-h-[34px] rounded-lg font-mono-num text-xs font-bold transition-all cursor-pointer ${
                page === 1
                  ? 'bg-white dark:bg-[#1E3755] text-[#142B47] dark:text-white shadow-xs'
                  : 'text-[#607690] dark:text-[#8DA5C0]'
              }`}
            >
              {t.cardsRange} 11–{match.unlockedMaxSlot}
            </button>
          </div>
        )}
      </div>

      {/* Zero-scroll 2x5 Interactive Card Grid */}
      <div
        key={page}
        className="animate-screen-enter my-2 grid flex-1 min-h-0 grid-cols-2 grid-rows-5 gap-2"
      >
        {slots.map((slot) => {
          const card = match.boardCards[slot];
          if (!card) return null;
          const label = language === 'ru' ? card.ru : card.en;
          const isGuessed = guessedSet.has(slot);
          const isMistake = match.mistakeCardNumber === slot;
          const actor = isGuessed ? findPlayerForToken(match, slot) : null;

          return (
            <button
              key={slot}
              type="button"
              disabled={hasEnded || isGuessed}
              onClick={() => handleCardTap(slot)}
              className={`relative flex items-center gap-2 overflow-hidden rounded-2xl border px-2.5 py-2 text-left transition-all ${
                isGuessed
                  ? 'bg-[#2C9C79]/15 dark:bg-[#2C9C79]/25 border-[#2C9C79] text-[#145943] dark:text-[#A9F0D6]'
                  : isMistake
                    ? 'animate-shake bg-[#DC3D2E]/15 dark:bg-[#DC3D2E]/25 border-[#DC3D2E] text-[#9E2216] dark:text-[#FFACA4]'
                    : hasEnded
                      ? 'bg-white/60 dark:bg-[#14263D]/60 border-[#142B47]/6 dark:border-white/6 opacity-60'
                      : 'bg-white dark:bg-[#152840] border-[#142B47]/10 dark:border-white/10 active:scale-[0.97] hover:border-[#4B93D4] shadow-2xs cursor-pointer'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono-num text-xs font-extrabold text-white ${
                  isGuessed
                    ? 'bg-[#2C9C79]'
                    : isMistake
                      ? 'bg-[#DC3D2E]'
                      : 'bg-[#EB5E3C]'
                }`}
              >
                {isGuessed ? (
                  <Check className="h-4 w-4 stroke-[3]" />
                ) : isMistake ? (
                  <X className="h-4 w-4 stroke-[3]" />
                ) : (
                  slot
                )}
              </span>

              <div className="min-w-0 flex-1 leading-tight">
                <div className="text-[11px] sm:text-xs font-extrabold tracking-tight line-clamp-2 text-[#142B47] dark:text-[#F4F7FB]">
                  {label}
                </div>
                {actor && (
                  <div className="mt-0.5 truncate text-[10px] font-bold text-[#2C9C79] dark:text-[#7CE6C2]">
                    {actor.name}
                  </div>
                )}
              </div>

              {card.isKids && !isGuessed && !isMistake && (
                <Star className="h-3.5 w-3.5 shrink-0 text-[#E8A025] fill-[#E8A025]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Action Bar */}
      <div className="pt-1">
        {hasEnded ? (
          <button
            type="button"
            onClick={() => {
              feedback.softPop();
              onFinishGuessing();
            }}
            className="animate-pop flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 py-3.5 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
          >
            <span>{t.seeRoundResults}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <div className="flex min-h-[44px] items-center justify-center text-xs font-semibold text-[#607690] dark:text-[#8CA6C2]">
            {match.players[match.guesserIndex]?.name} · {t.guesserRole}
          </div>
        )}
      </div>

      <ConfirmModal
        open={pendingSlot !== null}
        title={t.confirmGuessTitle}
        body={t.confirmGuessBody}
        highlight={
          pendingSlot !== null && pendingCard
            ? `#${pendingSlot} · ${language === 'ru' ? pendingCard.ru : pendingCard.en}`
            : undefined
        }
        confirmLabel={t.confirmGuessAction}
        cancelLabel={t.cancel}
        onConfirm={handleConfirm}
        onCancel={() => setPendingSlot(null)}
      />
    </main>
  );
};
