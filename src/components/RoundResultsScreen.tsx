import React, {useEffect, useState} from 'react';
import {ArrowRight, Check, Crown, HeartCrack, Sparkles} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {NUMBERED_TOKENS, PLAYER_COLORS} from '../data/cards';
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
  const guessedSet = new Set(res.guessedNumbers);

  // Build complete per-sound breakdown showing EVERY player and what they voiced
  const breakdownItems = match.assignments.flatMap((assign) => {
    const player = match.players.find((p) => p.id === assign.playerId);
    const color = PLAYER_COLORS[(player?.colorIndex ?? 0) % PLAYER_COLORS.length];
    return assign.tokens.map((num) => {
      const card = match.boardCards[num];
      const title = card ? (language === 'ru' ? card.ru : card.en) : `#${num}`;
      const isGuessed = guessedSet.has(num);
      const brokenHearts = NUMBERED_TOKENS[num]?.brokenHearts ?? 1;
      return {
        key: `${assign.playerId}_${num}`,
        playerName: player?.name ?? '?',
        playerColor: color,
        number: num,
        title,
        isGuessed,
        brokenHearts,
      };
    });
  });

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
        <div className="flex items-center gap-2 font-mono-num text-xs font-extrabold">
          <span className="text-[#2C9C79]">+{res.progressAfter - res.progressBefore}</span>
          <span className="text-[#9AAEC4]">·</span>
          <span className={res.heartsLost > 0 ? 'text-[#DC3D2E]' : 'text-[#2C9C79]'}>
            -{res.heartsLost} 💔
          </span>
        </div>
      </div>

      {/* Main Summary Area */}
      <div className="my-2 flex flex-1 min-h-0 flex-col justify-center gap-2.5">
        {/* Animated Dual Board Tracks */}
        <BoardTracks
          language={language}
          playerCount={match.players.length}
          progressPos={displayProgress}
          frustrationPos={displayFrustration}
          maxFrustration={match.maxFrustration}
          doubleSound={match.doubleSound}
          compact
        />

        {/* Complete Per-Player Round Breakdown (guessed + missed) */}
        <div className="rounded-3xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-3.5">
          <div className="mb-2.5 flex items-center justify-between text-xs font-bold">
            <span className="text-[#5E748E] dark:text-[#96AFCB]">{t.roundBreakdownTitle}</span>
            <span className="font-mono-num text-[#142B47] dark:text-[#F2F6FB]">
              {res.guessedNumbers.length}/{breakdownItems.length}
            </span>
          </div>

          <div
            className={`grid gap-2 ${
              breakdownItems.length >= 4 ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {breakdownItems.map((item) => (
              <div
                key={item.key}
                className={`flex flex-col justify-between gap-1 rounded-2xl border px-2.5 py-2 ${
                  item.isGuessed
                    ? 'bg-[#2C9C79]/10 dark:bg-[#2C9C79]/18 border-[#2C9C79]/35'
                    : 'bg-[#FDF2F0] dark:bg-[#2F1B22] border-[#DC3D2E]/30'
                }`}
              >
                {/* Player row + Status */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-extrabold ${item.playerColor.bg} ${item.playerColor.text}`}
                    >
                      {item.playerName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="truncate text-[11px] font-bold text-[#48607A] dark:text-[#B9CEE5]">
                      {item.playerName}
                    </span>
                  </div>

                  {item.isGuessed ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2C9C79] text-white">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  ) : (
                    <div className="flex shrink-0 items-center text-[#DC3D2E]">
                      {Array.from({length: item.brokenHearts}).map((_, idx) => (
                        <HeartCrack key={idx} className="h-3.5 w-3.5" />
                      ))}
                    </div>
                  )}
                </div>

                {/* Card Number + Title */}
                <div className="text-xs font-extrabold leading-tight text-[#142B47] dark:text-[#F4F7FB] line-clamp-2">
                  <span
                    className={`font-mono-num mr-1 ${
                      item.isGuessed ? 'text-[#2C9C79]' : 'text-[#DC3D2E]'
                    }`}
                  >
                    #{item.number}
                  </span>
                  {item.title}
                </div>
              </div>
            ))}
          </div>

          {res.unguessedTokens.length === 0 && (
            <p className="mt-2.5 text-center text-xs font-bold text-[#2C9C79]">{t.noneMissed}</p>
          )}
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
