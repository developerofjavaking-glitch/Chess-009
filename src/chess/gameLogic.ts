export type PieceColor = 'white' | 'black';
export type PieceType = 'P' | 'R' | 'N' | 'B' | 'Q' | 'K';
export type PromotionPiece = 'Q' | 'R' | 'B' | 'N';
export type PieceCode =
  | 'wP'
  | 'wR'
  | 'wN'
  | 'wB'
  | 'wQ'
  | 'wK'
  | 'bP'
  | 'bR'
  | 'bN'
  | 'bB'
  | 'bQ'
  | 'bK';

export type BoardSquare = PieceCode | null;

export interface SquareCoord {
  row: number;
  col: number;
}

export interface MoveRecord {
  piece: PieceCode;
  from: { fromRow: number; fromCol: number };
  to: { toRow: number; toCol: number };
  captured: BoardSquare;
  promotion?: PromotionPiece;
}

export interface MoveOutcome {
  success: boolean;
  captured: boolean;
  inCheck: boolean;
  isGameOver: boolean;
}

export function algebraicToCoord(square: string): SquareCoord {
  const fileChar = square.charAt(0).toLowerCase();
  const rankNum = Number(square.slice(1));
  const col = 'abcdefgh'.indexOf(fileChar);
  const row = 8 - rankNum;
  return { row, col };
}

export function coordToAlgebraic(row: number, col: number): string {
  const file = 'abcdefgh'[col] || 'a';
  return `${file}${8 - row}`;
}

export interface BoardPlacement {
  square: string;
  piece: PieceCode;
}

export class GameLogic {
  boardState: BoardSquare[][];
  currentPlayer: PieceColor;
  isGameOver: boolean;
  gameStatus: string;
  moveHistory: MoveRecord[];
  capturedPieces: { white: PieceCode[]; black: PieceCode[] };

  constructor() {
    this.boardState = this.getInitialBoardState();
    this.currentPlayer = 'white';
    this.isGameOver = false;
    this.gameStatus = "White's Turn";
    this.moveHistory = [];
    this.capturedPieces = { white: [], black: [] };
  }

  getInitialBoardState(): BoardSquare[][] {
    return [
      ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
      ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
      ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR'],
    ];
  }

  resetGame(): void {
    this.boardState = this.getInitialBoardState();
    this.currentPlayer = 'white';
    this.isGameOver = false;
    this.gameStatus = "White's Turn";
    this.moveHistory = [];
    this.capturedPieces = { white: [], black: [] };
  }

  loadPosition(
    placements: BoardPlacement[],
    turn: PieceColor = 'white',
    preHistory: MoveRecord[] = []
  ): void {
    const emptyBoard: BoardSquare[][] = Array.from({ length: 8 }, () =>
      Array<BoardSquare>(8).fill(null)
    );
    for (const item of placements) {
      const { row, col } = algebraicToCoord(item.square);
      if (this.isValid(row, col)) {
        emptyBoard[row][col] = item.piece;
      }
    }
    this.boardState = emptyBoard;
    this.currentPlayer = turn;
    this.isGameOver = false;
    this.moveHistory = preHistory.map((m) => ({
      ...m,
      from: { ...m.from },
      to: { ...m.to },
    }));
    this.capturedPieces = { white: [], black: [] };
    this.updateGameStatus();
  }

  clone(): GameLogic {
    const copy = new GameLogic();
    copy.boardState = this.boardState.map((row) => [...row]);
    copy.currentPlayer = this.currentPlayer;
    copy.isGameOver = this.isGameOver;
    copy.gameStatus = this.gameStatus;
    copy.moveHistory = this.moveHistory.map((m) => ({
      ...m,
      from: { ...m.from },
      to: { ...m.to },
    }));
    copy.capturedPieces = {
      white: [...this.capturedPieces.white],
      black: [...this.capturedPieces.black],
    };
    return copy;
  }

  getPieceAt(row: number, col: number): BoardSquare {
    return this.boardState[row][col];
  }

  getPieceColor(piece: BoardSquare): PieceColor | null {
    if (!piece) return null;
    return piece.startsWith('w') ? 'white' : 'black';
  }

  getPieceType(piece: BoardSquare): PieceType | null {
    if (!piece) return null;
    return piece.charAt(1) as PieceType;
  }

  switchPlayer(): void {
    this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
  }

