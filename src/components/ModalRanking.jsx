// src/components/ModalRanking.jsx

import React from "react";
import "./styles/modals.css";
import {
  CHIP_P_VALUE,
  CHIP_POINT_VALUE,
  formatChips,
  getChipAdjustedScore,
} from "../utils/chips";

function ModalRanking({ visible, players, onClose }) {
  if (!visible) return null;

  const enrichedPlayers = players.map((player, index) => {
    const chips = player.chips ?? 0;
    const chipScoreDiff = chips * CHIP_POINT_VALUE;
    const chipPDiff = chips * CHIP_P_VALUE;
    const adjustedScore = getChipAdjustedScore(player.score, chips);
    return {
      ...player,
      chips,
      chipScoreDiff,
      chipPDiff,
      adjustedScore,
      originalIndex: index,
    };
  });

  // 素点順位
  const rankedByScore = [...enrichedPlayers]
    .sort((a, b) => b.score - a.score)
    .map((player, index) => ({
      ...player,
      ranking: index + 1,
    }));

  // チップ反映後順位（1枚 = 5p / 5,000点）
  const rankedByAdjusted = [...enrichedPlayers]
    .sort((a, b) => b.adjustedScore - a.adjustedScore || b.score - a.score)
    .map((player, index) => ({
      ...player,
      ranking: index + 1,
    }));

  const formatSignedPoints = (val) => {
    if (val > 0) return `+${val.toLocaleString()}点`;
    if (val < 0) return `${val.toLocaleString()}点`;
    return "±0点";
  };

  const formatSignedP = (val) => {
    if (val > 0) return `+${val}p`;
    if (val < 0) return `${val}p`;
    return "±0p";
  };

  return (
    <div className="modal-backdrop">
      <div className="modal modal--large modal-ranking">
        <button className="modal__close" onClick={onClose}>×</button>
        <div className="modal__header">
          <h2 className="modal__title">現在の順位</h2>
        </div>
        <div className="modal__content">
          <div className="ranking-section">
            <h3 className="ranking-section__title">素点順位</h3>
            <div className="ranking-list">
              {rankedByScore.map((player) => (
                <div key={player.originalIndex} className="ranking-item">
                  <div className="ranking-item__position">{player.ranking}位</div>
                  <div className="ranking-item__name">{player.name}</div>
                  <div className="ranking-item__values">
                    <span className="ranking-item__score">{player.score.toLocaleString()}点</span>
                    <span
                      className={`ranking-item__chips ${
                        player.chips > 0
                          ? "ranking-item__chips--positive"
                          : player.chips < 0
                            ? "ranking-item__chips--negative"
                            : ""
                      }`}
                    >
                      チップ {formatChips(player.chips)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ranking-section">
            <h3 className="ranking-section__title">
              チップ反映順位（1枚 = {CHIP_P_VALUE}p / {CHIP_POINT_VALUE.toLocaleString()}点）
            </h3>
            <div className="ranking-list">
              {rankedByAdjusted.map((player) => (
                <div key={player.originalIndex} className="ranking-item">
                  <div className="ranking-item__position">{player.ranking}位</div>
                  <div className="ranking-item__name">
                    <div>{player.name}</div>
                    <div className="ranking-item__detail">
                      素点 {player.score.toLocaleString()}点 ／ チップ {formatChips(player.chips)}（
                      {formatSignedP(player.chipPDiff)} / {formatSignedPoints(player.chipScoreDiff)}）
                    </div>
                  </div>
                  <div className="ranking-item__values">
                    <span className="ranking-item__score">
                      {player.adjustedScore.toLocaleString()}点
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="modal__actions">
          <button className="btn btn--primary" onClick={onClose}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModalRanking;
