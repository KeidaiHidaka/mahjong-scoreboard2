// src/utils/gameStorage.js

export const STORAGE_KEY = 'mahjong_scoreboard_state_v1';
export const DEFAULT_SCORE = 25000;
const VALID_WINDS = ['東', '南', '西', '北', '終了'];

export function createDefaultPlayers(names = []) {
  return [0, 1, 2, 3].map((index) => ({
    name: names[index] || `プレイヤー${index + 1}`,
    score: DEFAULT_SCORE,
    reached: false,
    chips: 0,
  }));
}

export function createInitialRound(dealerIndex = null) {
  const validDealerIndex =
    typeof dealerIndex === 'number' && !Number.isNaN(dealerIndex) && dealerIndex >= 0 && dealerIndex < 4
      ? dealerIndex
      : Math.floor(Math.random() * 4);

  return {
    wind: '東',
    number: 1,
    dealerIndex: validDealerIndex,
    honba: 0,
  };
}

export function parseUrlGameParams(search = '') {
  const params = new URLSearchParams(search);
  const playerParams = [1, 2, 3, 4].map((n) => params.get(`player${n}`));
  const dealerRaw = params.get('dealerIndex');
  const parsedDealer = dealerRaw !== null ? parseInt(dealerRaw, 10) : NaN;
  const dealerIndex =
    !Number.isNaN(parsedDealer) && parsedDealer >= 0 && parsedDealer < 4 ? parsedDealer : null;

  const hasParams = playerParams.some((name) => name !== null && name !== '') || dealerIndex !== null;

  return {
    hasParams,
    playerNames: playerParams.map((name, index) => name || `プレイヤー${index + 1}`),
    dealerIndex,
    search,
  };
}

function isValidPlayer(player) {
  const validChips =
    player?.chips === undefined ||
    (typeof player.chips === 'number' && Number.isInteger(player.chips));

  return (
    player !== null &&
    typeof player === 'object' &&
    typeof player.name === 'string' &&
    typeof player.score === 'number' &&
    Number.isFinite(player.score) &&
    typeof player.reached === 'boolean' &&
    validChips
  );
}

function isValidRound(round) {
  const validHonba =
    round?.honba === undefined ||
    (typeof round.honba === 'number' && Number.isInteger(round.honba) && round.honba >= 0);

  return (
    round !== null &&
    typeof round === 'object' &&
    VALID_WINDS.includes(round.wind) &&
    typeof round.number === 'number' &&
    Number.isInteger(round.number) &&
    round.number >= 0 &&
    round.number <= 4 &&
    typeof round.dealerIndex === 'number' &&
    Number.isInteger(round.dealerIndex) &&
    round.dealerIndex >= 0 &&
    round.dealerIndex < 4 &&
    validHonba
  );
}

export function loadGameState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    if (!Array.isArray(parsed.players) || parsed.players.length !== 4 || !parsed.players.every(isValidPlayer)) {
      return null;
    }

    if (typeof parsed.reachSticks !== 'number' || !Number.isFinite(parsed.reachSticks) || parsed.reachSticks < 0) {
      return null;
    }

    if (!isValidRound(parsed.round)) {
      return null;
    }

    if (!Array.isArray(parsed.scoreHistory)) {
      return null;
    }

    return {
      players: parsed.players.map((p) => ({
        name: p.name,
        score: p.score,
        reached: p.reached,
        chips: typeof p.chips === 'number' ? p.chips : 0,
      })),
      reachSticks: parsed.reachSticks,
      round: {
        wind: parsed.round.wind,
        number: parsed.round.number,
        dealerIndex: parsed.round.dealerIndex,
        honba: typeof parsed.round.honba === 'number' ? parsed.round.honba : 0,
      },
      scoreHistory: parsed.scoreHistory,
      sourceQuery: typeof parsed.sourceQuery === 'string' ? parsed.sourceQuery : '',
    };
  } catch (error) {
    console.warn('保存データの読み込みに失敗しました:', error);
    return null;
  }
}

export function saveGameState({ players, reachSticks, round, scoreHistory, sourceQuery = '' }) {
  try {
    const payload = {
      version: 1,
      players,
      reachSticks,
      round,
      scoreHistory,
      sourceQuery,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn('データの保存に失敗しました:', error);
  }
}

export function clearGameState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('保存データの削除に失敗しました:', error);
  }
}