  makeMove(
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    promotionPiece: PromotionPiece | null = null
  ): MoveOutcome {
    if (this.isGameOver) {
      return { success: false, captured: false, inCheck: false, isGameOver: true };
    }

    const piece = this.getPieceAt(fromRow, fromCol);
    if (!piece) {
      return { success: false, captured: false, inCheck: false, isGameOver: false };
    }

    const validMoves = this.getValidMoves(fromRow, fromCol);
    const isValidMove = validMoves.some(
      (move) => move.row === toRow && move.col === toCol
    );

    if (!isValidMove) {
      return { success: false, captured: false, inCheck: false, isGameOver: false };
    }

    const capturedPiece = this.getPieceAt(toRow, toCol);
    const moveDetails: MoveRecord = {
      piece,
      from: { fromRow, fromCol },
      to: { toRow, toCol },
      captured: capturedPiece,
    };

    // Handle Castling
    if (this.getPieceType(piece) === 'K' && Math.abs(fromCol - toCol) === 2) {
      const rookCol = toCol > fromCol ? 7 : 0;
      const newRookCol = toCol > fromCol ? 5 : 3;
      const rook = this.getPieceAt(fromRow, rookCol);
      this.boardState[fromRow][newRookCol] = rook;
      this.boardState[fromRow][rookCol] = null;
    }

    // Handle En Passant Capture
    if (
      this.getPieceType(piece) === 'P' &&
      fromCol !== toCol &&
      !capturedPiece
    ) {
      const capturedPawnRow = fromRow;
      const capturedPawnCol = toCol;
      const capturedPawn = this.getPieceAt(capturedPawnRow, capturedPawnCol);
      moveDetails.captured = capturedPawn;
      this.boardState[capturedPawnRow][capturedPawnCol] = null;
    }

    // Standard Move Execution
    this.boardState[toRow][toCol] = piece;
    this.boardState[fromRow][fromCol] = null;

    // Handle Pawn Promotion
    if (promotionPiece) {
      const colorPrefix = this.getPieceColor(piece) === 'white' ? 'w' : 'b';
      this.boardState[toRow][toCol] = `${colorPrefix}${promotionPiece}` as PieceCode;
      moveDetails.promotion = promotionPiece;
    }

    if (moveDetails.captured) {
      const capturedColor = this.getPieceColor(moveDetails.captured);
      const opponentColor: PieceColor =
        capturedColor === 'white' ? 'black' : 'white';
      this.capturedPieces[opponentColor].push(moveDetails.captured);
    }

    this.moveHistory.push(moveDetails);
    this.switchPlayer();
    const inCheck = this.updateGameStatus();

    return {
      success: true,
      captured: Boolean(moveDetails.captured),
      inCheck,
      isGameOver: this.isGameOver,
    };
  }

  updateGameStatus(): boolean {
    const opponentColor = this.getOpponentColor(this.currentPlayer);
    const inCheck = this.isInCheck(this.currentPlayer);

    if (inCheck && !this.hasAnyLegalMoves(this.currentPlayer)) {
      this.isGameOver = true;
      this.gameStatus = `Checkmate! ${
        opponentColor.charAt(0).toUpperCase() + opponentColor.slice(1)
      } wins.`;
      return true;
    }

    if (!inCheck && !this.hasAnyLegalMoves(this.currentPlayer)) {
      this.isGameOver = true;
      this.gameStatus = 'Stalemate! The game is a draw.';
      return false;
    }

    if (inCheck) {
      this.gameStatus = `${
        this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)
      } is in Check!`;
      return true;
    }

    this.gameStatus = `${
      this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)
    }'s Turn`;
    return false;
  }

  getValidMoves(row: number, col: number): SquareCoord[] {
    const piece = this.getPieceAt(row, col);
    if (!piece || this.getPieceColor(piece) !== this.currentPlayer) {
      return [];
    }

    const type = this.getPieceType(piece);
    let moves: SquareCoord[];

    switch (type) {
      case 'P':
        moves = this.getPawnMoves(row, col);
        break;
      case 'R':
        moves = this.getRookMoves(row, col);
        break;
      case 'N':
        moves = this.getKnightMoves(row, col);
        break;
      case 'B':
        moves = this.getBishopMoves(row, col);
        break;
      case 'Q':
        moves = this.getQueenMoves(row, col);
        break;
      case 'K':
        moves = this.getKingMoves(row, col);
        break;
      default:
        moves = [];
        break;
    }

    return moves.filter(
      (move) => !this.moveResultsInCheck(row, col, move.row, move.col)
    );
  }

