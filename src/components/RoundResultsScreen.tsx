import React, {useEffect, useState} from 'react';
import {ArrowRight, CheckCircle2, Crown, HeartCrack, Sparkles} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {getT} from '../data/i18n';
import {BoardTracks} from './BoardTracks';
import {DoubleSoundBadgeIcon} from './BrandArt';
import {feedback} from '../utils/audioHaptics';

interface RoundResultsScreenProps {
  language: Language;
  match: ActiveMatch;
  onContinueNext: () => void;
}

export const RoundResultsScreen: React.FC<RoundResultsScreenProps> = ({
  language,
  match,
  onContinueNext,
}) => {
  const t = getT(language);
  const res = match.lastResolution;
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimated(true), 240);
    return () => window.clearTimeout(timer);
  }, []);

  if (!res) return null;

  const displayProgress = animated ? res.progressAfter : res.progressBefore;
  const displayFrustration = animated ? res.frustrationAfter : res.frustrationBefore;

  const ctaLabel =
    res.outcome === 'victory'
      ? t.toVictoryBtn
      : res.outcome === 'defeat'
        ? t.toDefeatBtn
        : t.nextRoundBtn;

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-black text-[#142B47] dark:text-[#F4F7FB]">
          {t.resultsTitle} <span className="font-mono-num text-[#EB5E3C]">#{match.round}</span>
        </h1>
        <div className="font-mono-num text-xs font-extrabold text-[#2C9C79]">
          +{res.progressAfter - res.progressBefore} · -{res.heartsLost} 💔
        </div>
      </div>

      {/* Main Summary Area */}
      <div className="my-2 flex flex-1 min-h-0 flex-col justify-center gap-3">
        {/* Animated Dual Board Tracks */}
        <BoardTracks
          language={language}
          playerCount={match.players.length}
          progressPos={displayProgress}
          frustrationPos={displayFrustration}
          maxFrustration={match.maxFrustration}
          doubleSound={match.doubleSound}
        />

        {/* Guessed vs Missed Cards Summary */}
        <div className="rounded-3xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5E748E] dark:text-[#96AFCB]">
              {t.guessedLabel}
            </span>
            <span className="flex items-center gap-1.5 font-mono-num text-base font-extrabold text-[#2C9C79]">
              <CheckCircle2 className="h-4 w-4" />+{res.guessedNumbers.length}
            </span>
          </div>

          <div className="h-px bg-[#142B47]/8 dark:bg-white/8" />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-[#5E748E] dark:text-[#96AFCB]">
                {t.missedLabel}
              </span>
              <span className="font-mono-num text-sm font-extrabold text-[#DC3D2E]">
                -{res.heartsLost} 💔
              </span>
            </div>

            {res.unguessedTokens.length === 0 ? (
              <p className="text-xs font-bold text-[#2C9C79]">{t.noneMissed}</p>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {res.unguessedTokens.map((item) => {
                  const card = match.boardCards[item.number];
                  const title = card ? (language === 'ru' ? card.ru : card.en) : `#${item.number}`;
                  return (
                    <div
                      key={item.number}
                      className="flex items-center justify-between gap-1.5 rounded-xl bg-[#FDF2F0] dark:bg-[#2F1B22] px-2.5 py-2"
                    >
                      <div className="min-w-0 truncate text-[11px] font-bold text-[#142B47] dark:text-[#F4F7FB]">
                        <span className="font-mono-num text-[#DC3D2E] mr-1">#{item.number}</span>
                        {title}
                      </div>
                      <div className="flex shrink-0 items-center text-[#DC3D2E]">
                        {Array.from({length: item.brokenHearts}).map((_, idx) => (
                          <HeartCrack key={idx} className="h-3.5 w-3.5" />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Unlocks / Double Sound Events */}
        {(res.newlyUnlockedSlots.length > 0 ||
          res.newlyUnlockedDouble.length > 0 ||
          res.removedDouble.length > 0) && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-2 text-xs font-bold">
            {res.newlyUnlockedSlots.length > 0 && (
              <span className="flex items-center gap-1.5 text-[#4B93D4] dark:text-[#74BAF6]">
                <Sparkles className="h-3.5 w-3.5" />
                {t.unlockedSlotsNotice} #{res.newlyUnlockedSlots.join(', #')}
              </span>
            )}
            {res.newlyUnlockedDouble.map((tok) => (
              <span key={tok} className="flex items-center gap-1 text-[#EB5E3C]">
                <DoubleSoundBadgeIcon
                  variant={tok === 'lightBlue' ? 'light' : 'dark'}
                  className="h-4 w-4"
                />
                {t.unlockedDoubleNotice}
              </span>
            ))}
            {res.removedDouble.map((tok) => (
              <span key={tok} className="flex items-center gap-1 text-[#2C9C79]">
                <DoubleSoundBadgeIcon
                  variant={tok === 'lightBlue' ? 'light' : 'dark'}
                  className="h-4 w-4"
                />
                {t.removedDoubleNotice}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => {
            if (res.outcome === 'victory') {
              feedback.victoryFanfare();
            } else if (res.outcome === 'defeat') {
              feedback.defeatChord();
            } else {
              feedback.softPop();
            }
            onContinueNext();
          }}
          className={`flex w-full min-h-[56px] items-center justify-center gap-2 rounded-2xl px-6 py-4 font-display text-base font-extrabold text-white shadow-lg active:scale-[0.97] transition-transform cursor-pointer ${
            res.outcome === 'victory'
              ? 'bg-[#E8A025] shadow-[#E8A025]/30'
              : res.outcome === 'defeat'
                ? 'bg-[#DC3D2E] shadow-[#DC3D2E]/25'
                : 'bg-[#EB5E3C] shadow-[#EB5E3C]/25'
          }`}
        >
          {res.outcome === 'victory' && <Crown className="h-5 w-5" />}
          <span>{ctaLabel}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </main>
  );
};
