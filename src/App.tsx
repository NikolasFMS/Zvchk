import {useEffect, useState} from 'react';
import {WifiOff} from 'lucide-react';
import type {ActiveMatch, AppSettings, GameConfig, GameScreen, Player, SavedPreferences} from './types/game';
import {getT} from './data/i18n';
import {
  loadActiveMatch,
  loadPreferences,
  loadSettings,
  reinstallAppPreservingSaves,
  saveActiveMatch,
  savePreferences,
  saveSettings,
} from './utils/storage';
import {
  applyResolutionAndAdvance,
  computeRoundResolution,
  createNewMatch,
  dealRoundAssignments,
  getAllAssignedNumbers,
  resetUsedDeckCards,
} from './utils/gameEngine';
import {feedback} from './utils/audioHaptics';
import {useOnlineStatus, usePWAInstall, useReloadProtection, useWakeLock} from './hooks/usePWA';
import {SoundBoxBackground} from './components/BrandArt';
import {Header} from './components/Header';
import {ConfirmModal} from './components/ConfirmModal';
import {SettingsModal} from './components/SettingsModal';
import {HomeScreen} from './components/HomeScreen';
import {SetupModeScreen, SetupPlayersScreen, SetupTimerScreen} from './components/SetupScreens';
import {RoundIntroScreen} from './components/RoundIntroScreen';
import {GuesserPreviewScreen} from './components/GuesserPreviewScreen';
import {SecretAssignScreen} from './components/SecretAssignScreen';
import {RecordingTimerScreen} from './components/RecordingTimerScreen';
import {GuessingScreen} from './components/GuessingScreen';
import {RoundResultsScreen} from './components/RoundResultsScreen';
import {EndGameScreen} from './components/EndGameScreen';

