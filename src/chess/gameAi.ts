import { GameLogic } from './gameLogic.ts';
import type { PieceColor, PieceType, SquareCoord } from './gameLogic.ts';
import { getMasterById } from './masters.ts';
import type { MasterAIWeights } from './masters.ts';
import type { AIDifficulty, MasterId } from '../types.ts';

export interface AIMove {
  from: SquareCoord;
  to: SquareCoord;
}

const PIECE_VALUES: Record<PieceType, number> = {
  P: 100,
  N: 315,
  B: 330,
  R: 500,
  Q: 900,
  K: 9000,
};

const DEFAULT_WEIGHTS: Record<AIDifficulty, MasterAIWeights> = {
  casual: {
    searchDepth: 1,
    aggression: 0.3,
    centerControl: 0.8,
    development: 0.6,
    knightOutpost: 0.2,
    queenActivity: 0.2,
    simplification: 0.2,
    pawnStorm: 0.2,
    randomness: 1.6,
    openingReplies: {},
  },
  balanced: {
    searchDepth: 1,
    aggression: 0.9,
    centerControl: 1.5,
    development: 1.3,
    knightOutpost: 0.5,
    queenActivity: 0.4,
    simplification: 0.6,
    pawnStorm: 0.5,
    randomness: 0.4,
    openingReplies: {},
  },
  tactical: {
    searchDepth: 2,
    aggression: 1.4,
    centerControl: 1.8,
    development: 1.6,
    knightOutpost: 0.8,
    queenActivity: 0.6,
    simplification: 0.9,
    pawnStorm: 0.7,
    randomness: 0.15,
    openingReplies: {},
  },
};

function coordToKey(coord: SquareCoord): string {
  const files = 'abcdefgh';
  return `${files[coord.col]}${8 - coord.row}`;
}

function keyToMove(key: string): AIMove | null {
  if (key.length !== 4) return null;
  const files = 'abcdefgh';
  const fromCol = files.indexOf(key[0]);
  const fromRow = 8 - Number(key[1]);
  const toCol = files.indexOf(key[2]);
  const toRow = 8 - Number(key[3]);
  if (
    fromCol < 0 ||
    toCol < 0 ||
    fromRow < 0 ||
    fromRow > 7 ||
    toRow < 0 ||
    toRow > 7
  ) {
    return null;
  }
  return {
    from: { row: fromRow, col: fromCol },
    to: { row: toRow, col: toCol },
  };
}

