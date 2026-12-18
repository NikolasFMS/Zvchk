import {
  ALL_CARDS,
  CARD_BY_ID,
  NUMBERED_TOKENS,
  SOUND_TRACK_CROWN_POS,
  getBoardSideSpec,
} from '../data/cards';
import type {
  ActiveMatch,
  ActorAssignment,
  DoubleSoundState,
  GameConfig,
  Player,
  RoundResolution,
  SoundCard,
} from '../types/game';

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * In 6 or 7 player games, the Recording Director (Звукорежиссёр) is the 3rd player
 * to the left of the Guesser (rulebook page 3).
 */
export function getDirectorIndex(playerCount: number, guesserIndex: number): number | null {
  if (playerCount < 6) return null;
  return (guesserIndex + 3) % playerCount;
}

export function getSoundmakerPlayers(
  players: Player[],
  guesserIndex: number,
  directorIndex: number | null
): Player[] {
  return players.filter((_, idx) => idx !== guesserIndex && idx !== directorIndex);
}

/**
 * Draws the next card from the deck, reshuffling used cards cleanly if the deck ever runs low.
 */
function drawCardFromDeck(
  deckOrder: string[],
  usedCardIds: string[],
  deckMode: 'full' | 'kids',
  activeBoardIds: Set<string>
): {card: SoundCard; nextDeck: string[]; nextUsed: string[]} {
  let pool = [...deckOrder];
  let used = [...usedCardIds];

  if (pool.length === 0) {
    const allowed = ALL_CARDS.filter(
      (c) => (deckMode === 'full' || c.isKids) && !activeBoardIds.has(c.id)
    ).map((c) => c.id);
    pool = shuffleArray(allowed);
    used = [];
  }

  const nextId = pool.shift()!;
  const card = CARD_BY_ID[nextId] || ALL_CARDS[0];
  return {card, nextDeck: pool, nextUsed: used};
}

/**
 * Ensures any active Double Sound tokens are assigned to valid Soundmakers
 * (never the Guesser, never the Director, and distinct players whenever possible).
 */
export function normalizeDoubleSoundOwners(
  doubleSound: DoubleSoundState,
  players: Player[],
  guesserIndex: number,
  directorIndex: number | null
): DoubleSoundState {
  const eligible = getSoundmakerPlayers(players, guesserIndex, directorIndex);
  const eligibleIds = new Set(eligible.map((p) => p.id));

  let lightOwner =
    doubleSound.lightBlue === 'active' &&
    doubleSound.lightBlueOwnerId &&
    eligibleIds.has(doubleSound.lightBlueOwnerId)
      ? doubleSound.lightBlueOwnerId
      : null;

  let darkOwner =
    doubleSound.darkNavy === 'active' &&
    doubleSound.darkNavyOwnerId &&
    eligibleIds.has(doubleSound.darkNavyOwnerId)
      ? doubleSound.darkNavyOwnerId
      : null;

  if (doubleSound.lightBlue === 'active' && !lightOwner && eligible.length > 0) {
    const candidate = eligible.find((p) => p.id !== darkOwner) || eligible[0];
    lightOwner = candidate.id;
  }

  if (doubleSound.darkNavy === 'active' && !darkOwner && eligible.length > 0) {
    const candidate = eligible.find((p) => p.id !== lightOwner) || eligible[0];
    darkOwner = candidate.id;
  }

  if (doubleSound.lightBlue !== 'active') lightOwner = null;
  if (doubleSound.darkNavy !== 'active') darkOwner = null;

  return {
    ...doubleSound,
    lightBlueOwnerId: lightOwner,
    darkNavyOwnerId: darkOwner,
  };
}

export function createNewMatch(
  players: Player[],
  config: GameConfig,
  firstGuesserIndex: number
): ActiveMatch {
  const sanitizedConfig: GameConfig = {
    ...config,
    // Rulebook page 3: Double Sound tokens are never used in 3-player games
    useDoubleSound: players.length === 3 ? false : config.useDoubleSound,
  };

  const spec = getBoardSideSpec(players.length);
  const poolIds = shuffleArray(
    ALL_CARDS.filter((c) => sanitizedConfig.deckMode === 'full' || c.isKids).map((c) => c.id)
  );

  const boardCards: Record<number, SoundCard> = {};
  const remainingDeck = [...poolIds];
  for (let slot = 1; slot <= 10; slot++) {
    const id = remainingDeck.shift()!;
    boardCards[slot] = CARD_BY_ID[id];
  }

  const safeGuesser = ((firstGuesserIndex % players.length) + players.length) % players.length;
  const directorIndex = getDirectorIndex(players.length, safeGuesser);

  const initialDouble: DoubleSoundState = {
    lightBlue: sanitizedConfig.useDoubleSound ? 'on_board' : 'discarded',
    darkNavy: sanitizedConfig.useDoubleSound ? 'on_board' : 'discarded',
    lightBlueOwnerId: null,
    darkNavyOwnerId: null,
  };

  return {
    id: `match_${Date.now()}`,
    startedAt: Date.now(),
    screen: 'round_intro',
    config: sanitizedConfig,
    players,
    round: 1,
    guesserIndex: safeGuesser,
    directorIndex,
    progressPos: 0,
    frustrationPos: 0,
    maxFrustration: spec.maxFrustration,
    doubleSound: initialDouble,
    unlockedMaxSlot: 10,
    boardCards,
    deckOrder: remainingDeck,
    usedCardIds: [],
    assignments: [],
    currentAssignIndex: 0,
    guessedNumbers: [],
    mistakeCardNumber: null,
    lastResolution: null,
    totalSoundsGuessed: 0,
  };
}

