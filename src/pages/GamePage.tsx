import React, { useEffect, useRef, useState } from 'react';
import { GameLogic } from '../chess/gameLogic.ts';
import type {
  MoveOutcome,
  PieceCode,
  PieceColor,
  PromotionPiece,
  SquareCoord,
} from '../chess/gameLogic.ts';
import { findBestAIMove } from '../chess/gameAi.ts';
import { playSound } from '../chess/sounds.ts';
import type { GameMode, GameResult } from '../types.ts';

interface GamePageProps {
  mode: GameMode;
  soundMuted: boolean;
  onNavigate: (path: string, stateMessage?: string) => void;
}

const PIECE_ICON_MAP: Record<PieceCode, string> = {
  wK: 'fa-chess-king',
  wQ: 'fa-chess-queen',
  wR: 'fa-chess-rook',
  wB: 'fa-chess-bishop',
  wN: 'fa-chess-knight',
  wP: 'fa-chess-pawn',
  bK: 'fa-chess-king',
  bQ: 'fa-chess-queen',
  bR: 'fa-chess-rook',
  bB: 'fa-chess-bishop',
  bN: 'fa-chess-knight',
  bP: 'fa-chess-pawn',
};

const PROMOTION_PIECES: PromotionPiece[] = ['Q', 'R', 'B', 'N'];

