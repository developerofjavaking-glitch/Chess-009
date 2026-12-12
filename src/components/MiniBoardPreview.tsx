import React from 'react';
import type { BoardSquare } from '../chess/gameLogic.ts';
import { ChessPiece } from './ChessPiece.tsx';

const SHOWCASE_POSITION: BoardSquare[][] = [
  ['bR', null, 'bB', 'bQ', 'bK', null, null, 'bR'],
  ['bP', 'bP', 'bP', null, null, 'bP', 'bP', 'bP'],
  [null, null, 'bN', null, null, 'bN', null, null],
  [null, null, null, 'bP', 'bP', null, null, null],
  [null, null, 'wB', null, 'wP', null, null, null],
  [null, null, null, null, null, 'wN', null, null],
  ['wP', 'wP', 'wP', 'wP', null, 'wP', 'wP', 'wP'],
  ['wR', 'wN', 'wB', 'wQ', null, 'wR', 'wK', null],
];

export const MiniBoardPreview: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div
      className={`rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950 p-2 shadow-inner ${className}`}
      aria-label="ChessKid emerald tournament board preview"
    >
      <div className="grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-lg overflow-hidden border border-slate-800">
        {SHOWCASE_POSITION.map((rowArr, row) =>
          rowArr.map((piece, col) => {
            const isLight = (row + col) % 2 === 0;
            const isLastMove =
              (row === 4 && col === 2) || (row === 7 && col === 5);

            let bg = isLight ? 'bg-[#edece4]' : 'bg-[#347353]';
            if (isLastMove) {
              bg = isLight ? 'bg-[#e9d86b]' : 'bg-[#9c9b38]';
            }

            return (
              <div
                key={`${row}-${col}`}
                className={`flex items-center justify-center aspect-square ${bg}`}
              >
                {piece && <ChessPiece piece={piece} className="w-[82%] h-[82%]" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
