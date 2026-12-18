import React from 'react';
import {Settings} from 'lucide-react';
import type {Language} from '../types/game';
import {getT} from '../data/i18n';
import {BrandIcon} from './BrandArt';

interface HeaderProps {
  language: Language;
  isOnHome: boolean;
  onLogoClick: () => void;
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
}

/**
 * Minimal, strictly disciplined header per user spec:
 * 1) Logo button (opens Exit modal when outside Home)
 * 2) Language toggle (RU / EN)
 * 3) Settings button (contains Rules + all app preferences)
 */
export const Header: React.FC<HeaderProps> = ({
  language,
  isOnHome,
  onLogoClick,
  onToggleLanguage,
  onOpenSettings,
}) => {
  const t = getT(language);

  return (
    <header className="relative z-30 w-full shrink-0 pt-safe px-4 pb-2">
      <div className="mx-auto flex h-12 max-w-2xl items-center justify-between gap-3">
        {/* 1. App Logo -> Exit Modal trigger */}
        <button
          type="button"
          onClick={onLogoClick}
          aria-label={isOnHome ? t.appName : t.confirmExitTitle}
          className="group flex min-h-[44px] items-center gap-2.5 rounded-2xl pr-2 active:scale-[0.96] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EB5E3C]"
        >
          <BrandIcon className="h-9 w-9 shrink-0 shadow-sm rounded-xl transition-transform group-hover:scale-105" />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#142B47] dark:text-[#F4F7FB] whitespace-nowrap">
            {t.appName}
          </span>
        </button>

        {/* 2. Language Toggle + 3. Settings Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch language"
            className="flex h-11 min-w-[48px] items-center justify-center rounded-2xl bg-white dark:bg-[#152840] border border-[#142B47]/10 dark:border-white/10 px-3 font-display text-xs font-extrabold tracking-wide text-[#142B47] dark:text-[#F2F6FB] shadow-xs active:scale-[0.95] transition-transform cursor-pointer"
          >
            {language === 'ru' ? 'RU' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsTitle}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-[#152840] border border-[#142B47]/10 dark:border-white/10 text-[#142B47] dark:text-[#F2F6FB] shadow-xs active:scale-[0.95] transition-transform cursor-pointer"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
