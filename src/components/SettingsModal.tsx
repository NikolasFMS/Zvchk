import React, {useState} from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Moon,
  RefreshCw,
  Share,
  Sliders,
  Smartphone,
  Sun,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {AppSettings} from '../types/game';
import {getT} from '../data/i18n';
import {feedback} from '../utils/audioHaptics';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  wakeLockSupported: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallPWA: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRequestReinstall: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  wakeLockSupported,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallPWA,
  onUpdateSettings,
  onRequestReinstall,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'rules'>('general');
  const [rulePage, setRulePage] = useState(0);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (!open) return null;

  const t = getT(settings.language);
  const pages = t.rulesPages;
  const currentRule = pages[rulePage] || pages[0];

  const handleToggle = (key: 'soundEnabled' | 'hapticsEnabled' | 'wakeLockEnabled') => {
    const nextVal = !settings[key];
    onUpdateSettings({[key]: nextVal});
    if (key !== 'soundEnabled' || nextVal) {
      feedback.tap();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#091523]/65 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="animate-sheet-enter sm:animate-modal-enter flex w-full max-w-md flex-col rounded-t-[28px] sm:rounded-3xl bg-[#F7F9FC] dark:bg-[#102033] border-t sm:border border-[#142B47]/10 dark:border-white/10 shadow-2xl max-h-[88dvh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle for mobile ergonomics */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-[#142B47]/15 dark:bg-white/20" />
        </div>

        {/* Modal Top Row */}
        <div className="flex items-center justify-between px-5 pt-3 pb-3">
          <h2 className="font-display text-xl font-extrabold text-[#142B47] dark:text-[#F4F7FB]">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={() => {
              feedback.tap();
              onClose();
            }}
            aria-label={t.close}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white dark:bg-[#182E47] border border-[#142B47]/10 dark:border-white/10 text-[#142B47] dark:text-[#E2ECF7] active:scale-95 transition-transform cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented Tabs: General | Rules */}
        <div className="px-5 pb-3">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#E8EEF6] dark:bg-[#0B1726] p-1">
            <button
              type="button"
              onClick={() => {
                feedback.tap();
                setActiveTab('general');
              }}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'general'
                  ? 'bg-white dark:bg-[#1C3450] text-[#142B47] dark:text-white shadow-xs'
                  : 'text-[#556B85] dark:text-[#8FA8C4]'
              }`}
            >
              <Sliders className="h-4 w-4" />
              {t.tabGeneral}
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.tap();
                setActiveTab('rules');
              }}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-white dark:bg-[#1C3450] text-[#142B47] dark:text-white shadow-xs'
                  : 'text-[#556B85] dark:text-[#8FA8C4]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              {t.tabRules}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-safe">
          {activeTab === 'general' ? (
            <div className="flex flex-col gap-2.5 pb-3">
              {/* Theme Switcher */}
              <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 px-4 py-3">
                <span className="text-sm font-bold text-[#142B47] dark:text-[#F2F6FB]">
                  {t.themeLabel}
                </span>
                <div className="flex items-center gap-1 rounded-xl bg-[#EDF2F8] dark:bg-[#0C1827] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      feedback.softPop();
                      onUpdateSettings({theme: 'light'});
                    }}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all cursor-pointer ${
                      settings.theme === 'light'
                        ? 'bg-white text-[#142B47] shadow-xs'
                        : 'text-[#607690] dark:text-[#8DA5C0]'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5 text-[#E8A025]" />
                    {t.themeLight}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      feedback.softPop();
                      onUpdateSettings({theme: 'dark'});
                    }}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all cursor-pointer ${
                      settings.theme === 'dark'
                        ? 'bg-[#213D5E] text-white shadow-xs'
                        : 'text-[#607690] dark:text-[#8DA5C0]'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5 text-[#68B2F2]" />
                    {t.themeDark}
                  </button>
                </div>
              </div>

              {/* Keep Screen Awake */}
              <button
                type="button"
                onClick={() => handleToggle('wakeLockEnabled')}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 px-4 py-3 text-left active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4B93D4]/15 text-[#367AB6] dark:text-[#68B2F2]">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#142B47] dark:text-[#F2F6FB]">
                      {t.wakeLockLabel}
                    </div>
                    <div className="text-xs text-[#5E748E] dark:text-[#96AFCB] truncate">
                      {wakeLockSupported ? t.wakeLockDesc : t.wakeLockUnsupported}
                    </div>
                  </div>
                </div>
                <ToggleSwitch checked={settings.wakeLockEnabled} />
              </button>

              {/* Sound Effects */}
              <button
                type="button"
                onClick={() => handleToggle('soundEnabled')}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 px-4 py-3 text-left active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EB5E3C]/15 text-[#EB5E3C]">
                    {settings.soundEnabled ? (
                      <Volume2 className="h-5 w-5" />
                    ) : (
                      <VolumeX className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#142B47] dark:text-[#F2F6FB]">
                      {t.soundLabel}
                    </div>
                    <div className="text-xs text-[#5E748E] dark:text-[#96AFCB] truncate">
                      {t.soundDesc}
                    </div>
                  </div>
                </div>
                <ToggleSwitch checked={settings.soundEnabled} />
              </button>

              {/* Haptic Feedback */}
              <button
                type="button"
                onClick={() => handleToggle('hapticsEnabled')}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 px-4 py-3 text-left active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8A025]/15 text-[#D18B12] dark:text-[#F5B23E]">
                    <Vibrate className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#142B47] dark:text-[#F2F6FB]">
                      {t.hapticsLabel}
                    </div>
                    <div className="text-xs text-[#5E748E] dark:text-[#96AFCB] truncate">
                      {t.hapticsDesc}
                    </div>
                  </div>
                </div>
                <ToggleSwitch checked={settings.hapticsEnabled} />
              </button>

              {/* PWA Install Section */}
              {!isInstalled && (isInstallable || isIOS) && (
                <div className="rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2C9C79]/15 text-[#2C9C79]">
                        <Download className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#142B47] dark:text-[#F2F6FB]">
                          {t.pwaInstallLabel}
                        </div>
                        <div className="text-xs text-[#5E748E] dark:text-[#96AFCB] truncate">
                          {t.pwaInstallDesc}
                        </div>
                      </div>
                    </div>
                    {isInstallable ? (
                      <button
                        type="button"
                        onClick={() => {
                          feedback.tap();
                          onInstallPWA();
                        }}
                        className="shrink-0 min-h-[40px] rounded-xl bg-[#2C9C79] px-3.5 py-2 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
                      >
                        {t.pwaInstallBtn}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          feedback.tap();
                          setShowIOSGuide((prev) => !prev);
                        }}
                        className="shrink-0 min-h-[40px] rounded-xl bg-[#4B93D4] px-3.5 py-2 text-xs font-bold text-white active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
                      >
                        {t.iosInstallBtn}
                      </button>
                    )}
                  </div>

                  {showIOSGuide && isIOS && (
                    <div className="mt-3 rounded-xl bg-[#F2F6FB] dark:bg-[#0D1A2B] p-3 text-xs leading-relaxed text-[#334E6B] dark:text-[#B9CEE5] space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-[#142B47] dark:text-white">
                        <Share className="h-3.5 w-3.5 text-[#4B93D4]" />
                        {t.iosGuideTitle}
                      </div>
                      <p>1. {t.iosGuideStep1}</p>
                      <p>2. {t.iosGuideStep2}</p>
                      <p>3. {t.iosGuideStep3}</p>
                    </div>
                  )}
                </div>
              )}

              {isInstalled && (
                <div className="px-2 py-1 text-center text-xs font-medium text-[#2C9C79]">
                  {t.pwaInstalledNote}
                </div>
              )}

              {/* Reinstall App Preserving Saves */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#142B47]/10 dark:bg-white/10 text-[#142B47] dark:text-[#D5E3F2]">
                    <RefreshCw className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#142B47] dark:text-[#F2F6FB]">
                      {t.reinstallLabel}
                    </div>
                    <div className="text-xs text-[#5E748E] dark:text-[#96AFCB] leading-snug">
                      {t.reinstallDesc}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    feedback.tap();
                    onRequestReinstall();
                  }}
                  className="shrink-0 min-h-[40px] rounded-xl bg-[#EDF2F8] dark:bg-[#223B58] px-3.5 py-2 text-xs font-bold text-[#142B47] dark:text-white active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
                >
                  {t.reinstallBtn}
                </button>
              </div>
            </div>
          ) : (
            /* Paginated Modular Rules Viewer (zero vertical scrolling needed) */
            <div className="flex flex-col justify-between pb-3">
              <div
                key={rulePage}
                className="animate-screen-enter rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/8 dark:border-white/8 p-5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#4B93D4] dark:text-[#68B2F2]">
                  <span>{currentRule.subtitle}</span>
                  <span className="font-mono-num">
                    {rulePage + 1} / {pages.length}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-extrabold text-[#142B47] dark:text-white">
                  {currentRule.title}
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#364F6B] dark:text-[#C4D5E8]">
                  {currentRule.points.map((pt, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EB5E3C]/15 font-mono-num text-[11px] font-bold text-[#EB5E3C]">
                        {idx + 1}
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                {currentRule.tip && (
                  <p className="mt-4 rounded-xl bg-[#F4F7FC] dark:bg-[#0D1A2B] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#48607A] dark:text-[#A5BBD4]">
                    {currentRule.tip}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={rulePage === 0}
                  onClick={() => {
                    feedback.tap();
                    setRulePage((p) => Math.max(0, p - 1));
                  }}
                  className="flex min-h-[44px] items-center gap-1 rounded-2xl bg-white dark:bg-[#162A42] border border-[#142B47]/10 dark:border-white/10 px-4 text-sm font-bold text-[#142B47] dark:text-white disabled:opacity-35 active:scale-95 transition-transform cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t.back}
                </button>

                <div className="flex items-center gap-1.5">
                  {pages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Rule page ${idx + 1}`}
                      onClick={() => {
                        feedback.tap();
                        setRulePage(idx);
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === rulePage
                          ? 'w-6 bg-[#EB5E3C]'
                          : 'w-2 bg-[#142B47]/20 dark:bg-white/25'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  disabled={rulePage === pages.length - 1}
                  onClick={() => {
                    feedback.tap();
                    setRulePage((p) => Math.min(pages.length - 1, p + 1));
                  }}
                  className="flex min-h-[44px] items-center gap-1 rounded-2xl bg-[#142B47] dark:bg-[#EB5E3C] px-4 text-sm font-bold text-white disabled:opacity-35 active:scale-95 transition-transform cursor-pointer"
                >
                  {t.next}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ToggleSwitch: React.FC<{checked: boolean}> = ({checked}) => (
  <div
    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
      checked ? 'bg-[#EB5E3C]' : 'bg-[#CBD6E2] dark:bg-[#27405D]'
    }`}
  >
    <div
      className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
        checked ? 'translate-x-5.5' : 'translate-x-0.5'
      }`}
    />
  </div>
);
