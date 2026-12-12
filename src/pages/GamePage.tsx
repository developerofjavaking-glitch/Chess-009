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
  onToggleSound: () => void;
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
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export const GamePage: React.FC<GamePageProps> = ({
  mode,
  soundMuted,
  onToggleSound,
  onNavigate,
}) => {
  const logicRef = useRef<GameLogic>(new GameLogic());
  const aiTimerRef = useRef<number | null>(null);
  const moveListEndRef = useRef<HTMLDivElement | null>(null);
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;

  const [moveCount, setMoveCount] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(
    null
  );
  const [validMoves, setValidMoves] = useState<SquareCoord[]>([]);
  const [lastMove, setLastMove] = useState<{
    from: SquareCoord;
    to: SquareCoord;
    captured: boolean;
  } | null>(null);
  const [statusText, setStatusText] = useState<string>("White's Turn");
  const [isInCheck, setIsInCheck] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult>('draw');
  const [moveTokens, setMoveTokens] = useState<string[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState<{
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
    color: PieceColor;
  } | null>(null);
  const [saving, setSaving] = useState(false);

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
    setLastMove(null);
    setStatusText(logicRef.current.gameStatus);
    setIsInCheck(false);
    setIsGameOver(false);
    setMoveTokens([]);
    setMoveCount(0);
    setIsAiThinking(false);
    setPendingPromotion(null);
    playSound('game-start', soundMutedRef.current);

    return () => {
      clearAiTimer();
    };
  }, [mode]);

  useEffect(() => {
    moveListEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [moveTokens.length]);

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
    return move;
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
    setLastMove({
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
      captured: outcome.captured,
    });
    setMoveTokens((prev) => [
      ...prev,
      formatMoveToken(fromRow, fromCol, toRow, toCol, promotionPiece),
    ]);
    setMoveCount((c) => c + 1);
    setStatusText(logic.gameStatus);
    setIsInCheck(outcome.inCheck);
    setSelectedSquare(null);
    setValidMoves([]);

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
            setLastMove({
              from: { row: aiMove.from.row, col: aiMove.from.col },
              to: { row: aiMove.to.row, col: aiMove.to.col },
              captured: aiOutcome.captured,
            });
            setMoveTokens((prev) => [
              ...prev,
              formatMoveToken(
                aiMove.from.row,
                aiMove.from.col,
                aiMove.to.row,
                aiMove.to.col,
                aiPromo
              ),
            ]);
            setMoveCount((c) => c + 1);
            setStatusText(logic.gameStatus);
            setIsInCheck(aiOutcome.inCheck);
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
    setLastMove(null);
    setStatusText(logicRef.current.gameStatus);
    setIsInCheck(false);
    setIsGameOver(false);
    setMoveTokens([]);
    setMoveCount(0);
    setIsAiThinking(false);
    setPendingPromotion(null);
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
          moves: moveTokens.join(' '),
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
  const checkedKingPos = isInCheck
    ? logicRef.current.findKing(logicRef.current.currentPlayer)
    : null;
  const capturedByWhite = logicRef.current.capturedPieces.white;
  const capturedByBlack = logicRef.current.capturedPieces.black;

  const movePairs: { turn: number; white: string; black?: string }[] = [];
  for (let i = 0; i < moveTokens.length; i += 2) {
    movePairs.push({
      turn: i / 2 + 1,
      white: moveTokens[i],
      black: moveTokens[i + 1],
    });
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 animate-page-enter">
      {/* Tournament Chessboard */}
      <div className="w-full max-w-[440px] md:max-w-[580px] bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-2xl">
        {/* Opponent bar */}
        <div className="flex items-center justify-between px-1 pb-3 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-medium">
            <i
              className={`fa-solid ${
                mode === 'ai' ? 'fa-robot text-emerald-400' : 'fa-user text-sky-400'
              }`}
            />
            <span>{mode === 'ai' ? 'ChessKid Bot (Black)' : 'Player 2 (Black)'}</span>
            {isAiThinking && (
              <span className="text-amber-300 font-notation">Thinking...</span>
            )}
          </div>
          <div className="flex items-center gap-1 min-h-5">
            {capturedByBlack.map((p, idx) => (
              <i
                key={`${p}-${idx}`}
                className={`fa-solid ${PIECE_ICON_MAP[p]} text-xs text-slate-200`}
              />
            ))}
          </div>
        </div>

        {/* 8x8 Grid */}
        <div
          id="chessboard"
          className={`grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-lg overflow-hidden border border-slate-700 ${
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
              const isLastFrom =
                lastMove?.from.row === row && lastMove?.from.col === col;
              const isLastTo =
                lastMove?.to.row === row && lastMove?.to.col === col;
              const isCheckedKing =
                checkedKingPos?.row === row && checkedKingPos?.col === col;
              const isFriendly =
                Boolean(piece) &&
                logicRef.current.getPieceColor(piece) ===
                  logicRef.current.currentPlayer;

              let squareBg = isLight ? 'bg-[#e2e8f0]' : 'bg-[#2f6b55]';
              if (isLastFrom || isLastTo) {
                squareBg = isLight ? 'bg-[#fde68a]' : 'bg-[#b4832c]';
              }
              if (isSelected) {
                squareBg = 'bg-[#d97706]';
              }

              return (
                <div
                  key={`${row}-${col}`}
                  onClick={() => handleSquareClick(row, col)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, row, col)}
                  className={`relative flex items-center justify-center w-full h-full aspect-square transition-colors duration-150 ${squareBg} ${
                    isCaptureTarget ? 'ring-4 ring-inset ring-red-500/80' : ''
                  }`}
                >
                  {isCheckedKing && (
                    <span className="absolute inset-1 rounded-full bg-red-500/45 ring-2 ring-red-400 animate-check-glow pointer-events-none" />
                  )}

                  {isLastTo && lastMove?.captured && (
                    <span
                      key={`cap-${moveCount}`}
                      className="absolute inset-2 rounded-full border-2 border-amber-300 animate-capture-ripple pointer-events-none"
                    />
                  )}

                  {/* Coordinate labels on edge squares */}
                  {col === 0 && (
                    <span
                      className={`absolute top-0.5 left-1 text-[10px] font-notation leading-none pointer-events-none ${
                        isLight ? 'text-slate-700' : 'text-emerald-100/80'
                      }`}
                    >
                      {8 - row}
                    </span>
                  )}
                  {row === 7 && (
                    <span
                      className={`absolute bottom-0.5 right-1 text-[10px] font-notation leading-none pointer-events-none ${
                        isLight ? 'text-slate-700' : 'text-emerald-100/80'
                      }`}
                    >
                      {FILES[col]}
                    </span>
                  )}

                  {piece && (
                    <div
                      key={isLastTo ? `arrived-${moveCount}` : `${row}-${col}`}
                      draggable={isFriendly && !isGameOver && !isAiThinking}
                      onDragStart={(e) => handleDragStart(e, row, col)}
                      className={`relative z-10 flex items-center justify-center w-full h-full ${
                        isLastTo ? 'animate-piece-arrive' : ''
                      }`}
                    >
                      <i
                        className={`fa-solid ${PIECE_ICON_MAP[piece]} text-3xl sm:text-4xl md:text-5xl cursor-pointer transition-transform duration-150 hover:scale-105 ${
                          piece.startsWith('w')
                            ? 'text-white drop-shadow-[0_2px_3px_rgba(15,23,42,0.85)]'
                            : 'text-slate-900 drop-shadow-[0_1px_2px_rgba(255,255,255,0.35)]'
                        }`}
                      />
                    </div>
                  )}

                  {isValidMove && !piece && (
                    <div className="relative z-10 w-1/3 h-1/3 rounded-full bg-slate-950/35 pointer-events-none" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Player bar */}
        <div className="flex items-center justify-between px-1 pt-3 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-medium">
            <i className="fa-solid fa-chess-king text-white" />
            <span>{mode === 'ai' ? 'You (White)' : 'Player 1 (White)'}</span>
          </div>
          <div className="flex items-center gap-1 min-h-5">
            {capturedByWhite.map((p, idx) => (
              <i
                key={`${p}-${idx}`}
                className={`fa-solid ${PIECE_ICON_MAP[p]} text-xs text-slate-400`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Match Sidebar */}
      <div className="w-full lg:w-88 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white">Match Control</h2>
            <p className="text-xs text-slate-400">
              {mode === 'ai' ? 'Robot Match' : 'Hotseat Match'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i
              className={`fa-solid ${
                soundMuted
                  ? 'fa-volume-xmark text-red-400'
                  : 'fa-volume-high text-emerald-400'
              }`}
            />
            <span>{soundMuted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>

        {/* Status Banner */}
        <div
          id="status-area"
          className={`text-base font-semibold px-4 py-3 rounded-xl text-center border flex items-center justify-center gap-2 ${
            isGameOver
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
              : isInCheck
                ? 'bg-red-500/15 border-red-500/40 text-red-200'
                : 'bg-slate-950 border-slate-800 text-slate-100'
          }`}
        >
          {isInCheck && !isGameOver && (
            <i className="fa-solid fa-triangle-exclamation text-red-400" />
          )}
          {isGameOver && (
            <i className="fa-solid fa-trophy text-amber-400" />
          )}
          <span>{statusText}</span>
        </div>

        {/* Move History Log */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Move Log</span>
            <span className="font-notation">{moveTokens.length} ply</span>
          </div>
          <div className="h-44 overflow-y-auto pr-1 space-y-1 text-xs font-notation">
            {movePairs.length === 0 ? (
              <p className="text-slate-500 text-center py-12 font-sans">
                Select any White piece to begin.
              </p>
            ) : (
              movePairs.map((pair) => (
                <div
                  key={pair.turn}
                  className="grid grid-cols-12 items-center px-2 py-1 rounded hover:bg-slate-900"
                >
                  <span className="col-span-2 text-slate-500">
                    {pair.turn}.
                  </span>
                  <span className="col-span-5 text-slate-100">
                    {pair.white}
                  </span>
                  <span className="col-span-5 text-slate-300">
                    {pair.black || ''}
                  </span>
                </div>
              ))
            )}
            <div ref={moveListEndRef} />
          </div>
        </div>

        {!isGameOver ? (
          <div id="game-controls" className="space-y-3">
            <button
              id="new-game-btn"
              type="button"
              onClick={handleNewGame}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
            >
              <i className="fa-solid fa-rotate-right mr-2" />
              New Game
            </button>
            <button
              id="resign-btn"
              type="button"
              onClick={handleResign}
              disabled={isAiThinking}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            >
              <i className="fa-solid fa-flag mr-2" />
              Resign Match
            </button>
          </div>
        ) : (
          <div
            id="save-game-section"
            className="space-y-3 pt-2 animate-modal-pop"
          >
            <form onSubmit={handleSaveGame}>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                <i className="fa-solid fa-floppy-disk mr-2" />
                {saving ? 'Saving...' : 'Save Match & View Profile'}
              </button>
            </form>
            <button
              type="button"
              onClick={handleNewGame}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
            >
              Play Again
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/');
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-white py-1 cursor-pointer"
            >
              Return to Arena without Saving
            </button>
          </div>
        )}
      </div>

      {/* Pawn Promotion Modal */}
      {pendingPromotion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 animate-modal-pop">
            <h3 className="text-center text-base font-semibold text-white">
              Choose Promotion Piece
            </h3>
            <div className="flex gap-3">
              {PROMOTION_PIECES.map((promo) => {
                const code =
                  `${pendingPromotion.color.charAt(0)}${promo}` as PieceCode;
                return (
                  <button
                    key={promo}
                    type="button"
                    onClick={() => {
                      playSound('ui-click', soundMuted);
                      const { fromRow, fromCol, toRow, toCol } =
                        pendingPromotion;
                      setPendingPromotion(null);
                      executeMove(fromRow, fromCol, toRow, toCol, promo);
                    }}
                    className="w-16 h-16 rounded-xl bg-slate-400 hover:bg-slate-300 flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <i
                      className={`fa-solid ${PIECE_ICON_MAP[code]} text-4xl ${
                        pendingPromotion.color === 'white'
                          ? 'text-white drop-shadow-[0_2px_3px_rgba(15,23,42,0.85)]'
                          : 'text-slate-900'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