function evaluateBoard(logic: GameLogic, weights: MasterAIWeights): number {
  let totalScore = 0;
  let totalPieces = 0;
  const whiteKing = logic.findKing('white');

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = logic.getPieceAt(row, col);
      if (!piece) continue;

      const type = logic.getPieceType(piece);
      const color = logic.getPieceColor(piece);
      if (!type || !color) continue;

      if (type !== 'P' && type !== 'K') {
        totalPieces += 1;
      }

      const base = PIECE_VALUES[type];
      let positional = 0;

      // Central 4 squares vs extended center
      if (row >= 3 && row <= 4 && col >= 3 && col <= 4) {
        positional += 18 * weights.centerControl;
      } else if (row >= 2 && row <= 5 && col >= 2 && col <= 5) {
        positional += 8 * weights.centerControl;
      }

      // Development off back rank for minor pieces
      if (type === 'N' || type === 'B') {
        const onHomeRank = color === 'black' ? row === 0 : row === 7;
        if (!onHomeRank) {
          positional += 14 * weights.development;
        }
        if (type === 'N' && row >= 2 && row <= 5 && col >= 2 && col <= 5) {
          positional += 10 * weights.knightOutpost;
        }
      }

      // Queen activity
      if (type === 'Q') {
        const onHomeRank = color === 'black' ? row === 0 : row === 7;
        if (!onHomeRank) {
          positional += 8 * weights.queenActivity;
        }
      }

      // Pawn advancement & pawn storm
      if (type === 'P') {
        const progress = color === 'black' ? row - 1 : 6 - row;
        positional += progress * 5 * weights.pawnStorm;
      }

      // King safety / aggression proximity for black pieces near White's king
      if (color === 'black' && whiteKing && type !== 'K' && type !== 'P') {
        const dist =
          Math.abs(row - whiteKing.row) + Math.abs(col - whiteKing.col);
        positional += Math.max(0, 7 - dist) * 4 * weights.aggression;
      }

      const value = base + positional;
      totalScore += color === 'black' ? value : -value;
    }
  }

  // Slight simplification preference when ahead in material
  if (weights.simplification > 0 && totalScore > 120) {
    totalScore += Math.max(0, 14 - totalPieces) * 8 * weights.simplification;
  }

  // Bonus for putting White in check
  if (logic.isInCheck('white')) {
    totalScore += 30 + 20 * weights.aggression;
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

function orderMoves(logic: GameLogic, moves: AIMove[]): AIMove[] {
  return [...moves].sort((a, b) => {
    const capA = logic.getPieceAt(a.to.row, a.to.col);
    const capB = logic.getPieceAt(b.to.row, b.to.col);
    const valA = capA ? PIECE_VALUES[logic.getPieceType(capA) || 'P'] : 0;
    const valB = capB ? PIECE_VALUES[logic.getPieceType(capB) || 'P'] : 0;
    return valB - valA;
  });
}

function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

export function findBestAIMove(
  logic: GameLogic,
  difficulty: AIDifficulty = 'balanced',
  masterId?: MasterId | null
): AIMove | null {
  const master = getMasterById(masterId);
  const weights = master ? master.ai : DEFAULT_WEIGHTS[difficulty];

  const allMoves = getAllPossibleMoves(logic, 'black');
  if (allMoves.length === 0) {
    return null;
  }

  // Signature opening response on Black's very first move
  if (logic.moveHistory.length === 1 && master) {
    const firstMove = logic.moveHistory[0];
    const moveKey = `${coordToKey({
      row: firstMove.from.fromRow,
      col: firstMove.from.fromCol,
    })}${coordToKey({
      row: firstMove.to.toRow,
      col: firstMove.to.toCol,
    })}`;
    const preferredReplies = master.ai.openingReplies[moveKey];
    if (preferredReplies && preferredReplies.length > 0) {
      const chosenReplyKey =
        preferredReplies[Math.floor(Math.random() * preferredReplies.length)];
      const parsed = keyToMove(chosenReplyKey);
      if (parsed) {
        const isLegal = allMoves.some(
          (m) =>
            m.from.row === parsed.from.row &&
            m.from.col === parsed.from.col &&
            m.to.row === parsed.to.row &&
            m.to.col === parsed.to.col
        );
        if (isLegal) {
          return parsed;
        }
      }
    }
  }

  shuffleArray(allMoves);
  const orderedMoves = orderMoves(logic, allMoves);

  const scoredMoves: { move: AIMove; score: number }[] = [];
  let alpha = -Infinity;

  for (const move of orderedMoves) {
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

    let score = tempLogic.isStalemate('white')
      ? 0
      : evaluateBoard(tempLogic, weights);

    if (weights.searchDepth === 2 && !tempLogic.isStalemate('white')) {
      const replies = orderMoves(
        tempLogic,
        getAllPossibleMoves(tempLogic, 'white')
      );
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
            worstReplyScore = -99999;
            break;
          }
          const replyScore = replyLogic.isStalemate('black')
            ? 0
            : evaluateBoard(replyLogic, weights);
          if (replyScore < worstReplyScore) {
            worstReplyScore = replyScore;
          }
          if (worstReplyScore <= alpha) {
            break;
          }
        }
        score = worstReplyScore;
      }
    }

    if (score > alpha) {
      alpha = score;
    }
    const jitter = (Math.random() - 0.5) * 18 * weights.randomness;
    scoredMoves.push({ move, score: score + jitter });
  }

  scoredMoves.sort((a, b) => b.score - a.score);

  if (!master && difficulty === 'casual') {
    const poolSize = Math.min(3, scoredMoves.length);
    const pick = Math.floor(Math.random() * poolSize);
    return scoredMoves[pick].move;
  }

  return scoredMoves[0].move;
}
