// src/utils/rankingPoints.js

import { CHIP_P_VALUE, CHIP_POINT_VALUE, getChipAdjustedScore } from './chips.js';

export const STARTING_SCORE = 25000;
export const RETURN_SCORE = 30000;
// 25,000点持ち・30,000点返し／ウマ10-30＋オカ(+20)
export const UMA_OKA_POINTS = [50, 10, -10, -30];

export function roundToOneDecimal(value) {
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatPoints(value) {
  const rounded = roundToOneDecimal(value);
  if (rounded > 0) return `+${rounded.toFixed(1)}p`;
  if (rounded < 0) return `${rounded.toFixed(1)}p`;
  return '±0.0p';
}

export function formatPointsCsv(value) {
  const rounded = roundToOneDecimal(value);
  if (rounded > 0) return `+${rounded.toFixed(1)}`;
  return rounded.toFixed(1);
}

/**
 * 25,000点持ち・30,000点返し／順位点(+50, +10, -10, -30)の計算を行う。
 * 同点のプレイヤーがいる場合は該当順位の順位点を折半する。
 */
export function calculatePlayerRankings(players) {
  const indexed = players.map((player, index) => ({
    ...player,
    chips: player.chips ?? 0,
    originalIndex: index,
  }));

  const sortedByScore = [...indexed].sort(
    (a, b) => b.score - a.score || a.originalIndex - b.originalIndex
  );

  const enriched = [];
  let i = 0;
  while (i < sortedByScore.length) {
    let j = i;
    while (j + 1 < sortedByScore.length && sortedByScore[j + 1].score === sortedByScore[i].score) {
      j++;
    }

    const groupSize = j - i + 1;
    let rankPointSum = 0;
    for (let k = i; k <= j; k++) {
      rankPointSum += UMA_OKA_POINTS[k] ?? 0;
    }
    const splitRankPoints = rankPointSum / groupSize;
    const ranking = i + 1;

    for (let k = i; k <= j; k++) {
      const player = sortedByScore[k];
      const basePoints = (player.score - RETURN_SCORE) / 1000;
      const scorePoints = roundToOneDecimal(basePoints + splitRankPoints);
      const chipPoints = player.chips * CHIP_P_VALUE;
      const finalPoints = roundToOneDecimal(scorePoints + chipPoints);
      const adjustedScore = getChipAdjustedScore(player.score, player.chips);

      enriched.push({
        ...player,
        ranking,
        basePoints: roundToOneDecimal(basePoints),
        rankPoints: roundToOneDecimal(splitRankPoints),
        scorePoints,
        chipPoints,
        chipScoreDiff: player.chips * CHIP_POINT_VALUE,
        finalPoints,
        adjustedScore,
      });
    }

    i = j + 1;
  }

  return enriched;
}

/**
 * 最終ポイント（順位点＋チップ込み）で順位付けした一覧を返す（同点は同順位）。
 */
export function rankByFinalPoints(enrichedPlayers) {
  const sorted = [...enrichedPlayers].sort(
    (a, b) => b.finalPoints - a.finalPoints || b.score - a.score || a.originalIndex - b.originalIndex
  );

  let currentRank = 1;
  return sorted.map((player, index) => {
    if (index > 0 && sorted[index - 1].finalPoints !== player.finalPoints) {
      currentRank = index + 1;
    }
    return {
      ...player,
      finalRanking: currentRank,
    };
  });
}