type ModalIntent =
  | null
  | 'exit_home'
  | 'delete_saved'
  | 'replace_saved'
  | 'reinstall_app'
  | 'reset_deck_full'
  | 'reset_deck_kids';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [prefs, setPrefs] = useState<SavedPreferences>(() => loadPreferences());
  const [savedMatch, setSavedMatch] = useState<ActiveMatch | null>(() => loadActiveMatch());
  const [screen, setScreen] = useState<GameScreen>('home');
  const [firstGuesserIndex, setFirstGuesserIndex] = useState<number>(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modalIntent, setModalIntent] = useState<ModalIntent>(null);

  const isOnline = useOnlineStatus();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const {supported: wakeLockSupported} = useWakeLock(settings.wakeLockEnabled);

  const t = getT(settings.language);

  // Strip cache-bust query param after safe reinstall reload
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('refresh')) {
        url.searchParams.delete('refresh');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // Ignore in sandboxed iframes
    }
  }, []);

  // Sync audio & haptics engine with settings
  useEffect(() => {
    feedback.soundEnabled = settings.soundEnabled;
    feedback.hapticsEnabled = settings.hapticsEnabled;
  }, [settings.soundEnabled, settings.hapticsEnabled]);

  // Sync Light/Dark theme class, dynamic theme-color meta tag for iPhone status bar, and persist
  useEffect(() => {
    saveSettings(settings);
    const root = document.documentElement;
    root.classList.add('theme-transition');
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', settings.theme === 'dark' ? '#0B1624' : '#F7F9FC');
    }
    const timer = window.setTimeout(() => root.classList.remove('theme-transition'), 280);
    return () => window.clearTimeout(timer);
  }, [settings]);

  // Persist players & last config automatically between matches
  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  // Persist active match on every transition
  useEffect(() => {
    saveActiveMatch(savedMatch);
  }, [savedMatch]);

  const isInActiveFlow = screen !== 'home';

  // Protect against accidental reload or mobile swipe-back during setup or match
  useReloadProtection(isInActiveFlow, () => {
    setModalIntent('exit_home');
  });

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({...prev, ...patch}));
  };

  const updatePlayers = (players: Player[]) => {
    setPrefs((prev) => ({...prev, players}));
    setFirstGuesserIndex((prev) => (prev >= players.length ? 0 : prev));
  };

  const updateConfig = (patch: Partial<GameConfig>) => {
    setPrefs((prev) => ({
      ...prev,
      lastConfig: {...prev.lastConfig, ...patch},
    }));
  };

  const updateMatch = (updater: (m: ActiveMatch) => ActiveMatch) => {
    setSavedMatch((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      setScreen(next.screen);
      return next;
    });
  };

  // Home screen actions
  const handleStartNewClick = () => {
    if (savedMatch && savedMatch.screen !== 'victory' && savedMatch.screen !== 'defeat') {
      setModalIntent('replace_saved');
    } else {
      setScreen('setup_players');
    }
  };

  const handleContinueSaved = () => {
    if (!savedMatch) return;
    setScreen(savedMatch.screen);
  };

  const handleStartMatch = () => {
    const cleanPlayers = prefs.players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || (settings.language === 'ru' ? `Игрок ${idx + 1}` : `Player ${idx + 1}`),
    }));

    const {match: newMatch, nextPersistedUsedIds} = createNewMatch(
      cleanPlayers,
      prefs.lastConfig,
      firstGuesserIndex,
      prefs.usedDeckCardIds
    );
    setPrefs((prev) => ({
      ...prev,
      players: cleanPlayers,
      usedDeckCardIds: nextPersistedUsedIds,
    }));
    setSavedMatch(newMatch);
    setScreen(newMatch.screen);
  };

  // Gameplay transitions
  const handleAssignDoubleOwner = (token: 'lightBlue' | 'darkNavy', playerId: string) => {
    updateMatch((m) => {
      const ds = {...m.doubleSound};
      if (token === 'lightBlue') {
        ds.lightBlueOwnerId = playerId;
        // Avoid same player holding both if there are other soundmakers
        if (ds.darkNavyOwnerId === playerId) {
          const alt = m.players.find(
            (p, idx) => idx !== m.guesserIndex && idx !== m.directorIndex && p.id !== playerId
          );
          if (alt) ds.darkNavyOwnerId = alt.id;
        }
      } else {
        ds.darkNavyOwnerId = playerId;
        if (ds.lightBlueOwnerId === playerId) {
          const alt = m.players.find(
            (p, idx) => idx !== m.guesserIndex && idx !== m.directorIndex && p.id !== playerId
          );
          if (alt) ds.lightBlueOwnerId = alt.id;
        }
      }
      return {...m, doubleSound: ds};
    });
  };

  const handleProceedToPreview = () => {
    updateMatch((m) => ({...m, screen: 'guesser_preview'}));
  };

  const handleGlassesOn = () => {
    updateMatch((m) => {
      const assignments = dealRoundAssignments(m);
      return {
        ...m,
        assignments,
        currentAssignIndex: 0,
        guessedNumbers: [],
        mistakeCardNumber: null,
        lastResolution: null,
        screen: 'secret_assign',
      };
    });
  };

  const handleMarkRevealed = (assignIndex: number) => {
    updateMatch((m) => ({
      ...m,
      assignments: m.assignments.map((a, idx) =>
        idx === assignIndex ? {...a, revealed: true} : a
      ),
    }));
  };

  const handleNextActor = () => {
    updateMatch((m) => {
      if (m.currentAssignIndex < m.assignments.length - 1) {
        return {...m, currentAssignIndex: m.currentAssignIndex + 1};
      }
      return {...m, screen: 'recording_timer'};
    });
  };

  const handleProceedToGuessing = () => {
    updateMatch((m) => ({...m, screen: 'guessing'}));
  };

  const handleConfirmGuess = (slotNumber: number) => {
    updateMatch((m) => {
      const assigned = getAllAssignedNumbers(m.assignments);
      if (assigned.includes(slotNumber)) {
        const nextGuessed = m.guessedNumbers.includes(slotNumber)
          ? m.guessedNumbers
          : [...m.guessedNumbers, slotNumber];
        return {
          ...m,
          guessedNumbers: nextGuessed,
        };
      }
      return {
        ...m,
        mistakeCardNumber: slotNumber,
      };
    });
  };

  const handleFinishGuessing = () => {
    updateMatch((m) => {
      const resolution = computeRoundResolution(m, m.guessedNumbers, m.mistakeCardNumber);
      return {
        ...m,
        lastResolution: resolution,
        screen: 'round_results',
      };
    });
  };

  const handleContinueAfterResults = () => {
    if (!savedMatch) return;
    const {match: nextMatch, nextPersistedUsedIds} = applyResolutionAndAdvance(
      savedMatch,
      prefs.usedDeckCardIds
    );
    if (nextPersistedUsedIds !== prefs.usedDeckCardIds) {
      setPrefs((prev) => ({...prev, usedDeckCardIds: nextPersistedUsedIds}));
    }
    setSavedMatch(nextMatch);
    setScreen(nextMatch.screen);
  };

  const handlePlayAgain = () => {
    setSavedMatch(null);
    setScreen('setup_players');
  };

  const handleGoHomeFromEnd = () => {
    setSavedMatch(null);
    setScreen('home');
  };

  const handleLogoClick = () => {
    if (screen === 'home') {
      feedback.softPop();
      return;
    }
    feedback.tap();
    setModalIntent('exit_home');
  };

  const handleConfirmModal = async () => {
    const intent = modalIntent;
    setModalIntent(null);
    feedback.softPop();

    if (intent === 'exit_home') {
      setScreen('home');
    } else if (intent === 'delete_saved') {
      setSavedMatch(null);
    } else if (intent === 'replace_saved') {
      setSavedMatch(null);
      setScreen('setup_players');
    } else if (intent === 'reinstall_app') {
      setSettingsOpen(false);
      await reinstallAppPreservingSaves(savedMatch, settings, prefs);
    } else if (intent === 'reset_deck_full') {
      setPrefs((prev) => ({
        ...prev,
        usedDeckCardIds: resetUsedDeckCards(prev.usedDeckCardIds, 'full'),
      }));
    } else if (intent === 'reset_deck_kids') {
      setPrefs((prev) => ({
        ...prev,
        usedDeckCardIds: resetUsedDeckCards(prev.usedDeckCardIds, 'kids'),
      }));
    }
  };

  const activeModalConfig =
    modalIntent === 'exit_home'
      ? {
          title: t.confirmExitTitle,
          body: t.confirmExitBody,
          confirm: t.confirmExitAction,
          tone: 'primary' as const,
        }
      : modalIntent === 'delete_saved'
        ? {
            title: t.confirmDeleteTitle,
            body: t.confirmDeleteBody,
            confirm: t.confirmDeleteAction,
            tone: 'danger' as const,
          }
        : modalIntent === 'replace_saved'
          ? {
              title: t.confirmNewGameTitle,
              body: t.confirmNewGameBody,
              confirm: t.confirmNewGameAction,
              tone: 'primary' as const,
            }
          : modalIntent === 'reinstall_app'
            ? {
                title: t.confirmReinstallTitle,
                body: t.confirmReinstallBody,
                confirm: t.confirmReinstallAction,
                tone: 'primary' as const,
              }
            : modalIntent === 'reset_deck_full'
              ? {
                  title: t.confirmResetDeckTitle,
                  body: t.confirmResetDeckBodyFull,
                  confirm: t.confirmResetDeckAction,
                  tone: 'primary' as const,
                }
              : modalIntent === 'reset_deck_kids'
                ? {
                    title: t.confirmResetDeckTitle,
                    body: t.confirmResetDeckBodyKids,
                    confirm: t.confirmResetDeckAction,
                    tone: 'primary' as const,
                  }
                : null;

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F7F9FC] dark:bg-[#0B1624] text-[#142B47] dark:text-[#F4F7FB]">
      <SoundBoxBackground />

      {/* Minimal 3-control Header: Logo (Exit modal), Language (RU/EN), Settings */}
      <Header
        language={settings.language}
        isOnHome={screen === 'home'}
        onLogoClick={handleLogoClick}
        onToggleLanguage={() => {
          feedback.tap();
          updateSettings({language: settings.language === 'ru' ? 'en' : 'ru'});
        }}
        onOpenSettings={() => {
          feedback.tap();
          setSettingsOpen(true);
        }}
      />

      {/* Non-intrusive offline indicator */}
      {!isOnline && (
        <div className="relative z-20 mx-auto flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold text-[#D18B12] dark:text-[#F5B23E]">
          <WifiOff className="h-3.5 w-3.5" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {/* Sequential One-Screen Game Views */}
      {screen === 'home' && (
        <HomeScreen
          language={settings.language}
          savedMatch={
            savedMatch && savedMatch.screen !== 'victory' && savedMatch.screen !== 'defeat'
              ? savedMatch
              : null
          }
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          onStartNew={handleStartNewClick}
          onContinue={handleContinueSaved}
          onDeleteSaved={() => setModalIntent('delete_saved')}
          onInstallPWA={() => {
            install();
          }}
          onOpenSettingsForIOS={() => setSettingsOpen(true)}
        />
      )}

      {screen === 'setup_players' && (
        <SetupPlayersScreen
          language={settings.language}
          players={prefs.players}
          onChangePlayers={updatePlayers}
          onNext={() => setScreen('setup_mode')}
        />
      )}

      {screen === 'setup_mode' && (
        <SetupModeScreen
          language={settings.language}
          playerCount={prefs.players.length}
          config={prefs.lastConfig}
          usedDeckCardIds={prefs.usedDeckCardIds}
          onChangeConfig={updateConfig}
          onRequestResetDeck={(mode) =>
            setModalIntent(mode === 'full' ? 'reset_deck_full' : 'reset_deck_kids')
          }
          onBack={() => setScreen('setup_players')}
          onNext={() => setScreen('setup_timer')}
        />
      )}

      {screen === 'setup_timer' && (
        <SetupTimerScreen
          language={settings.language}
          players={prefs.players}
          config={prefs.lastConfig}
          firstGuesserIndex={firstGuesserIndex}
          onChangeTimer={(timerSeconds) => updateConfig({timerSeconds})}
          onChangeFirstGuesser={setFirstGuesserIndex}
          onBack={() => setScreen('setup_mode')}
          onStartMatch={handleStartMatch}
        />
      )}

      {screen === 'round_intro' && savedMatch && (
        <RoundIntroScreen
          language={settings.language}
          match={savedMatch}
          onAssignDoubleOwner={handleAssignDoubleOwner}
          onProceedToPreview={handleProceedToPreview}
        />
      )}

      {screen === 'guesser_preview' && savedMatch && (
        <GuesserPreviewScreen
          language={settings.language}
          match={savedMatch}
          onGlassesOn={handleGlassesOn}
        />
      )}

      {screen === 'secret_assign' && savedMatch && (
        <SecretAssignScreen
          language={settings.language}
          match={savedMatch}
          onMarkRevealed={handleMarkRevealed}
          onNextActor={handleNextActor}
        />
      )}

      {screen === 'recording_timer' && savedMatch && (
        <RecordingTimerScreen
          language={settings.language}
          match={savedMatch}
          onProceedToGuessing={handleProceedToGuessing}
        />
      )}

      {screen === 'guessing' && savedMatch && (
        <GuessingScreen
          language={settings.language}
          match={savedMatch}
          onConfirmGuess={handleConfirmGuess}
          onFinishGuessing={handleFinishGuessing}
        />
      )}

      {screen === 'round_results' && savedMatch && (
        <RoundResultsScreen
          language={settings.language}
          match={savedMatch}
          onContinueNext={handleContinueAfterResults}
        />
      )}

      {(screen === 'victory' || screen === 'defeat') && savedMatch && (
        <EndGameScreen
          language={settings.language}
          match={savedMatch}
          variant={screen}
          onPlayAgain={handlePlayAgain}
          onGoHome={handleGoHomeFromEnd}
        />
      )}

      {/* Settings & Rules Drawer */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        wakeLockSupported={wakeLockSupported}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstallPWA={() => {
          install();
        }}
        onUpdateSettings={updateSettings}
        onRequestReinstall={() => setModalIntent('reinstall_app')}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Action Confirmation Modal */}
      <ConfirmModal
        open={activeModalConfig !== null}
        title={activeModalConfig?.title || ''}
        body={activeModalConfig?.body || ''}
        confirmLabel={activeModalConfig?.confirm || t.done}
        cancelLabel={t.cancel}
        tone={activeModalConfig?.tone || 'primary'}
        onConfirm={handleConfirmModal}
        onCancel={() => setModalIntent(null)}
      />
    </div>
  );
}