  getPawnMoves(row: number, col: number): SquareCoord[] {
    const moves: SquareCoord[] = [];
    const piece = this.getPieceAt(row, col);
    const color = this.getPieceColor(piece);
    if (!color) return moves;

    const direction = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;

    if (
      this.isValid(row + direction, col) &&
      !this.getPieceAt(row + direction, col)
    ) {
      moves.push({ row: row + direction, col });
      if (row === startRow && !this.getPieceAt(row + 2 * direction, col)) {
        moves.push({ row: row + 2 * direction, col });
      }
    }

    for (const c of [-1, 1]) {
      const newCol = col + c;
      const newRow = row + direction;
      if (this.isValid(newRow, newCol)) {
        const targetPiece = this.getPieceAt(newRow, newCol);
        if (targetPiece && this.getPieceColor(targetPiece) !== color) {
          moves.push({ row: newRow, col: newCol });
        }
      }
    }

    const lastMove = this.moveHistory[this.moveHistory.length - 1];
    if (
      lastMove &&
      this.getPieceType(lastMove.piece) === 'P' &&
      Math.abs(lastMove.from.fromRow - lastMove.to.toRow) === 2
    ) {
      if (
        row === lastMove.to.toRow &&
        Math.abs(col - lastMove.to.toCol) === 1
      ) {
        moves.push({ row: row + direction, col: lastMove.to.toCol });
      }
    }

    return moves;
  }

  getRookMoves(row: number, col: number): SquareCoord[] {
    return this.getSlidingMoves(row, col, [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]);
  }

  getKnightMoves(row: number, col: number): SquareCoord[] {
    const moves: SquareCoord[] = [];
    const color = this.getPieceColor(this.getPieceAt(row, col));
    const directions = [
      [-2, -1],
      [-2, 1],
      [-1, -2],
      [-1, 2],
      [1, -2],
      [1, 2],
      [2, -1],
      [2, 1],
    ];
    for (const [dr, dc] of directions) {
      const newRow = row + dr;
      const newCol = col + dc;
      if (this.isValid(newRow, newCol)) {
        const targetPiece = this.getPieceAt(newRow, newCol);
        if (!targetPiece || this.getPieceColor(targetPiece) !== color) {
          moves.push({ row: newRow, col: newCol });
        }
      }
    }
    return moves;
  }

  getBishopMoves(row: number, col: number): SquareCoord[] {
    return this.getSlidingMoves(row, col, [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]);
  }

  getQueenMoves(row: number, col: number): SquareCoord[] {
    return [...this.getRookMoves(row, col), ...this.getBishopMoves(row, col)];
  }

