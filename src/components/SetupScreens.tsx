import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Dices,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  Star,
  Trash2,
} from 'lucide-react';
import type {DeckMode, FunnyMode, GameConfig, Language, Player} from '../types/game';
import {PLAYER_COLORS} from '../data/cards';
import {getT} from '../data/i18n';
import {getDeckCounts} from '../utils/gameEngine';
import {DoubleSoundBadgeIcon} from './BrandArt';
import {feedback} from '../utils/audioHaptics';

interface SetupPlayersProps {
  language: Language;
  players: Player[];
  onChangePlayers: (players: Player[]) => void;
  onNext: () => void;
}

export const SetupPlayersScreen: React.FC<SetupPlayersProps> = ({
  language,
  players,
  onChangePlayers,
  onNext,
}) => {
  const t = getT(language);

  const handleRename = (id: string, name: string) => {
    onChangePlayers(players.map((p) => (p.id === id ? {...p, name} : p)));
  };

  const handleAdd = () => {
    if (players.length >= 7) return;
    feedback.tap();
    const idx = players.length + 1;
    const defaultName = language === 'ru' ? `Игрок ${idx}` : `Player ${idx}`;
    onChangePlayers([
      ...players,
      {
        id: `p_${Date.now()}_${idx}`,
        name: defaultName,
        colorIndex: (idx - 1) % PLAYER_COLORS.length,
      },
    ]);
  };

  const handleRemove = (id: string) => {
    if (players.length <= 3) return;
    feedback.tap();
    onChangePlayers(players.filter((p) => p.id !== id));
  };

  const handleShuffle = () => {
    feedback.softPop();
    const copy = [...players];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    onChangePlayers(copy);
  };

  const ruleText =
    players.length === 3
      ? t.playerRule3
      : players.length >= 6
        ? t.playerRule67
        : t.playerRule45;

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe">
      <div>
        <SetupProgress step={1} />
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#142B47] dark:text-[#F4F7FB]">
              {t.setupStep1Title}
            </h1>
            <p className="text-xs font-medium text-[#5A718B] dark:text-[#96AFCB]">
              {t.setupStep1Sub}
            </p>
          </div>
          <button
            type="button"
            onClick={handleShuffle}
            className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-white dark:bg-[#162A42] border border-[#142B47]/10 dark:border-white/10 px-3 text-xs font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-95 transition-transform cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#4B93D4]" />
            {t.shuffleSeats}
          </button>
        </div>
      </div>

      {/* Compact zero-scroll player list for 3–7 players */}
      <div className="my-2.5 flex flex-1 min-h-0 flex-col justify-center gap-1.5">
        {players.map((player, index) => {
          const color = PLAYER_COLORS[player.colorIndex % PLAYER_COLORS.length];
          return (
            <div
              key={player.id}
              className="flex items-center gap-2.5 rounded-2xl bg-white dark:bg-[#152840] border border-[#142B47]/8 dark:border-white/8 px-3 py-1.5 shadow-2xs"
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-xs font-extrabold ${color.bg} ${color.text}`}
              >
                {index + 1}
              </div>
              <input
                type="text"
                value={player.name}
                maxLength={18}
                placeholder={t.playerPlaceholder}
                onChange={(e) => handleRename(player.id, e.target.value)}
                className="h-9 flex-1 min-w-0 bg-transparent text-sm font-bold text-[#142B47] dark:text-[#F4F7FB] placeholder:text-[#8BA0B7] focus:outline-none"
              />
              {players.length > 3 && (
                <button
                  type="button"
                  onClick={() => handleRemove(player.id)}
                  aria-label="Remove player"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8A9EB4] hover:text-[#DC3D2E] active:scale-90 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}

        {players.length < 7 && (
          <button
            type="button"
            onClick={handleAdd}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-dashed border-[#4B93D4]/50 bg-[#4B93D4]/5 dark:bg-[#4B93D4]/10 text-xs font-bold text-[#2F72AF] dark:text-[#7AC0FA] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {t.addPlayer} ({players.length}/7)
          </button>
        )}
      </div>

      {/* Rule hint + Next CTA */}
      <div className="space-y-2.5">
        <p className="text-center text-xs font-semibold text-[#536B85] dark:text-[#98B2CE]">
          {ruleText}
        </p>
        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onNext();
          }}
          className="flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 py-3.5 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/20 active:scale-[0.97] transition-transform cursor-pointer"
        >
          {t.next}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </main>
  );
};

interface SetupModeProps {
  language: Language;
  playerCount: number;
  config: GameConfig;
  usedDeckCardIds: string[];
  onChangeConfig: (patch: Partial<GameConfig>) => void;
  onRequestResetDeck: (mode: DeckMode) => void;
  onBack: () => void;
  onNext: () => void;
}

export const SetupModeScreen: React.FC<SetupModeProps> = ({
  language,
  playerCount,
  config,
  usedDeckCardIds,
  onChangeConfig,
  onRequestResetDeck,
  onBack,
  onNext,
}) => {
  const t = getT(language);
  const isThreePlayers = playerCount === 3;
  const counts = getDeckCounts(usedDeckCardIds);

  const modes: Array<{id: FunnyMode; title: string; desc: string}> = [
    {id: 'classic', title: t.modeClassic, desc: t.modeClassicDesc},
    {id: 'whos_talking', title: t.modeWhosTalking, desc: t.modeWhosTalkingDesc},
    {id: 'intermittent', title: t.modeIntermittent, desc: t.modeIntermittentDesc},
  ];

  const handleSelectDeck = (mode: DeckMode) => {
    feedback.tap();
    onChangeConfig({deckMode: mode});
  };

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe">
      <div>
        <SetupProgress step={2} />
        <h1 className="mt-2.5 font-display text-2xl font-extrabold text-[#142B47] dark:text-[#F4F7FB]">
          {t.setupStep2Title}
        </h1>
      </div>

      <div className="my-2 flex flex-1 min-h-0 flex-col justify-center gap-2.5">
        {/* Deck Selector with remaining counter & full-label Reset button */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Full Deck */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectDeck('full')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelectDeck('full');
              }
            }}
            className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition-all active:scale-[0.98] cursor-pointer ${
              config.deckMode === 'full'
                ? 'bg-[#142B47] dark:bg-[#4B93D4] border-transparent text-white shadow-md'
                : 'bg-white dark:bg-[#152840] border-[#142B47]/10 dark:border-white/10 text-[#142B47] dark:text-[#E2ECF7]'
            }`}
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-1">
                <Layers
                  className={`h-5 w-5 shrink-0 ${
                    config.deckMode === 'full' ? 'text-[#F5B23E]' : 'text-[#4B93D4]'
                  }`}
                />
                <span
                  className={`font-mono-num text-[11px] font-bold whitespace-nowrap ${
                    config.deckMode === 'full'
                      ? 'text-white/90'
                      : 'text-[#5A718B] dark:text-[#96AFCB]'
                  }`}
                >
                  {counts.fullRemaining}/{counts.fullTotal}
                </span>
              </div>
              <div className="font-display text-[13px] sm:text-sm font-extrabold leading-tight">
                {t.deckFull}
              </div>
              <div
                className={`mt-0.5 text-[11px] font-medium leading-tight ${
                  config.deckMode === 'full'
                    ? 'text-white/80'
                    : 'text-[#607690] dark:text-[#93ADC8]'
                }`}
              >
                {t.deckLeftWord}: {counts.fullRemaining}
              </div>
            </div>

            <button
              type="button"
              disabled={counts.fullUsed === 0}
              onClick={(e) => {
                e.stopPropagation();
                feedback.tap();
                onRequestResetDeck('full');
              }}
              className={`mt-2.5 flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                counts.fullUsed === 0
                  ? config.deckMode === 'full'
                    ? 'bg-white/10 text-white/45 cursor-not-allowed'
                    : 'bg-[#F0F4FA] dark:bg-[#0E1C2E] text-[#96A8BC] dark:text-[#4F6885] cursor-not-allowed'
                  : config.deckMode === 'full'
                    ? 'bg-white/20 hover:bg-white/28 text-white active:scale-95 cursor-pointer'
                    : 'bg-[#EDF2F8] dark:bg-[#203854] text-[#142B47] dark:text-white active:scale-95 cursor-pointer'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{t.deckResetBtn}</span>
            </button>
          </div>

          {/* Kids Mode Deck */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectDeck('kids')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelectDeck('kids');
              }
            }}
            className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition-all active:scale-[0.98] cursor-pointer ${
              config.deckMode === 'kids'
                ? 'bg-[#E8A025] border-transparent text-white shadow-md'
                : 'bg-white dark:bg-[#152840] border-[#142B47]/10 dark:border-white/10 text-[#142B47] dark:text-[#E2ECF7]'
            }`}
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-1">
                <Star
                  className={`h-5 w-5 shrink-0 fill-current ${
                    config.deckMode === 'kids' ? 'text-white' : 'text-[#E8A025]'
                  }`}
                />
                <span
                  className={`font-mono-num text-[11px] font-bold whitespace-nowrap ${
                    config.deckMode === 'kids'
                      ? 'text-white/95'
                      : 'text-[#5A718B] dark:text-[#96AFCB]'
                  }`}
                >
                  {counts.kidsRemaining}/{counts.kidsTotal}
                </span>
              </div>
              <div className="font-display text-[13px] sm:text-sm font-extrabold leading-tight">
                {t.deckKids}
              </div>
              <div
                className={`mt-0.5 text-[11px] font-medium leading-tight ${
                  config.deckMode === 'kids'
                    ? 'text-white/90'
                    : 'text-[#607690] dark:text-[#93ADC8]'
                }`}
              >
                {t.deckLeftWord}: {counts.kidsRemaining}
              </div>
            </div>

            <button
              type="button"
              disabled={counts.kidsUsed === 0}
              onClick={(e) => {
                e.stopPropagation();
                feedback.tap();
                onRequestResetDeck('kids');
              }}
              className={`mt-2.5 flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                counts.kidsUsed === 0
                  ? config.deckMode === 'kids'
                    ? 'bg-white/15 text-white/55 cursor-not-allowed'
                    : 'bg-[#F0F4FA] dark:bg-[#0E1C2E] text-[#96A8BC] dark:text-[#4F6885] cursor-not-allowed'
                  : config.deckMode === 'kids'
                    ? 'bg-white/25 hover:bg-white/35 text-white active:scale-95 cursor-pointer'
                    : 'bg-[#EDF2F8] dark:bg-[#203854] text-[#142B47] dark:text-white active:scale-95 cursor-pointer'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{t.deckResetBtn}</span>
            </button>
          </div>
        </div>

        {/* Double Sound Tokens Toggle */}
        <button
          type="button"
          disabled={isThreePlayers}
          onClick={() => {
            feedback.tap();
            onChangeConfig({useDoubleSound: !config.useDoubleSound});
          }}
          className={`flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#152840] border border-[#142B47]/10 dark:border-white/10 px-4 py-3 text-left transition-opacity ${
            isThreePlayers ? 'opacity-55 cursor-not-allowed' : 'active:scale-[0.99] cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <DoubleSoundBadgeIcon variant="light" className="h-7 w-7 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#142B47] dark:text-white">
                {t.doubleSoundLabel}
              </div>
              <div className="text-xs text-[#5E748E] dark:text-[#96AFCB]">
                {isThreePlayers ? t.doubleSoundDisabled3 : t.doubleSoundDesc}
              </div>
            </div>
          </div>
          <div
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              !isThreePlayers && config.useDoubleSound
                ? 'bg-[#EB5E3C]'
                : 'bg-[#CBD6E2] dark:bg-[#27405D]'
            }`}
          >
            <div
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                !isThreePlayers && config.useDoubleSound ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </div>
        </button>

        {/* Funny Game Modes */}
        <div>
          <div className="mb-1.5 px-1 text-xs font-bold text-[#5A718B] dark:text-[#96AFCB]">
            {t.funnyModeTitle}
          </div>
          <div className="flex flex-col gap-1.5">
            {modes.map((m) => {
              const selected = config.funnyMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    feedback.tap();
                    onChangeConfig({funnyMode: m.id});
                  }}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-2.5 text-left transition-all active:scale-[0.99] cursor-pointer ${
                    selected
                      ? 'bg-[#142B47]/6 dark:bg-[#4B93D4]/20 border-[#EB5E3C] dark:border-[#68B2F2]'
                      : 'bg-white dark:bg-[#152840] border-[#142B47]/8 dark:border-white/8'
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-sm font-bold text-[#142B47] dark:text-white">
                      {m.title}
                    </div>
                    <div className="text-[11px] font-medium text-[#5E748E] dark:text-[#98B2CE] leading-snug">
                      {m.desc}
                    </div>
                  </div>
                  <div
                    className={`h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                      selected
                        ? 'border-[#EB5E3C] bg-[#EB5E3C]'
                        : 'border-[#B6C5D6] dark:border-[#496380]'
                    }`}
                  >
                    {selected && <div className="h-2 w-2 rounded-full bg-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Wizard Nav */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => {
            feedback.tap();
            onBack();
          }}
          className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl bg-[#E8EEF6] dark:bg-[#192F49] px-4 font-display text-sm font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-[0.97] transition-transform cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </button>
        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onNext();
          }}
          className="col-span-2 flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/20 active:scale-[0.97] transition-transform cursor-pointer"
        >
          {t.next}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </main>
  );
};

interface SetupTimerProps {
  language: Language;
  players: Player[];
  config: GameConfig;
  firstGuesserIndex: number;
  onChangeTimer: (seconds: number) => void;
  onChangeFirstGuesser: (index: number) => void;
  onBack: () => void;
  onStartMatch: () => void;
}

export const SetupTimerScreen: React.FC<SetupTimerProps> = ({
  language,
  players,
  config,
  firstGuesserIndex,
  onChangeTimer,
  onChangeFirstGuesser,
  onBack,
  onStartMatch,
}) => {
  const t = getT(language);
  const timerOptions = [10, 13, 15, 20, 30];

  return (
    <main className="animate-screen-enter mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-1 pb-safe">
      <div>
        <SetupProgress step={3} />
        <h1 className="mt-3 font-display text-2xl font-extrabold text-[#142B47] dark:text-[#F4F7FB]">
          {t.setupStep3Title}
        </h1>
        <p className="text-xs font-medium text-[#5A718B] dark:text-[#96AFCB]">
          {t.setupStep3Sub}
        </p>
      </div>

      <div className="my-2 flex flex-1 min-h-0 flex-col justify-center gap-4">
        {/* Timer Selector */}
        <div className="rounded-3xl bg-white dark:bg-[#152840] border border-[#142B47]/8 dark:border-white/8 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#142B47] dark:text-white">
              <Clock className="h-4 w-4 text-[#EB5E3C]" />
              {t.timerLabel}
            </div>
            <span className="font-mono-num text-xl font-extrabold text-[#EB5E3C]">
              {config.timerSeconds} {t.sec}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {timerOptions.map((sec) => {
              const active = config.timerSeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    feedback.tap();
                    onChangeTimer(sec);
                  }}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl font-mono-num text-sm font-bold transition-all active:scale-95 cursor-pointer ${
                    active
                      ? 'bg-[#EB5E3C] text-white shadow-md shadow-[#EB5E3C]/25'
                      : 'bg-[#F0F4FA] dark:bg-[#0D1A2B] text-[#142B47] dark:text-[#C8D8EA]'
                  }`}
                >
                  <span>{sec}</span>
                  {sec === 13 && (
                    <span
                      className={`text-[9px] font-sans font-bold leading-none mt-0.5 ${
                        active ? 'text-white/90' : 'text-[#4B93D4]'
                      }`}
                    >
                      {t.official}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* First Guesser Picker */}
        <div className="rounded-3xl bg-white dark:bg-[#152840] border border-[#142B47]/8 dark:border-white/8 p-4">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-bold text-[#142B47] dark:text-white">
              {t.firstGuesserLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                feedback.softPop();
                const rnd = Math.floor(Math.random() * players.length);
                onChangeFirstGuesser(rnd);
              }}
              className="flex min-h-[34px] items-center gap-1 rounded-xl bg-[#EDF2F8] dark:bg-[#203854] px-2.5 text-xs font-bold text-[#142B47] dark:text-white active:scale-95 transition-transform cursor-pointer"
            >
              <Dices className="h-3.5 w-3.5 text-[#4B93D4]" />
              {t.randomPick}
            </button>
          </div>
          <p className="mb-3 text-[11px] font-medium text-[#607690] dark:text-[#93ADC8]">
            {t.firstGuesserHint}
          </p>

          <div className="grid grid-cols-2 gap-2">
            {players.map((p, idx) => {
              const selected = idx === firstGuesserIndex;
              const color = PLAYER_COLORS[p.colorIndex % PLAYER_COLORS.length];
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    feedback.tap();
                    onChangeFirstGuesser(idx);
                  }}
                  className={`flex min-h-[44px] items-center gap-2 rounded-2xl border px-3 py-2 text-left transition-all active:scale-[0.97] cursor-pointer ${
                    selected
                      ? 'bg-[#142B47] dark:bg-[#4B93D4] border-transparent text-white shadow-sm'
                      : 'bg-[#F5F8FC] dark:bg-[#0D1A2B] border-transparent text-[#142B47] dark:text-[#D2E0F0]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${color.bg} ${color.text}`}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate text-xs font-bold">{p.name.trim() || `#${idx + 1}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Wizard Nav */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => {
            feedback.tap();
            onBack();
          }}
          className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl bg-[#E8EEF6] dark:bg-[#192F49] px-4 font-display text-sm font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-[0.97] transition-transform cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </button>
        <button
          type="button"
          onClick={() => {
            feedback.timerStart();
            onStartMatch();
          }}
          className="col-span-2 flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
        >
          <Play className="h-5 w-5 fill-current" />
          {t.startMatch}
        </button>
      </div>
    </main>
  );
};

const SetupProgress: React.FC<{step: 1 | 2 | 3}> = ({step}) => (
  <div className="grid grid-cols-3 gap-2" aria-label={`Step ${step} of 3`}>
    {[1, 2, 3].map((n) => (
      <div
        key={n}
        className={`h-1.5 rounded-full transition-colors ${
          n <= step ? 'bg-[#EB5E3C]' : 'bg-[#142B47]/12 dark:bg-white/15'
        }`}
      />
    ))}
  </div>
);