/**
 * Deals secret numbered tokens from the Sound Bag (1..unlockedMaxSlot) to every Soundmaker.
 */
export function dealRoundAssignments(match: ActiveMatch): ActorAssignment[] {
  const soundmakers = getSoundmakerPlayers(match.players, match.guesserIndex, match.directorIndex);
  const bag = shuffleArray(
    Array.from({length: match.unlockedMaxSlot}, (_, i) => i + 1)
  );

  const isThreePlayer = match.players.length === 3;
  return soundmakers.map((player) => {
    let count = isThreePlayer ? 2 : 1;
    if (!isThreePlayer) {
      if (
        match.doubleSound.lightBlue === 'active' &&
        match.doubleSound.lightBlueOwnerId === player.id
      ) {
        count += 1;
      }
      if (
        match.doubleSound.darkNavy === 'active' &&
        match.doubleSound.darkNavyOwnerId === player.id
      ) {
        count += 1;
      }
    }
    const tokens = bag.splice(0, Math.min(count, bag.length)).sort((a, b) => a - b);
    return {
      playerId: player.id,
      tokens,
      revealed: false,
    };
  });
}

export function getAllAssignedNumbers(assignments: ActorAssignment[]): number[] {
  return assignments.flatMap((a) => a.tokens);
}

export function findPlayerForToken(match: ActiveMatch, tokenNumber: number): Player | null {
  const assignment = match.assignments.find((a) => a.tokens.includes(tokenNumber));
  if (!assignment) return null;
  return match.players.find((p) => p.id === assignment.playerId) || null;
}

/**
 * Resolves the Guessing phase according to exact Sound Box / Озвучка cleanup rules (pages 6–8).
 */
export function computeRoundResolution(
  match: ActiveMatch,
  guessedNumbers: number[],
  mistakeCardNumber: number | null
): RoundResolution {
  const spec = getBoardSideSpec(match.players.length);
  const guessedSet = new Set(guessedNumbers);

  const unguessedTokens: RoundResolution['unguessedTokens'] = [];
  for (const assign of match.assignments) {
    for (const num of assign.tokens) {
      if (!guessedSet.has(num)) {
        unguessedTokens.push({
          number: num,
          brokenHearts: NUMBERED_TOKENS[num]?.brokenHearts ?? 1,
          playerId: assign.playerId,
        });
      }
    }
  }

  const heartsLost = unguessedTokens.reduce((sum, item) => sum + item.brokenHearts, 0);
  const frustrationBefore = match.frustrationPos;
  const frustrationAfter = Math.min(match.maxFrustration, frustrationBefore + heartsLost);

  // Check if Frustration removes Double Sound tokens
  const removedDouble: Array<'lightBlue' | 'darkNavy'> = [];
  if (
    match.doubleSound.lightBlue !== 'discarded' &&
    frustrationBefore < spec.lightBlueRemoveFrustration &&
    frustrationAfter >= spec.lightBlueRemoveFrustration
  ) {
    removedDouble.push('lightBlue');
  }
  if (
    match.doubleSound.darkNavy !== 'discarded' &&
    frustrationBefore < spec.darkNavyRemoveFrustration &&
    frustrationAfter >= spec.darkNavyRemoveFrustration
  ) {
    removedDouble.push('darkNavy');
  }

  // Rulebook page 8: If the heart reaches Broken Heart, game ends IMMEDIATELY
  // and the Progress Marker does NOT move!
  if (frustrationAfter >= match.maxFrustration) {
    return {
      guessedNumbers,
      unguessedTokens,
      progressBefore: match.progressPos,
      progressAfter: match.progressPos,
      heartsLost,
      frustrationBefore,
      frustrationAfter,
      newlyUnlockedSlots: [],
      newlyUnlockedDouble: [],
      removedDouble,
      endedByMistakeCardNumber: mistakeCardNumber,
      outcome: 'defeat',
    };
  }

  const progressBefore = match.progressPos;
  const progressAfter = Math.min(SOUND_TRACK_CROWN_POS, progressBefore + guessedNumbers.length);

  // Newly unlocked numbered slots (progress 1 -> slot 11, ..., progress 10 -> slot 20)
  const newlyUnlockedSlots: number[] = [];
  const oldMax = Math.min(20, 10 + progressBefore);
  const newMax = Math.min(20, 10 + Math.min(10, progressAfter));
  for (let slot = oldMax + 1; slot <= newMax; slot++) {
    newlyUnlockedSlots.push(slot);
  }

  // Check Double Sound token unlocks on the Sound Track (only if still on_board and not just removed)
  const newlyUnlockedDouble: Array<'lightBlue' | 'darkNavy'> = [];
  if (
    match.config.useDoubleSound &&
    match.players.length > 3 &&
    match.doubleSound.lightBlue === 'on_board' &&
    !removedDouble.includes('lightBlue') &&
    progressBefore < spec.lightBlueUnlockProgress &&
    progressAfter >= spec.lightBlueUnlockProgress
  ) {
    newlyUnlockedDouble.push('lightBlue');
  }
  if (
    match.config.useDoubleSound &&
    match.players.length > 3 &&
    match.doubleSound.darkNavy === 'on_board' &&
    !removedDouble.includes('darkNavy') &&
    progressBefore < spec.darkNavyUnlockProgress &&
    progressAfter >= spec.darkNavyUnlockProgress
  ) {
    newlyUnlockedDouble.push('darkNavy');
  }

  const outcome = progressAfter >= SOUND_TRACK_CROWN_POS ? 'victory' : 'continue';

  return {
    guessedNumbers,
    unguessedTokens,
    progressBefore,
    progressAfter,
    heartsLost,
    frustrationBefore,
    frustrationAfter,
    newlyUnlockedSlots,
    newlyUnlockedDouble,
    removedDouble,
    endedByMistakeCardNumber: mistakeCardNumber,
    outcome,
  };
}