  getKingMoves(row: number, col: number, includeCastling = true): SquareCoord[] {
    const moves: SquareCoord[] = [];
    const color = this.getPieceColor(this.getPieceAt(row, col));
    if (!color) return moves;

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const newRow = row + dr;
        const newCol = col + dc;
        if (this.isValid(newRow, newCol)) {
          const targetPiece = this.getPieceAt(newRow, newCol);
          if (!targetPiece || this.getPieceColor(targetPiece) !== color) {
            moves.push({ row: newRow, col: newCol });
          }
        }
      }
    }

    if (includeCastling && !this.hasKingMoved(color)) {
      if (
        !this.hasRookMoved(row, 7, color) &&
        !this.getPieceAt(row, 5) &&
        !this.getPieceAt(row, 6)
      ) {
        if (
          !this.isSquareAttacked(row, col, this.getOpponentColor(color)) &&
          !this.isSquareAttacked(row, 5, this.getOpponentColor(color)) &&
          !this.isSquareAttacked(row, 6, this.getOpponentColor(color))
        ) {
          moves.push({ row, col: 6 });
        }
      }
      if (
        !this.hasRookMoved(row, 0, color) &&
        !this.getPieceAt(row, 1) &&
        !this.getPieceAt(row, 2) &&
        !this.getPieceAt(row, 3)
      ) {
        if (
          !this.isSquareAttacked(row, col, this.getOpponentColor(color)) &&
          !this.isSquareAttacked(row, 2, this.getOpponentColor(color)) &&
          !this.isSquareAttacked(row, 3, this.getOpponentColor(color))
        ) {
          moves.push({ row, col: 2 });
        }
      }
    }

    return moves;
  }

  getSlidingMoves(
    row: number,
    col: number,
    directions: number[][]
  ): SquareCoord[] {
    const moves: SquareCoord[] = [];
    const color = this.getPieceColor(this.getPieceAt(row, col));
    for (const [dr, dc] of directions) {
      let newRow = row + dr;
      let newCol = col + dc;
      while (this.isValid(newRow, newCol)) {
        const targetPiece = this.getPieceAt(newRow, newCol);
        if (targetPiece) {
          if (this.getPieceColor(targetPiece) !== color) {
            moves.push({ row: newRow, col: newCol });
          }
          break;
        }
        moves.push({ row: newRow, col: newCol });
        newRow += dr;
        newCol += dc;
      }
    }
    return moves;
  }

  findKing(color: PieceColor): SquareCoord | null {
    const kingPiece = `${color.charAt(0)}K` as PieceCode;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (this.boardState[r][c] === kingPiece) {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }

  isSquareAttacked(row: number, col: number, byColor: PieceColor): boolean {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.getPieceAt(r, c);
        if (piece && this.getPieceColor(piece) === byColor) {
          const moves = this.getRawMovesForPiece(r, c, piece);
          if (moves.some((move) => move.row === row && move.col === col)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  getRawMovesForPiece(
    row: number,
    col: number,
    piece: PieceCode
  ): SquareCoord[] {
    const type = this.getPieceType(piece);
    switch (type) {
      case 'P': {
        const moves: SquareCoord[] = [];
        const color = this.getPieceColor(piece);
        const direction = color === 'white' ? -1 : 1;
        for (const c of [-1, 1]) {
          if (this.isValid(row + direction, col + c)) {
            moves.push({ row: row + direction, col: col + c });
          }
        }
        return moves;
      }
      case 'R':
        return this.getRookMoves(row, col);
      case 'N':
        return this.getKnightMoves(row, col);
      case 'B':
        return this.getBishopMoves(row, col);
      case 'Q':
        return this.getQueenMoves(row, col);
      case 'K':
        return this.getKingMoves(row, col, false);
      default:
        return [];
    }
  }

  isInCheck(color: PieceColor): boolean {
    const kingPos = this.findKing(color);
    if (!kingPos) return false;
    const opponentColor = this.getOpponentColor(color);
    return this.isSquareAttacked(kingPos.row, kingPos.col, opponentColor);
  }

  moveResultsInCheck(
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number
  ): boolean {
    const piece = this.getPieceAt(fromRow, fromCol);
    const targetPiece = this.getPieceAt(toRow, toCol);
    const color = this.getPieceColor(piece);
    if (!color) return false;

    const isEnPassant =
      this.getPieceType(piece) === 'P' && fromCol !== toCol && !targetPiece;
    const enPassantCaptured = isEnPassant
      ? this.getPieceAt(fromRow, toCol)
      : null;

    this.boardState[toRow][toCol] = piece;
    this.boardState[fromRow][fromCol] = null;
    if (isEnPassant) {
      this.boardState[fromRow][toCol] = null;
    }

    const inCheck = this.isInCheck(color);

    this.boardState[fromRow][fromCol] = piece;
    this.boardState[toRow][toCol] = targetPiece;
    if (isEnPassant) {
      this.boardState[fromRow][toCol] = enPassantCaptured;
    }

    return inCheck;
  }

  hasAnyLegalMoves(color: PieceColor): boolean {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.getPieceAt(r, c);
        if (piece && this.getPieceColor(piece) === color) {
          const validMoves = this.getValidMoves(r, c);
          if (validMoves.length > 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  isCheckmate(color: PieceColor): boolean {
    return this.isInCheck(color) && !this.hasAnyLegalMoves(color);
  }

  isStalemate(color: PieceColor): boolean {
    return !this.isInCheck(color) && !this.hasAnyLegalMoves(color);
  }

  isValid(row: number, col: number): boolean {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  }

  getOpponentColor(color: PieceColor): PieceColor {
    return color === 'white' ? 'black' : 'white';
  }

  hasKingMoved(color: PieceColor): boolean {
    const king = `${color.charAt(0)}K`;
    return this.moveHistory.some((m) => m.piece === king);
  }

  hasRookMoved(row: number, col: number, color: PieceColor): boolean {
    const rook = this.boardState[row][col];
    if (
      !rook ||
      this.getPieceColor(rook) !== color ||
      this.getPieceType(rook) !== 'R'
    ) {
      return true;
    }
    return this.moveHistory.some(
      (m) =>
        (m.from.fromRow === row && m.from.fromCol === col) ||
        (m.to.toRow === row && m.to.toCol === col)
    );
  }

  isPawnPromotion(piece: BoardSquare, toRow: number): boolean {
    if (this.getPieceType(piece) !== 'P') return false;
    const color = this.getPieceColor(piece);
    return (
      (color === 'white' && toRow === 0) || (color === 'black' && toRow === 7)
    );
  }
}
