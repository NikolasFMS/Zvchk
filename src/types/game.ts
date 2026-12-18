export type Language = 'ru' | 'en';
export type ThemeMode = 'light' | 'dark';

export type DeckMode = 'full' | 'kids';
export type FunnyMode = 'classic' | 'whos_talking' | 'intermittent';

export interface SoundCard {
  id: string;
  ru: string;
  en: string;
  isKids: boolean;
}

export interface NumberedToken {
  number: number; // 1..20
  brokenHearts: 1 | 2 | 3;
}

export interface Player {
  id: string;
  name: string;
  colorIndex: number; // 0..6
}

export interface DoubleSoundState {
  lightBlue: 'on_board' | 'active' | 'discarded';
  darkNavy: 'on_board' | 'active' | 'discarded';
  lightBlueOwnerId: string | null;
  darkNavyOwnerId: string | null;
}

export interface ActorAssignment {
  playerId: string;
  tokens: number[]; // 1 token normally, 2 tokens for 3p or Double Sound holder
  revealed: boolean;
}

export interface RoundResolution {
  guessedNumbers: number[];
  unguessedTokens: Array<{
    number: number;
    brokenHearts: number;
    playerId: string;
  }>;
  progressBefore: number;
  progressAfter: number;
  heartsLost: number;
  frustrationBefore: number;
  frustrationAfter: number;
  newlyUnlockedSlots: number[];
  newlyUnlockedDouble: Array<'lightBlue' | 'darkNavy'>;
  removedDouble: Array<'lightBlue' | 'darkNavy'>;
  endedByMistakeCardNumber: number | null;
  outcome: 'continue' | 'victory' | 'defeat';
}

export type GameScreen =
  | 'home'
  | 'setup_players'
  | 'setup_mode'
  | 'setup_timer'
  | 'round_intro'
  | 'guesser_preview'
  | 'secret_assign'
  | 'recording_timer'
  | 'guessing'
  | 'round_results'
  | 'victory'
  | 'defeat';

export interface GameConfig {
  deckMode: DeckMode;
  funnyMode: FunnyMode;
  useDoubleSound: boolean;
  timerSeconds: number;
}

export interface ActiveMatch {
  id: string;
  startedAt: number;
  screen: Exclude<GameScreen, 'home' | 'setup_players' | 'setup_mode' | 'setup_timer'>;
  config: GameConfig;
  players: Player[];
  round: number;
  guesserIndex: number;
  directorIndex: number | null; // active for 6-7 players (3rd left of guesser)
  progressPos: number; // 0 (start) -> 1..10 (slots 11..20) -> 11 (Crown victory!)
  frustrationPos: number; // 0 (start heart) -> maxFrustration (broken heart defeat!)
  maxFrustration: number; // 12 on Side A (4/6p), 14 on Side B (3/5/7p)
  doubleSound: DoubleSoundState;
  unlockedMaxSlot: number; // starts at 10, up to 20
  boardCards: Record<number, SoundCard>; // slot 1..unlockedMaxSlot -> card
  deckOrder: string[]; // remaining card IDs
  usedCardIds: string[];
  // Current round state
  assignments: ActorAssignment[];
  currentAssignIndex: number;
  guessedNumbers: number[];
  mistakeCardNumber: number | null;
  lastResolution: RoundResolution | null;
  totalSoundsGuessed: number;
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  wakeLockEnabled: boolean;
}

export interface SavedPreferences {
  players: Player[];
  lastConfig: GameConfig;
  usedDeckCardIds: string[];
}