/**
 * Applies the round cleanup and prepares the next round (new cards, new slots, rotated roles).
 */
export function applyResolutionAndAdvance(match: ActiveMatch): ActiveMatch {
  const res = match.lastResolution;
  if (!res) return match;

  if (res.outcome === 'victory') {
    return {
      ...match,
      progressPos: res.progressAfter,
      frustrationPos: res.frustrationAfter,
      totalSoundsGuessed: match.totalSoundsGuessed + res.guessedNumbers.length,
      screen: 'victory',
    };
  }

  if (res.outcome === 'defeat') {
    return {
      ...match,
      frustrationPos: res.frustrationAfter,
      screen: 'defeat',
    };
  }

  // Update Double Sound token states
  let nextDouble: DoubleSoundState = {...match.doubleSound};
  if (res.removedDouble.includes('lightBlue')) {
    nextDouble.lightBlue = 'discarded';
    nextDouble.lightBlueOwnerId = null;
  } else if (res.newlyUnlockedDouble.includes('lightBlue')) {
    nextDouble.lightBlue = 'active';
  }

  if (res.removedDouble.includes('darkNavy')) {
    nextDouble.darkNavy = 'discarded';
    nextDouble.darkNavyOwnerId = null;
  } else if (res.newlyUnlockedDouble.includes('darkNavy')) {
    nextDouble.darkNavy = 'active';
  }

  // Rotate Guesser and Director 1 seat to the left
  const nextGuesserIndex = (match.guesserIndex + 1) % match.players.length;
  const nextDirectorIndex = getDirectorIndex(match.players.length, nextGuesserIndex);
  nextDouble = normalizeDoubleSoundOwners(
    nextDouble,
    match.players,
    nextGuesserIndex,
    nextDirectorIndex
  );

  // Replace guessed cards + fill newly unlocked slots
  const nextBoardCards = {...match.boardCards};
  let nextDeck = [...match.deckOrder];
  let nextUsed = [...match.usedCardIds];

  const slotsToFill = [...res.guessedNumbers, ...res.newlyUnlockedSlots];
  for (const slot of res.guessedNumbers) {
    if (nextBoardCards[slot]) {
      nextUsed.push(nextBoardCards[slot].id);
      delete nextBoardCards[slot];
    }
  }

  const activeBoardIds = new Set(Object.values(nextBoardCards).map((c) => c.id));
  for (const slot of slotsToFill) {
    const drawn = drawCardFromDeck(nextDeck, nextUsed, match.config.deckMode, activeBoardIds);
    nextBoardCards[slot] = drawn.card;
    activeBoardIds.add(drawn.card.id);
    nextDeck = drawn.nextDeck;
    nextUsed = drawn.nextUsed;
  }

  const nextUnlockedMax = Math.min(20, Math.max(match.unlockedMaxSlot, 10 + Math.min(10, res.progressAfter)));

  return {
    ...match,
    screen: 'round_intro',
    round: match.round + 1,
    guesserIndex: nextGuesserIndex,
    directorIndex: nextDirectorIndex,
    progressPos: res.progressAfter,
    frustrationPos: res.frustrationAfter,
    doubleSound: nextDouble,
    unlockedMaxSlot: nextUnlockedMax,
    boardCards: nextBoardCards,
    deckOrder: nextDeck,
    usedCardIds: nextUsed,
    assignments: [],
    currentAssignIndex: 0,
    guessedNumbers: [],
    mistakeCardNumber: null,
    lastResolution: null,
    totalSoundsGuessed: match.totalSoundsGuessed + res.guessedNumbers.length,
  };
}
