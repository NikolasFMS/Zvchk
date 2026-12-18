import React from 'react';
import {Eye} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {PLAYER_COLORS, getBoardSideSpec} from '../data/cards';
import {getT} from '../data/i18n';
import {getSoundmakerPlayers} from '../utils/gameEngine';
import {BoardTracks} from './BoardTracks';
import {DoubleSoundBadgeIcon, GlassesIcon} from './BrandArt';
import {feedback} from '../utils/audioHaptics';

interface RoundIntroScreenProps {
  language: Language;
  match: ActiveMatch;
  onAssignDoubleOwner: (token: 'lightBlue' | 'darkNavy', playerId: string) => void;
  onProceedToPreview: () => void;
}

export const RoundIntroScreen: React.FC<RoundIntroScreenProps> = ({
  language,
  match,
  onAssignDoubleOwner,
  onProceedToPreview,
}) => {
  const t = getT(language);
  const spec = getBoardSideSpec(match.players.length);
  const guesser = match.players[match.guesserIndex];
  const director = match.directorIndex !== null ? match.players[match.directorIndex] : null;
  const soundmakers = getSoundmakerPlayers(
    match.players,
    match.guesserIndex,
    match.directorIndex
  );

  const hasActiveDouble =
    match.doubleSound.lightBlue === 'active' || match.doubleSound.darkNavy === 'active';

  const handleTapSoundmaker = (playerId: string) => {
    if (!hasActiveDouble) return;
    feedback.tap();
    // Cycle assignment cleanly between active tokens
    if (match.doubleSound.lightBlue === 'active' && match.doubleSound.darkNavy !== 'active') {
      onAssignDoubleOwner('lightBlue', playerId);
      return;
    }
    if (match.doubleSound.darkNavy === 'active' && match.doubleSound.lightBlue !== 'active') {
      onAssignDoubleOwner('darkNavy', playerId);
      return;
    }
    // Both active: assign lightBlue if not already darkNavy owner, else darkNavy
    if (match.doubleSound.lightBlueOwnerId === playerId) {
      onAssignDoubleOwner('darkNavy', playerId);
    } else {
      onAssignDoubleOwner('lightBlue', playerId);
    }
  };

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe">
      {/* Header Row */}
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-black text-[#142B47] dark:text-[#F4F7FB]">
          {t.roundTitle} <span className="font-mono-num text-[#EB5E3C]">{match.round}</span>
        </h1>
        <div className="text-xs font-bold text-[#5E748E] dark:text-[#96AFCB]">
          {t.boardSide} {spec.side} · {match.unlockedMaxSlot} {t.cardsRange.toLowerCase()}
        </div>
      </div>

      {/* Compact Board Tracks */}
      <div className="my-2">
        <BoardTracks
          language={language}
          playerCount={match.players.length}
          progressPos={match.progressPos}
          frustrationPos={match.frustrationPos}
          maxFrustration={match.maxFrustration}
          doubleSound={match.doubleSound}
          compact
        />
      </div>

      {/* Role Assignments */}
      <div className="flex flex-1 min-h-0 flex-col justify-center gap-2.5">
        {/* Guesser & Optional Director */}
        <div className={`grid gap-2.5 ${director ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div className="flex items-center gap-3 rounded-2xl bg-[#142B47] dark:bg-[#193352] p-3.5 text-white shadow-sm">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/12">
              <GlassesIcon role="guesser" className="h-6 w-10" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#8DC3F2]">{t.guesserRole}</div>
              <div className="font-display text-base font-extrabold truncate">
                {guesser?.name}
              </div>
            </div>
          </div>

          {director && (
            <div className="flex items-center gap-3 rounded-2xl bg-[#4B93D4] dark:bg-[#2A5E91] p-3.5 text-white shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <GlassesIcon role="director" className="h-6 w-10" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white/85">{t.directorRole}</div>
                <div className="font-display text-base font-extrabold truncate">
                  {director.name}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Soundmakers List + Optional Double Sound Assignment */}
        <div className="rounded-2xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#5E748E] dark:text-[#96AFCB]">
            <span>
              {hasActiveDouble ? t.doubleTokensAssign : t.soundmakersRole}
            </span>
            {match.players.length === 3 && (
              <span className="font-mono-num text-[#EB5E3C]">×2</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {soundmakers.map((p) => {
              const color = PLAYER_COLORS[p.colorIndex % PLAYER_COLORS.length];
              const holdsLight =
                match.doubleSound.lightBlue === 'active' &&
                match.doubleSound.lightBlueOwnerId === p.id;
              const holdsDark =
                match.doubleSound.darkNavy === 'active' &&
                match.doubleSound.darkNavyOwnerId === p.id;
              const isDouble = match.players.length === 3 || holdsLight || holdsDark;

              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={!hasActiveDouble}
                  onClick={() => handleTapSoundmaker(p.id)}
                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-all ${
                    isDouble
                      ? 'bg-[#EB5E3C]/10 dark:bg-[#EB5E3C]/20 ring-1 ring-[#EB5E3C]/40'
                      : 'bg-[#F4F7FC] dark:bg-[#0D1A2B]'
                  } ${hasActiveDouble ? 'active:scale-95 cursor-pointer' : 'cursor-default'}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${color.bg} ${color.text}`}
                    >
                      {p.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="truncate text-xs font-bold text-[#142B47] dark:text-[#F2F6FB]">
                      {p.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {holdsLight && <DoubleSoundBadgeIcon variant="light" className="h-5 w-5" />}
                    {holdsDark && <DoubleSoundBadgeIcon variant="dark" className="h-5 w-5" />}
                    {match.players.length === 3 && (
                      <span className="font-mono-num text-[11px] font-extrabold text-[#EB5E3C]">
                        ×2
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onProceedToPreview();
          }}
          className="flex w-full min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 py-4 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
        >
          <Eye className="h-5 w-5" />
          {t.toPreviewCards}
        </button>
      </div>
    </main>
  );
};
