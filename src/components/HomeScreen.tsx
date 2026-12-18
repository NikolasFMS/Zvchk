import React from 'react';
import {Download, Play, Plus, Trash2} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {SOUND_TRACK_CROWN_POS} from '../data/cards';
import {getT} from '../data/i18n';
import {BrandIcon} from './BrandArt';
import {feedback} from '../utils/audioHaptics';

interface HomeScreenProps {
  language: Language;
  savedMatch: ActiveMatch | null;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onDeleteSaved: () => void;
  onInstallPWA: () => void;
  onOpenSettingsForIOS: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  language,
  savedMatch,
  isInstallable,
  isInstalled,
  isIOS,
  onStartNew,
  onContinue,
  onDeleteSaved,
  onInstallPWA,
  onOpenSettingsForIOS,
}) => {
  const t = getT(language);
  const heartsRemaining = savedMatch
    ? Math.max(0, savedMatch.maxFrustration - savedMatch.frustrationPos)
    : 0;

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-2 pb-safe">
      {/* Hero Focal Anchor */}
      <section className="flex flex-1 flex-col items-center justify-center text-center py-2">
        <div className="relative mb-5 flex items-center justify-center">
          <div className="absolute h-28 w-28 rounded-full bg-[#4B93D4]/15 dark:bg-[#4B93D4]/20 blur-xl" />
          <div className="animate-float-slow relative">
            <BrandIcon className="h-24 w-24 rounded-[26px] shadow-xl ring-4 ring-white dark:ring-[#19304B]" />
          </div>
        </div>

        {/* Playful Animated Soundwave Equalizer */}
        <div className="mb-4 flex h-6 items-center justify-center gap-1.5" aria-hidden="true">
          {[0, 120, 240, 360, 180, 300, 60].map((delay, idx) => (
            <span
              key={idx}
              style={{animationDelay: `${delay}ms`}}
              className={`animate-wave-bar w-1.5 rounded-full ${
                idx % 3 === 0
                  ? 'h-6 bg-[#EB5E3C]'
                  : idx % 3 === 1
                    ? 'h-5 bg-[#4B93D4]'
                    : 'h-4 bg-[#E8A025]'
              }`}
            />
          ))}
        </div>

        <h1 className="font-display text-4xl font-black tracking-tight text-[#142B47] dark:text-[#F4F7FB] text-balance">
          {t.appName}
        </h1>
        <p className="mt-2 max-w-[30ch] text-sm font-medium leading-relaxed text-[#4E6680] dark:text-[#9DB4CE]">
          {t.homeTagline}
        </p>
        <p className="mt-2 text-xs font-semibold text-[#6F869F] dark:text-[#7E98B5]">
          {t.cardsLoaded}
        </p>
      </section>

      {/* Bottom Thumb-Zone Actions */}
      <section className="flex flex-col gap-3 pt-2">
        {savedMatch && (
          <div className="rounded-3xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-3.5 shadow-sm">
            <div className="flex items-center justify-between gap-2 px-1 pb-2.5 text-xs font-semibold text-[#556C85] dark:text-[#9BB3CE]">
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-mono-num">
                  {t.roundShort} {savedMatch.round}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {t.progressShort} {savedMatch.progressPos}/{SOUND_TRACK_CROWN_POS}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {t.heartsLeft} {heartsRemaining}/{savedMatch.maxFrustration}
                </span>
              </div>
              <span className="shrink-0 font-mono-num">
                {savedMatch.players.length} {t.playersCount}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  feedback.softPop();
                  onContinue();
                }}
                className="flex flex-1 min-h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-[#142B47] dark:bg-[#4B93D4] px-5 py-3.5 font-display text-base font-bold text-white shadow-md active:scale-[0.97] transition-transform cursor-pointer whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-current" />
                {t.continueGame}
              </button>

              <button
                type="button"
                onClick={() => {
                  feedback.tap();
                  onDeleteSaved();
                }}
                aria-label={t.deleteGame}
                title={t.deleteGame}
                className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-2xl bg-[#FDECE9] dark:bg-[#3A1E24] text-[#D83E2F] dark:text-[#FF7D70] active:scale-[0.95] transition-transform cursor-pointer"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onStartNew();
          }}
          className="flex w-full min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-[#EB5E3C] hover:bg-[#DF5230] px-6 py-4 font-display text-lg font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
        >
          <Plus className="h-5 w-5 stroke-[2.75]" />
          {t.newGame}
        </button>

        {!isInstalled && (isInstallable || isIOS) && (
          <button
            type="button"
            onClick={() => {
              feedback.tap();
              if (isInstallable) {
                onInstallPWA();
              } else {
                onOpenSettingsForIOS();
              }
            }}
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-2xl text-xs font-bold text-[#4B93D4] dark:text-[#74BAF6] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {isInstallable ? t.pwaInstallLabel : t.iosInstallBtn}
          </button>
        )}
      </section>
    </main>
  );
};
