import { GameLogic } from './gameLogic.ts';
import type { PieceColor, PieceType, SquareCoord } from './gameLogic.ts';
import type { AIDifficulty } from '../types.ts';

export interface AIMove {
  from: SquareCoord;
  to: SquareCoord;
}

const PIECE_VALUES: Record<PieceType, number> = {
  P: 10,
  N: 30,
  B: 32,
  R: 50,
  Q: 90,
  K: 900,
};

function evaluateBoard(logic: GameLogic): number {
  let totalScore = 0;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = logic.getPieceAt(row, col);
      if (piece) {
        const type = logic.getPieceType(piece);
        const color = logic.getPieceColor(piece);
        if (type && color) {
          const base = PIECE_VALUES[type];
          const centerBonus =
            row >= 2 && row <= 5 && col >= 2 && col <= 5 ? 1.5 : 0;
          const value = base + centerBonus;
          totalScore += color === 'black' ? value : -value;
        }
      }
    }
  }
  return totalScore;
}

function getAllPossibleMoves(logic: GameLogic, color: PieceColor): AIMove[] {
  const moves: AIMove[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = logic.getPieceAt(r, c);
      if (piece && logic.getPieceColor(piece) === color) {
        const originalPlayer = logic.currentPlayer;
        logic.currentPlayer = color;
        const validMoves = logic.getValidMoves(r, c);
        logic.currentPlayer = originalPlayer;

        for (const move of validMoves) {
          moves.push({
            from: { row: r, col: c },
            to: { row: move.row, col: move.col },
          });
        }
      }
    }
  }
  return moves;
}

function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

export function findBestAIMove(
  logic: GameLogic,
  difficulty: AIDifficulty = 'balanced'
): AIMove | null {
  const allMoves = getAllPossibleMoves(logic, 'black');
  if (allMoves.length === 0) {
    return null;
  }

  shuffleArray(allMoves);

  const scoredMoves: { move: AIMove; score: number }[] = [];

  for (const move of allMoves) {
    const tempLogic = logic.clone();
    const movingPiece = tempLogic.getPieceAt(move.from.row, move.from.col);
    const promotion = tempLogic.isPawnPromotion(movingPiece, move.to.row)
      ? 'Q'
      : null;
    tempLogic.makeMove(
      move.from.row,
      move.from.col,
      move.to.row,
      move.to.col,
      promotion
    );

    if (tempLogic.isCheckmate('white')) {
      return move;
    }

    let score = tempLogic.isStalemate('white') ? 0 : evaluateBoard(tempLogic);

    if (difficulty === 'tactical' && !tempLogic.isStalemate('white')) {
      const replies = getAllPossibleMoves(tempLogic, 'white');
      if (replies.length > 0) {
        let worstReplyScore = Infinity;
        for (const reply of replies) {
          const replyLogic = tempLogic.clone();
          const replyPiece = replyLogic.getPieceAt(
            reply.from.row,
            reply.from.col
          );
          const replyPromo = replyLogic.isPawnPromotion(
            replyPiece,
            reply.to.row
          )
            ? 'Q'
            : null;
          replyLogic.makeMove(
            reply.from.row,
            reply.from.col,
            reply.to.row,
            reply.to.col,
            replyPromo
          );
          if (replyLogic.isCheckmate('black')) {
            worstReplyScore = -9999;
            break;
          }
          const replyScore = replyLogic.isStalemate('black')
            ? 0
            : evaluateBoard(replyLogic);
          if (replyScore < worstReplyScore) {
            worstReplyScore = replyScore;
          }
        }
        score = worstReplyScore;
      }
    }

    scoredMoves.push({ move, score });
  }

  scoredMoves.sort((a, b) => b.score - a.score);

  if (difficulty === 'casual') {
    const poolSize = Math.min(3, scoredMoves.length);
    const pick = Math.floor(Math.random() * poolSize);
    return scoredMoves[pick].move;
  }

  return scoredMoves[0].move;
}