export const GamePage: React.FC<GamePageProps> = ({
  mode,
  soundMuted,
  onNavigate,
}) => {
  const logicRef = useRef<GameLogic>(new GameLogic());
  const aiTimerRef = useRef<number | null>(null);
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;

  const [, setBoardVersion] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(
    null
  );
  const [validMoves, setValidMoves] = useState<SquareCoord[]>([]);
  const [statusText, setStatusText] = useState<string>("White's Turn");
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult>('draw');
  const [moveHistoryString, setMoveHistoryString] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState<{
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
    color: PieceColor;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const forceRender = () => setBoardVersion((v) => v + 1);

  const clearAiTimer = () => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  };

  useEffect(() => {
    logicRef.current.resetGame();
    setSelectedSquare(null);
    setValidMoves([]);
    setStatusText(logicRef.current.gameStatus);
    setIsGameOver(false);
    setMoveHistoryString('');
    setIsAiThinking(false);
    setPendingPromotion(null);
    forceRender();
    playSound('game-start', soundMutedRef.current);

    return () => {
      clearAiTimer();
    };
  }, [mode]);

  const playOutcomeSound = (outcome: MoveOutcome) => {
    if (outcome.inCheck) {
      playSound('check', soundMutedRef.current);
    } else if (outcome.captured) {
      playSound('capture', soundMutedRef.current);
    } else {
      playSound('move', soundMutedRef.current);
    }
  };

  const formatMoveToken = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    promotion: PromotionPiece | null
  ): string => {
    const colMap = 'abcdefgh';
    let move = `${colMap[fromCol]}${8 - fromRow}${colMap[toCol]}${8 - toRow}`;
    if (promotion) {
      move += promotion;
    }
    return `${move} `;
  };

  const resolveGameOverResult = (status: string): GameResult => {
    if (status.includes('White wins')) return 'win';
    if (status.includes('Black wins')) return 'loss';
    return 'draw';
  };

  const executeMove = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    promotionPiece: PromotionPiece | null = null
  ): boolean => {
    const logic = logicRef.current;
    const outcome = logic.makeMove(
      fromRow,
      fromCol,
      toRow,
      toCol,
      promotionPiece
    );

    if (!outcome.success) {
      return false;
    }

    playOutcomeSound(outcome);
    setMoveHistoryString(
      (prev) => prev + formatMoveToken(fromRow, fromCol, toRow, toCol, promotionPiece)
    );
    setStatusText(logic.gameStatus);
    setSelectedSquare(null);
    setValidMoves([]);
    forceRender();

    if (logic.isGameOver) {
      setIsGameOver(true);
      setGameResult(resolveGameOverResult(logic.gameStatus));
      return true;
    }

    if (mode === 'ai' && logic.currentPlayer === 'black') {
      setIsAiThinking(true);
      clearAiTimer();
      aiTimerRef.current = window.setTimeout(() => {
        const aiMove = findBestAIMove(logic);
        if (aiMove) {
          const movingPiece = logic.getPieceAt(
            aiMove.from.row,
            aiMove.from.col
          );
          const aiPromo: PromotionPiece | null = logic.isPawnPromotion(
            movingPiece,
            aiMove.to.row
          )
            ? 'Q'
            : null;
          const aiOutcome = logic.makeMove(
            aiMove.from.row,
            aiMove.from.col,
            aiMove.to.row,
            aiMove.to.col,
            aiPromo
          );
          if (aiOutcome.success) {
            playOutcomeSound(aiOutcome);
            setMoveHistoryString(
              (prev) =>
                prev +
                formatMoveToken(
                  aiMove.from.row,
                  aiMove.from.col,
                  aiMove.to.row,
                  aiMove.to.col,
                  aiPromo
                )
            );
            setStatusText(logic.gameStatus);
            forceRender();
            if (logic.isGameOver) {
              setIsGameOver(true);
              setGameResult(resolveGameOverResult(logic.gameStatus));
            }
          }
        }
        setIsAiThinking(false);
        aiTimerRef.current = null;
      }, 500);
    }

    return true;
  };

  const attemptMoveOrSelect = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number
  ) => {
    const logic = logicRef.current;
    const movingPiece = logic.getPieceAt(fromRow, fromCol);
    const legalMoves = logic.getValidMoves(fromRow, fromCol);
    const isTargetLegal = legalMoves.some(
      (m) => m.row === toRow && m.col === toCol
    );

    if (isTargetLegal && logic.isPawnPromotion(movingPiece, toRow)) {
      setPendingPromotion({
        fromRow,
        fromCol,
        toRow,
        toCol,
        color: logic.currentPlayer,
      });
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    const moved = executeMove(fromRow, fromCol, toRow, toCol);
    if (!moved) {
      const targetPiece = logic.getPieceAt(toRow, toCol);
      if (
        targetPiece &&
        logic.getPieceColor(targetPiece) === logic.currentPlayer &&
        !(fromRow === toRow && fromCol === toCol)
      ) {
        setSelectedSquare({ row: toRow, col: toCol });
        setValidMoves(logic.getValidMoves(toRow, toCol));
      } else {
        setSelectedSquare(null);
        setValidMoves([]);
      }
    }
  };

  const handleSquareClick = (row: number, col: number) => {
    const logic = logicRef.current;
    if (logic.isGameOver || isAiThinking || pendingPromotion) return;

    const piece = logic.getPieceAt(row, col);

    if (selectedSquare) {
      attemptMoveOrSelect(selectedSquare.row, selectedSquare.col, row, col);
    } else if (
      piece &&
      logic.getPieceColor(piece) === logic.currentPlayer
    ) {
      setSelectedSquare({ row, col });
      setValidMoves(logic.getValidMoves(row, col));
    }
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    row: number,
    col: number
  ) => {
    const logic = logicRef.current;
    if (logic.isGameOver || isAiThinking || pendingPromotion) {
      e.preventDefault();
      return;
    }
    const piece = logic.getPieceAt(row, col);
    if (!piece || logic.getPieceColor(piece) !== logic.currentPlayer) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', `${row},${col}`);
    setSelectedSquare({ row, col });
    setValidMoves(logic.getValidMoves(row, col));
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    toRow: number,
    toCol: number
  ) => {
    e.preventDefault();
    const logic = logicRef.current;
    if (logic.isGameOver || isAiThinking || pendingPromotion) return;
    const raw = e.dataTransfer.getData('text/plain');
    if (!raw) return;
    const [fromRowStr, fromColStr] = raw.split(',');
    const fromRow = Number(fromRowStr);
    const fromCol = Number(fromColStr);
    if (Number.isNaN(fromRow) || Number.isNaN(fromCol)) return;
    attemptMoveOrSelect(fromRow, fromCol, toRow, toCol);
  };

  const handleNewGame = () => {
    playSound('ui-click', soundMuted);
    clearAiTimer();
    logicRef.current.resetGame();
    setSelectedSquare(null);
    setValidMoves([]);
    setStatusText(logicRef.current.gameStatus);
    setIsGameOver(false);
    setMoveHistoryString('');
    setIsAiThinking(false);
    setPendingPromotion(null);
    forceRender();
    playSound('game-start', soundMuted);
  };

  const handleResign = () => {
    const logic = logicRef.current;
    if (logic.isGameOver || isAiThinking) return;
    playSound('ui-click', soundMuted);
    clearAiTimer();
    logic.isGameOver = true;
    const resigningColor = mode === 'ai' ? 'white' : logic.currentPlayer;
    const winner = logic.getOpponentColor(resigningColor);
    const winnerLabel = winner.charAt(0).toUpperCase() + winner.slice(1);
    setStatusText(`You resigned. ${winnerLabel} wins.`);
    setSelectedSquare(null);
    setValidMoves([]);
    setIsAiThinking(false);
    setIsGameOver(true);
    setGameResult(resigningColor === 'white' ? 'loss' : 'win');
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound('ui-click', soundMuted);
    setSaving(true);
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          result: gameResult,
          opponent: mode,
          moves: moveHistoryString,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onNavigate('/profile', data.message || 'Game saved successfully!');
      } else {
        onNavigate('/profile', data.error || 'Error: Could not save the game.');
      }
    } catch {
      onNavigate('/profile', 'Error: Could not save the game.');
    } finally {
      setSaving(false);
    }
  };

  const board = logicRef.current.boardState;

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8">
      {/* Chessboard */}
      <div
        id="chessboard"
        className={`grid grid-cols-8 grid-rows-8 w-full max-w-[400px] md:max-w-[600px] aspect-square shadow-2xl ${
          isAiThinking ? 'pointer-events-none' : ''
        }`}
      >
        {board.map((rowArr, row) =>
          rowArr.map((piece, col) => {
            const isLight = (row + col) % 2 === 0;
            const isSelected =
              selectedSquare?.row === row && selectedSquare?.col === col;
            const isValidMove = validMoves.some(
              (m) => m.row === row && m.col === col
            );
            const isCaptureTarget = isValidMove && Boolean(piece);
            const isFriendly =
              Boolean(piece) &&
              logicRef.current.getPieceColor(piece) ===
                logicRef.current.currentPlayer;

            const squareBg = isSelected
              ? 'bg-[#b7791f]'
              : isLight
                ? 'bg-gray-400'
                : 'bg-gray-700';

            return (
              <div
                key={`${row}-${col}`}
                onClick={() => handleSquareClick(row, col)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, row, col)}
                className={`relative flex items-center justify-center w-full h-full aspect-square ${squareBg} ${
                  isCaptureTarget ? 'ring-4 ring-inset ring-red-500/70' : ''
                }`}
              >
                {piece && (
                  <div
                    draggable={isFriendly && !isGameOver && !isAiThinking}
                    onDragStart={(e) => handleDragStart(e, row, col)}
                    className="flex items-center justify-center w-full h-full"
                  >
                    <i
                      className={`fa-solid ${PIECE_ICON_MAP[piece]} text-4xl md:text-5xl cursor-pointer drop-shadow-[2px_2px_4px_rgba(0,0,0,0.4)] ${
                        piece.startsWith('w') ? 'text-white' : 'text-gray-900'
                      }`}
                    />
                  </div>
                )}
                {isValidMove && !piece && (
                  <div className="w-1/3 h-1/3 rounded-full bg-black/30 opacity-50 pointer-events-none" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Game Info & Controls */}
      <div className="w-full lg:w-1/3 bg-[#2d3748] border border-[#4a5568] p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-4 border-b border-gray-600 pb-2">
          Game Info
        </h2>
        <div
          id="status-area"
          className="text-xl font-semibold mb-4 p-3 bg-gray-900 rounded-md text-center"
        >
          {statusText}
        </div>

        {!isGameOver ? (
          <div id="game-controls">
            <button
              id="new-game-btn"
              type="button"
              onClick={handleNewGame}
              className="w-full bg-[#48bb78] hover:bg-[#38a169] text-[#1a202c] font-bold py-2 px-4 rounded-md mb-3 transition-colors cursor-pointer"
            >
              <i className="fa-solid fa-plus mr-2" />
              New Game
            </button>
            <button
              id="resign-btn"
              type="button"
              onClick={handleResign}
              className="w-full bg-[#4a5568] hover:bg-[#2d3748] text-[#e2e8f0] font-bold py-2 px-4 rounded-md transition-colors cursor-pointer"
            >
              <i className="fa-solid fa-flag mr-2" />
              Resign
            </button>
          </div>
        ) : (
          <div id="save-game-section" className="mt-6 text-center">
            <h3 className="text-lg font-bold mb-3">Game Over!</h3>
            <form onSubmit={handleSaveGame}>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md cursor-pointer disabled:opacity-60"
              >
                <i className="fa-solid fa-save mr-2" />
                Save Game &amp; Exit
              </button>
            </form>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/');
              }}
              className="inline-block mt-3 text-sm text-gray-400 hover:text-white cursor-pointer"
            >
              Don&apos;t Save &amp; Exit
            </button>
          </div>
        )}
      </div>

      {/* Pawn Promotion Modal */}
      {pendingPromotion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-[#2d3748] p-8 rounded-lg border-2 border-[#4a5568] flex gap-4 shadow-2xl">
            {PROMOTION_PIECES.map((promo) => {
              const code =
                `${pendingPromotion.color.charAt(0)}${promo}` as PieceCode;
              return (
                <button
                  key={promo}
                  type="button"
                  onClick={() => {
                    playSound('ui-click', soundMuted);
                    const { fromRow, fromCol, toRow, toCol } = pendingPromotion;
                    setPendingPromotion(null);
                    executeMove(fromRow, fromCol, toRow, toCol, promo);
                  }}
                  className="p-3 rounded bg-gray-400 hover:bg-gray-300 transition-colors cursor-pointer"
                >
                  <i
                    className={`fa-solid ${PIECE_ICON_MAP[code]} text-5xl drop-shadow-[2px_2px_4px_rgba(0,0,0,0.4)] ${
                      pendingPromotion.color === 'white'
                        ? 'text-white'
                        : 'text-gray-900'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
