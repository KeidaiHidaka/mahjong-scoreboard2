// src/components/ModalExport.jsx

import React from "react";
import { formatCsvFilename } from "../utils/csvFilename";
import {
  CHIP_P_VALUE,
  CHIP_POINT_VALUE,
  formatChips,
  formatChipsCsv,
  getChipAdjustedScore,
} from "../utils/chips";

function ModalExport({ visible, players, round, onClose, onExport }) {
  if (!visible) return null;

  const currentDate = new Date();
  const dateStr = currentDate.getFullYear() + '-' + 
    String(currentDate.getMonth() + 1).padStart(2, '0') + '-' + 
    String(currentDate.getDate()).padStart(2, '0');
  const timeStr = String(currentDate.getHours()).padStart(2, '0') + ':' + 
    String(currentDate.getMinutes()).padStart(2, '0');

  const honba = round?.honba ?? 0;

  const escapeCsv = (field) => {
    const str = String(field);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const playerHeaders = players.flatMap((_, index) => [
    `プレイヤー${index + 1}名`,
    `プレイヤー${index + 1}持ち点`,
    `プレイヤー${index + 1}チップ`,
    `プレイヤー${index + 1}チップ反映点`,
  ]);

  const playerValues = players.flatMap((p) => {
    const chips = p.chips ?? 0;
    return [
      p.name,
      p.score,
      formatChipsCsv(chips),
      getChipAdjustedScore(p.score, chips),
    ];
  });

  const csvData = [
    ['日付', '時刻', '風', '局', '本場', ...playerHeaders],
    [dateStr, timeStr, round.wind, round.number, honba, ...playerValues],
  ];

  const csvContent = csvData.map(row => row.map(escapeCsv).join(',')).join('\n');

  const handleExport = () => {
    onExport(csvContent, formatCsvFilename('麻雀結果'));
  };

  return (
    <div className="modal-backdrop">
      <div className="modal modal--large modal-export">
        <button className="modal__close" onClick={onClose}>×</button>
        <div className="modal__header">
          <h2 className="modal__title">試合結果出力</h2>
        </div>
        <div className="modal__content">
          <div className="export-preview">
            <h3>出力データプレビュー</h3>
            <p className="export-preview__note">
              ※チップ反映点は 1枚 = {CHIP_P_VALUE}p（{CHIP_POINT_VALUE.toLocaleString()}点）換算です。
            </p>
            <div className="csv-preview">
              <table className="export-table">
                <thead>
                  <tr>
                    <th>日付</th>
                    <th>時刻</th>
                    <th>風</th>
                    <th>局</th>
                    <th>本場</th>
                    {players.map((_, index) => (
                      <React.Fragment key={index}>
                        <th>プレイヤー{index + 1}名</th>
                        <th>持ち点</th>
                        <th>チップ</th>
                        <th>チップ反映点</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{dateStr}</td>
                    <td>{timeStr}</td>
                    <td>{round.wind}</td>
                    <td>{round.number}</td>
                    <td>{honba}</td>
                    {players.map((player, index) => {
                      const chips = player.chips ?? 0;
                      const adjusted = getChipAdjustedScore(player.score, chips);
                      return (
                        <React.Fragment key={index}>
                          <td>{player.name}</td>
                          <td>{player.score.toLocaleString()}</td>
                          <td>{formatChips(chips)}</td>
                          <td>{adjusted.toLocaleString()}</td>
                        </React.Fragment>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="modal__actions">
          <button className="btn btn--primary" onClick={handleExport}>
            CSVダウンロード
          </button>
          <button className="btn btn--secondary" onClick={onClose}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModalExport;
