import React, {useState} from 'react';
import {EyeOff, Star} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {getT} from '../data/i18n';
import {feedback} from '../utils/audioHaptics';

interface GuesserPreviewScreenProps {
  language: Language;
  match: ActiveMatch;
  onGlassesOn: () => void;
}

export const GuesserPreviewScreen: React.FC<GuesserPreviewScreenProps> = ({
  language,
  match,
  onGlassesOn,
}) => {
  const t = getT(language);
  const [page, setPage] = useState<0 | 1>(0);
  const hasSecondPage = match.unlockedMaxSlot > 10;

  const startSlot = page === 0 ? 1 : 11;
  const endSlot = page === 0 ? 10 : match.unlockedMaxSlot;
  const slots = Array.from({length: endSlot - startSlot + 1}, (_, i) => startSlot + i);

  const guesser = match.players[match.guesserIndex];
  const hasDirector = match.directorIndex !== null;

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-4 pt-1 pb-safe">
      {/* Top Info */}
      <div className="px-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-xl font-black text-[#142B47] dark:text-[#F4F7FB]">
            {t.previewTitle}
          </h1>
          <span className="text-xs font-bold text-[#EB5E3C] truncate max-w-[42%]">
            {guesser?.name}
          </span>
        </div>
        <p className="mt-0.5 text-xs font-medium text-[#5A718B] dark:text-[#96AFCB]">
          {hasDirector ? t.previewHintDirector : t.previewHintGuesser}
        </p>

        {/* Paged toggle if slots 11..20 are unlocked so cards NEVER overflow */}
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

      {/* Zero-scroll 2x5 Sound Card Grid styled after original Sound Box cards */}
      <div
        key={page}
        className="animate-screen-enter my-2 grid flex-1 min-h-0 grid-cols-2 grid-rows-5 gap-2"
      >
        {slots.map((slot) => {
          const card = match.boardCards[slot];
          if (!card) return null;
          const label = language === 'ru' ? card.ru : card.en;
          return (
            <div
              key={slot}
              className="relative flex items-center gap-2.5 overflow-hidden rounded-2xl bg-white dark:bg-[#152840] border border-[#142B47]/10 dark:border-white/10 px-2.5 py-2 shadow-2xs"
            >
              {/* Subtle Sound Box top-right corner accent */}
              <div
                className="pointer-events-none absolute -top-2 -right-2 h-6 w-6 rounded-bl-xl bg-[#4B93D4]/15 dark:bg-[#4B93D4]/25"
                aria-hidden="true"
              />
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EB5E3C] font-mono-num text-xs font-extrabold text-white shadow-xs">
                {slot}
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="text-[11px] sm:text-xs font-extrabold tracking-tight text-[#142B47] dark:text-[#F4F7FB] line-clamp-2">
                  {label}
                </div>
              </div>
              {card.isKids && (
                <Star className="h-3.5 w-3.5 shrink-0 text-[#E8A025] fill-[#E8A025]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onGlassesOn();
          }}
          className="flex w-full min-h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-[#142B47] dark:bg-[#EB5E3C] px-5 py-3.5 font-display text-base font-extrabold text-white shadow-lg active:scale-[0.97] transition-transform cursor-pointer"
        >
          <EyeOff className="h-5 w-5" />
          {t.putOnGlasses}
        </button>
      </div>
    </main>
  );
};
