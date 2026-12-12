import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameLogic } from '../chess/gameLogic.ts';
import type {
  MoveOutcome,
  PieceCode,
  PieceColor,
  PieceType,
  PromotionPiece,
  SquareCoord,
} from '../chess/gameLogic.ts';
import { findBestAIMove } from '../chess/gameAi.ts';
import { CHESS_MASTERS, getMasterById } from '../chess/masters.ts';
import { playSound } from '../chess/sounds.ts';
import { ChessPiece, PIECE_VALUES } from '../components/ChessPiece.tsx';
import { MasterEmblem } from '../components/MasterEmblem.tsx';
import type { AIDifficulty, GameMode, GameResult, MasterId } from '../types.ts';

interface GamePageProps {
  mode: GameMode;
  isLoggedIn: boolean;
  aiDifficulty: AIDifficulty;
  initialMasterId?: MasterId | null;
  initialDifficultyOverride?: AIDifficulty | null;
  aiModeEnabled: boolean;
  hotseatModeEnabled: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
  onNavigate: (path: string, stateMessage?: string) => void;
}

interface LastMoveInfo {
  from: SquareCoord;
  to: SquareCoord;
  captured: boolean;
}

interface GameSnapshot {
  logic: GameLogic;
  lastMove: LastMoveInfo | null;
  moveTokens: string[];
  isInCheck: boolean;
}

const PROMOTION_PIECES: PromotionPiece[] = ['Q', 'R', 'B', 'N'];
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function computeMaterialTotals(board: (PieceCode | null)[][]): {
  white: number;
  black: number;
} {
  let white = 0;
  let black = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const value = PIECE_VALUES[piece.charAt(1) as PieceType] || 0;
      if (piece.startsWith('w')) {
        white += value;
      } else {
        black += value;
      }
    }
  }
  return { white, black };
}

export const GamePage: React.FC<GamePageProps> = ({
  mode,
  isLoggedIn,
  aiDifficulty,
  initialMasterId = null,
  initialDifficultyOverride = null,
  aiModeEnabled,
  hotseatModeEnabled,
  soundMuted,
  onToggleSound,
  onNavigate,
}) => {
  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const logicRef = useRef<GameLogic>(new GameLogic());
  const snapshotsRef = useRef<GameSnapshot[]>([]);
  const moveTokensRef = useRef<string[]>([]);
  const lastMoveRef = useRef<LastMoveInfo | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const moveListEndRef = useRef<HTMLDivElement | null>(null);
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;

  const [selectedMasterId, setSelectedMasterId] = useState<MasterId | null>(
    initialMasterId
  );
  const [selectedBotDifficulty, setSelectedBotDifficulty] =
    useState<AIDifficulty>(initialDifficultyOverride || aiDifficulty);
  const [showOpponentModal, setShowOpponentModal] = useState(false);

  const activeMaster =
    mode === 'ai' ? getMasterById(selectedMasterId) : null;
  const activeMasterRef = useRef<MasterId | null>(selectedMasterId);
  activeMasterRef.current = selectedMasterId;
  const effectiveDifficultyRef = useRef<AIDifficulty>(selectedBotDifficulty);
  effectiveDifficultyRef.current = selectedBotDifficulty;

  // Drift-free elapsed play time refs
  const activeStartMsRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);

  const [moveCount, setMoveCount] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(
    null
  );
  const [validMoves, setValidMoves] = useState<SquareCoord[]>([]);
  const [lastMove, setLastMove] = useState<LastMoveInfo | null>(null);
  const [statusText, setStatusText] = useState<string>("White's Turn");
  const [isInCheck, setIsInCheck] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult>('draw');
  const [moveTokens, setMoveTokens] = useState<string[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmResign, setConfirmResign] = useState(false);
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

  const resetPlayTimer = useCallback(() => {
    activeStartMsRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedSeconds(0);
  }, []);

  const pausePlayTimer = useCallback(() => {
    if (activeStartMsRef.current !== null) {
      accumulatedMsRef.current += Date.now() - activeStartMsRef.current;
      activeStartMsRef.current = null;
      setElapsedSeconds(Math.floor(accumulatedMsRef.current / 1000));
    }
  }, []);

  const resetBoardState = useCallback(() => {
    clearAiTimer();
    logicRef.current.resetGame();
    snapshotsRef.current = [];
    moveTokensRef.current = [];
    lastMoveRef.current = null;
    setSelectedSquare(null);
    setValidMoves([]);
    setLastMove(null);
    setStatusText(logicRef.current.gameStatus);
    setIsInCheck(false);
    setIsGameOver(false);
    setMoveTokens([]);
    setMoveCount(0);
    setIsAiThinking(false);
    setConfirmResign(false);
    setPendingPromotion(null);
    resetPlayTimer();
  }, [resetPlayTimer]);

  useEffect(() => {
    setSelectedMasterId(initialMasterId);
    setSelectedBotDifficulty(initialDifficultyOverride || aiDifficulty);
    resetBoardState();
    playSound('game-start', soundMutedRef.current);
    return () => {
      clearAiTimer();
    };
  }, [mode, initialMasterId, initialDifficultyOverride, aiDifficulty, resetBoardState]);

  // Accurate drift-free play timer
  const hasMoves = moveTokens.length > 0;
  useEffect(() => {
    if (isGameOver) {
      pausePlayTimer();
      return;
    }
    if (!hasMoves) {
      resetPlayTimer();
      return;
    }
    if (activeStartMsRef.current === null) {
      activeStartMsRef.current = Date.now();
    }
    const interval = window.setInterval(() => {
      const start = activeStartMsRef.current;
      const totalMs =
        accumulatedMsRef.current + (start !== null ? Date.now() - start : 0);
      setElapsedSeconds(Math.floor(totalMs / 1000));
    }, 250);
    return () => window.clearInterval(interval);
  }, [isGameOver, hasMoves, pausePlayTimer, resetPlayTimer]);

  // Auto-cancel resign confirmation after 4 seconds
  useEffect(() => {
    if (!confirmResign) return;
    const timer = window.setTimeout(() => {
      setConfirmResign(false);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [confirmResign]);

  // Sync browser native fullscreen & Escape key
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  useEffect(() => {
    moveListEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [moveTokens.length]);

  const toggleFullscreen = async () => {
    playSound('ui-click', soundMuted);
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (arenaContainerRef.current?.requestFullscreen) {
          await arenaContainerRef.current.requestFullscreen();
        }
      } catch {
        // Fallback immersive fixed fullscreen remains active even inside iframes/iOS
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore exitFullscreen errors
      }
    }
  };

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

    const preMoveSnapshot: GameSnapshot = {
      logic: logic.clone(),
      lastMove: lastMoveRef.current,
      moveTokens: [...moveTokensRef.current],
      isInCheck: logic.isInCheck(logic.currentPlayer),
    };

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

    snapshotsRef.current.push(preMoveSnapshot);
    setConfirmResign(false);
    playOutcomeSound(outcome);

    const nextLastMove: LastMoveInfo = {
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
      captured: outcome.captured,
    };
    const nextTokens = [
      ...moveTokensRef.current,
      formatMoveToken(fromRow, fromCol, toRow, toCol, promotionPiece),
    ];

    lastMoveRef.current = nextLastMove;
    moveTokensRef.current = nextTokens;
    setLastMove(nextLastMove);
    setMoveTokens(nextTokens);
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
        const currentLogic = logicRef.current;
        if (currentLogic.isGameOver || currentLogic.currentPlayer !== 'black') {
          setIsAiThinking(false);
          aiTimerRef.current = null;
          return;
        }

        const aiPreSnapshot: GameSnapshot = {
          logic: currentLogic.clone(),
          lastMove: lastMoveRef.current,
          moveTokens: [...moveTokensRef.current],
          isInCheck: currentLogic.isInCheck('black'),
        };

        const aiMove = findBestAIMove(
          currentLogic,
          effectiveDifficultyRef.current,
          activeMasterRef.current
        );
        if (aiMove) {
          const movingPiece = currentLogic.getPieceAt(
            aiMove.from.row,
            aiMove.from.col
          );
          const aiPromo: PromotionPiece | null = currentLogic.isPawnPromotion(
            movingPiece,
            aiMove.to.row
          )
            ? 'Q'
            : null;
          const aiOutcome = currentLogic.makeMove(
            aiMove.from.row,
            aiMove.from.col,
            aiMove.to.row,
            aiMove.to.col,
            aiPromo
          );
          if (aiOutcome.success) {
            snapshotsRef.current.push(aiPreSnapshot);
            playOutcomeSound(aiOutcome);
            const aiLastMove: LastMoveInfo = {
              from: { row: aiMove.from.row, col: aiMove.from.col },
              to: { row: aiMove.to.row, col: aiMove.to.col },
              captured: aiOutcome.captured,
            };
            const updatedTokens = [
              ...moveTokensRef.current,
              formatMoveToken(
                aiMove.from.row,
                aiMove.from.col,
                aiMove.to.row,
                aiMove.to.col,
                aiPromo
              ),
            ];
            lastMoveRef.current = aiLastMove;
            moveTokensRef.current = updatedTokens;
            setLastMove(aiLastMove);
            setMoveTokens(updatedTokens);
            setMoveCount((c) => c + 1);
            setStatusText(currentLogic.gameStatus);
            setIsInCheck(aiOutcome.inCheck);
            if (currentLogic.isGameOver) {
              setIsGameOver(true);
              setGameResult(resolveGameOverResult(currentLogic.gameStatus));
            }
          }
        }
        setIsAiThinking(false);
        aiTimerRef.current = null;
      }, 450);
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
        playSound('ui-click', soundMuted);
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

  const handleUndoMove = () => {
    if (isAiThinking || isGameOver || pendingPromotion) return;
    const stepsToUndo = mode === 'ai' ? 2 : 1;
    if (snapshotsRef.current.length < stepsToUndo) return;

    playSound('ui-click', soundMuted);
    let targetSnapshot: GameSnapshot | undefined;
    for (let i = 0; i < stepsToUndo; i++) {
      targetSnapshot = snapshotsRef.current.pop();
    }
    if (!targetSnapshot) return;

    logicRef.current = targetSnapshot.logic.clone();
    lastMoveRef.current = targetSnapshot.lastMove;
    moveTokensRef.current = [...targetSnapshot.moveTokens];
    setLastMove(targetSnapshot.lastMove);
    setMoveTokens(targetSnapshot.moveTokens);
    setStatusText(logicRef.current.gameStatus);
    setIsInCheck(targetSnapshot.isInCheck);
    setSelectedSquare(null);
    setValidMoves([]);
    setConfirmResign(false);
    setMoveCount((c) => c + 1);
  };

  const handleNewGame = () => {
    playSound('ui-click', soundMuted);
    resetBoardState();
    playSound('game-start', soundMuted);
  };

  const handleResign = () => {
    const logic = logicRef.current;
    if (logic.isGameOver || isAiThinking) return;
    if (!confirmResign) {
      playSound('ui-click', soundMuted);
      setConfirmResign(true);
      return;
    }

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
    setConfirmResign(false);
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
          moves: moveTokensRef.current.join(' '),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => {});
          }
        }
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

  const isModePaused =
    (mode === 'ai' && !aiModeEnabled) ||
    (mode === 'hotseat' && !hotseatModeEnabled);

  if (isModePaused) {
    return (
      <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-4 pb-16 md:pb-8 animate-page-enter">
        <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-xl">
          <i className="fa-solid fa-pause" />
        </div>
        <h1 className="text-xl font-bold text-white">
          {mode === 'ai' ? 'Robot Mode Paused' : 'Human Mode Paused'}
        </h1>
        <p className="text-sm text-slate-400">
          This game mode is currently paused by the administrator.
        </p>
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/');
          }}
          className="min-h-[44px] px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl transition-colors cursor-pointer"
        >
          Back to Arena
        </button>
      </div>
    );
  }

  const board = logicRef.current.boardState;
  const checkedKingPos = isInCheck
    ? logicRef.current.findKing(logicRef.current.currentPlayer)
    : null;
  const capturedByWhite = logicRef.current.capturedPieces.white;
  const capturedByBlack = logicRef.current.capturedPieces.black;
  const material = computeMaterialTotals(board);
  const whiteAdvantage = material.white - material.black;
  const blackAdvantage = material.black - material.white;

  const canUndo =
    !isAiThinking &&
    !isGameOver &&
    !pendingPromotion &&
    snapshotsRef.current.length >= (mode === 'ai' ? 2 : 1);

  const movePairs: { turn: number; white: string; black?: string }[] = [];
  for (let i = 0; i < moveTokens.length; i += 2) {
    movePairs.push({
      turn: i / 2 + 1,
      white: moveTokens[i],
      black: moveTokens[i + 1],
    });
  }

  const rowIndices = isFlipped
    ? [7, 6, 5, 4, 3, 2, 1, 0]
    : [0, 1, 2, 3, 4, 5, 6, 7];
  const colIndices = isFlipped
    ? [7, 6, 5, 4, 3, 2, 1, 0]
    : [0, 1, 2, 3, 4, 5, 6, 7];

  const topColor: PieceColor = isFlipped ? 'white' : 'black';
  const bottomColor: PieceColor = isFlipped ? 'black' : 'white';

  const renderPlayerBar = (sideColor: PieceColor) => {
    const isWhiteSide = sideColor === 'white';
    const isTurn = !isGameOver && logicRef.current.currentPlayer === sideColor;
    const captured = isWhiteSide ? capturedByWhite : capturedByBlack;
    const lead = isWhiteSide ? whiteAdvantage : blackAdvantage;

    const label =
      mode === 'ai'
        ? isWhiteSide
          ? 'You (White)'
          : activeMaster
            ? `${activeMaster.name} (${activeMaster.rating})`
            : `ChessKid Bot · ${selectedBotDifficulty}`
        : isWhiteSide
          ? 'Player 1 (White)'
          : 'Player 2 (Black)';

    return (
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors ${
          isTurn
            ? 'bg-slate-800/90 border-emerald-500/45'
            : 'bg-slate-950/60 border-slate-800/90'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {mode === 'ai' && !isWhiteSide && activeMaster ? (
            <MasterEmblem master={activeMaster} size="sm" />
          ) : (
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                isWhiteSide
                  ? 'bg-slate-100 border-slate-300 text-slate-900'
                  : 'bg-slate-800 border-slate-700 text-slate-200'
              }`}
            >
              <i
                className={`fa-solid ${
                  mode === 'ai' && !isWhiteSide ? 'fa-robot' : 'fa-chess-king'
                } text-xs`}
              />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-white truncate">
              {label}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {isGameOver
                ? 'Match ended'
                : isTurn
                  ? mode === 'ai' && !isWhiteSide && isAiThinking
                    ? 'Thinking...'
                    : 'To move'
                  : mode === 'ai' && !isWhiteSide && activeMaster
                    ? activeMaster.styleLabel
                    : 'Waiting'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center -space-x-1">
            {captured.slice(-8).map((p, idx) => (
              <ChessPiece
                key={`${p}-${idx}`}
                piece={p}
                className="w-4 h-4 sm:w-5 sm:h-5"
              />
            ))}
          </div>
          {lead > 0 && (
            <span className="text-xs font-notation font-semibold text-emerald-400 ml-1">
              +{lead}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={
        isFullscreen
          ? ''
          : 'max-w-6xl mx-auto flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 sm:gap-7 pb-16 lg:pb-0 animate-page-enter'
      }
    >
      {/* Main Chessboard Column (Board-Only Target for Fullscreen) */}
      <div
        ref={arenaContainerRef}
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#0f172a] flex flex-col items-center justify-center p-2 sm:p-3 overflow-y-auto'
            : 'w-full max-w-[500px] lg:max-w-[590px] flex flex-col space-y-2'
        }
      >
        <div
          className={
            isFullscreen
              ? 'w-full max-w-[min(95vw,calc(100dvh-230px))] sm:max-w-[min(92vw,calc(100dvh-250px))] flex flex-col space-y-2 my-auto'
              : 'w-full flex flex-col space-y-2'
          }
        >
        {/* Compact Top Strip (Mobile always, Desktop when Fullscreen) */}
        <div
          className={`${
            isFullscreen ? 'flex' : 'flex lg:hidden'
          } items-center justify-between gap-2 px-1 text-xs text-slate-300`}
        >
          {!isFullscreen && mode === 'ai' ? (
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                setShowOpponentModal(true);
              }}
              className="min-h-[36px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200 flex items-center gap-1.5 truncate cursor-pointer"
            >
              <i className="fa-solid fa-crown text-amber-400 text-[10px] shrink-0" />
              <span className="truncate">
                {activeMaster
                  ? `${activeMaster.name} · ${activeMaster.rating}`
                  : `Robot · ${selectedBotDifficulty}`}
              </span>
              <i className="fa-solid fa-chevron-down text-[10px] text-slate-400 shrink-0" />
            </button>
          ) : (
            <span
              className={`font-medium truncate ${
                isInCheck && !isGameOver
                  ? 'text-red-300'
                  : isGameOver
                    ? 'text-emerald-300'
                    : 'text-slate-200'
              }`}
            >
              {isFullscreen ? statusText : 'Hotseat Match'}
            </span>
          )}
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-notation text-slate-200 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800">
              {formatDuration(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <i
                className={`fa-solid ${
                  soundMuted
                    ? 'fa-volume-xmark text-red-400'
                    : 'fa-volume-high text-emerald-400'
                }`}
              />
              <span className="hidden sm:inline">
                {soundMuted ? 'Muted' : 'Sound'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Board'}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <i
                className={`fa-solid ${
                  isFullscreen ? 'fa-compress' : 'fa-expand'
                } text-emerald-400`}
              />
              <span>{isFullscreen ? 'Exit' : 'Full'}</span>
            </button>
          </div>
        </div>

        {/* Board Surface Card */}
        <div className="bg-slate-900 border border-slate-800 p-2 sm:p-3.5 rounded-2xl shadow-2xl space-y-2">
          {renderPlayerBar(topColor)}

          {/* 8x8 Interactive Chessboard */}
          <div
            id="chessboard"
            className={`grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-lg overflow-hidden border-2 border-slate-700/90 shadow-inner ${
              isAiThinking ? 'pointer-events-none' : ''
            }`}
          >
            {rowIndices.map((row, visualRowIdx) =>
              colIndices.map((col, visualColIdx) => {
                const piece = board[row][col];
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

                let squareBg = isLight ? 'bg-[#edece4]' : 'bg-[#347353]';
                if (isLastFrom || isLastTo) {
                  squareBg = isLight ? 'bg-[#f4e47c]' : 'bg-[#a49c36]';
                }
                if (isSelected) {
                  squareBg = isLight ? 'bg-[#fbbf24]' : 'bg-[#d97706]';
                }

                return (
                  <div
                    key={`${row}-${col}`}
                    onClick={() => handleSquareClick(row, col)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, row, col)}
                    className={`chess-square relative flex items-center justify-center w-full h-full aspect-square transition-colors duration-100 ${squareBg} ${
                      isFriendly && !isGameOver ? 'cursor-pointer' : ''
                    } ${isValidMove ? 'cursor-pointer' : ''}`}
                  >
                    {isCheckedKing && (
                      <span className="absolute inset-0.5 rounded-full bg-red-600/60 ring-2 ring-red-400 animate-check-glow pointer-events-none" />
                    )}

                    {isLastTo && lastMove?.captured && (
                      <span
                        key={`cap-${moveCount}`}
                        className="absolute inset-1.5 rounded-full border-2 border-amber-300 animate-capture-ripple pointer-events-none"
                      />
                    )}

                    {isCaptureTarget && (
                      <span className="absolute inset-1 rounded-full border-[3px] border-slate-950/35 pointer-events-none" />
                    )}

                    {/* Rank coordinate on left visual edge */}
                    {visualColIdx === 0 && (
                      <span
                        className={`absolute top-0.5 left-1 text-[9px] sm:text-[10px] font-notation font-semibold leading-none pointer-events-none ${
                          isLight ? 'text-slate-700' : 'text-emerald-100/90'
                        }`}
                      >
                        {8 - row}
                      </span>
                    )}

                    {/* File coordinate on bottom visual edge */}
                    {visualRowIdx === 7 && (
                      <span
                        className={`absolute bottom-0.5 right-1 text-[9px] sm:text-[10px] font-notation font-semibold leading-none pointer-events-none ${
                          isLight ? 'text-slate-700' : 'text-emerald-100/90'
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
                        className={`relative z-10 flex items-center justify-center w-full h-full transition-transform duration-150 ${
                          isSelected ? 'scale-105' : 'hover:scale-105'
                        } ${isLastTo ? 'animate-piece-arrive' : ''}`}
                      >
                        <ChessPiece piece={piece} className="w-[82%] h-[82%]" />
                      </div>
                    )}

                    {isValidMove && !piece && (
                      <div className="relative z-10 w-[28%] h-[28%] rounded-full bg-slate-950/30 pointer-events-none" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {renderPlayerBar(bottomColor)}
        </div>

        {/* Compact Board Quick Action Toolbar (Mobile always, Desktop when Fullscreen) */}
        {!isGameOver ? (
          <div
            className={`grid grid-cols-4 gap-2 ${
              isFullscreen ? '' : 'lg:hidden'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                setIsFlipped((prev) => !prev);
              }}
              className="min-h-[44px] bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <i className="fa-solid fa-retweet" />
              <span>Flip</span>
            </button>
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndoMove}
              className="min-h-[44px] bg-slate-900 hover:bg-slate-800 disabled:opacity-45 border border-slate-800 rounded-xl text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <i className="fa-solid fa-rotate-left" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleNewGame}
              className="min-h-[44px] bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-emerald-300 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <i className="fa-solid fa-plus" />
              <span>New</span>
            </button>
            <button
              type="button"
              disabled={isAiThinking}
              onClick={handleResign}
              className={`min-h-[44px] rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border disabled:opacity-45 ${
                confirmResign
                  ? 'bg-red-500/20 border-red-500/50 text-red-200'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200'
              }`}
            >
              <i className="fa-solid fa-flag" />
              <span>{confirmResign ? 'Confirm?' : 'Resign'}</span>
            </button>
          </div>
        ) : (
          isFullscreen && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleNewGame}
                className="min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <i className="fa-solid fa-rotate-right" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className="min-h-[44px] bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <i className="fa-solid fa-compress text-emerald-400" />
                <span>Exit Fullscreen</span>
              </button>
            </div>
          )
        )}
        </div>

        {/* Pawn Promotion Modal (inside arenaContainerRef so it renders in native fullscreen) */}
        {pendingPromotion && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
            onClick={() => setPendingPromotion(null)}
          >
            <div
              className="bg-slate-900 p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 animate-modal-pop"
              onClick={(e) => e.stopPropagation()}
            >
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
                      className="w-16 h-16 rounded-xl bg-slate-700 hover:bg-emerald-500/30 border border-slate-600 hover:border-emerald-400 flex items-center justify-center transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <ChessPiece piece={code} className="w-12 h-12" />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setPendingPromotion(null)}
                className="w-full min-h-[40px] text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Match Control & Notation Sidebar (Hidden when Board Fullscreen is active) */}
      {!isFullscreen && (
        <div className="w-full max-w-[500px] lg:w-88 bg-slate-900 border border-slate-800 p-4 sm:p-6 rounded-2xl space-y-4">
          <div className="hidden lg:flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-white">Match Control</h2>
              <p className="text-xs text-slate-400 capitalize truncate">
                {mode === 'ai'
                  ? activeMaster
                    ? `vs. ${activeMaster.name} · ${activeMaster.styleLabel}`
                    : `Robot Match · ${selectedBotDifficulty}`
                  : 'Hotseat Match'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-notation text-slate-300 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg">
                {formatDuration(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={onToggleSound}
                title={soundMuted ? 'Unmute Sound' : 'Mute Sound'}
                className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i
                  className={`fa-solid ${
                    soundMuted
                      ? 'fa-volume-xmark text-red-400'
                      : 'fa-volume-high text-emerald-400'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                title="Fullscreen Board"
                className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-expand text-emerald-400" />
              </button>
            </div>
          </div>

          {mode === 'ai' && (
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                setShowOpponentModal(true);
              }}
              className="w-full min-h-[42px] px-3.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl flex items-center justify-between gap-2 text-xs font-medium text-slate-200 cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <i className="fa-solid fa-crown text-amber-400" />
                <span className="truncate">
                  {activeMaster
                    ? `${activeMaster.name} (${activeMaster.rating})`
                    : `Standard Bot (${selectedBotDifficulty})`}
                </span>
              </span>
              <span className="text-emerald-400 shrink-0">Change</span>
            </button>
          )}

          {/* Status Banner */}
          <div
            id="status-area"
            className={`text-sm sm:text-base font-semibold px-4 py-3 rounded-xl text-center border flex items-center justify-center gap-2 ${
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

          {/* Desktop Quick Utility Row */}
          {!isGameOver && (
            <div className="hidden lg:grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  setIsFlipped((prev) => !prev);
                }}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-retweet" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                disabled={!canUndo}
                onClick={handleUndoMove}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 disabled:opacity-45 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <i className="fa-solid fa-rotate-left" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-expand text-emerald-400" />
                <span>Fullscreen</span>
              </button>
            </div>
          )}

          {/* Move History Log */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Move Log</span>
              <span className="font-notation">{moveTokens.length} ply</span>
            </div>
            <div className="h-36 lg:h-44 overflow-y-auto pr-1 space-y-1 text-xs font-notation">
              {movePairs.length === 0 ? (
                <p className="text-slate-500 text-center py-10 font-sans">
                  Tap or drag any White piece to start playing.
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
            <div id="game-controls" className="hidden lg:grid grid-cols-1 gap-2.5">
              <button
                id="new-game-btn"
                type="button"
                onClick={handleNewGame}
                className="w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-rotate-right mr-2" />
                New Game
              </button>
              <button
                id="resign-btn"
                type="button"
                onClick={handleResign}
                disabled={isAiThinking}
                className={`w-full min-h-[44px] font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer disabled:opacity-50 border ${
                  confirmResign
                    ? 'bg-red-500/20 hover:bg-red-500/30 border-red-500/50 text-red-200'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                <i className="fa-solid fa-flag mr-2" />
                {confirmResign ? 'Tap Again to Confirm Resign' : 'Resign Match'}
              </button>
            </div>
          ) : (
            <div
              id="save-game-section"
              className="space-y-3 pt-1 animate-modal-pop"
            >
              <div className="flex items-center justify-between text-xs text-slate-400 font-notation px-1">
                <span>{moveTokens.length} moves</span>
                <span>Duration {formatDuration(elapsedSeconds)}</span>
              </div>
              {isLoggedIn ? (
                <>
                  <form onSubmit={handleSaveGame}>
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <i className="fa-solid fa-floppy-disk mr-2" />
                      {saving ? 'Saving...' : 'Save Match & View Profile'}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={handleNewGame}
                    className="w-full min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    Play Again
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleNewGame}
                    className="w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    <i className="fa-solid fa-rotate-right mr-2" />
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSound('ui-click', soundMuted);
                      onNavigate('/login');
                    }}
                    className="w-full min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    Sign In to Save History
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate('/');
                }}
                className="w-full min-h-[44px] text-center text-xs text-slate-400 hover:text-white py-1 cursor-pointer"
              >
                Return to Arena
              </button>
            </div>
          )}
        </div>
      )}

      {/* Opponent Switcher Modal (World Masters + Classic Bots) */}
      {showOpponentModal && mode === 'ai' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          onClick={() => setShowOpponentModal(false)}
        >
          <div
            className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85dvh] overflow-y-auto animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Choose AI Opponent
                </h3>
                <p className="text-xs text-slate-400">
                  Selecting a new opponent starts a fresh board.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOpponentModal(false)}
                className="min-h-[38px] px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400">
                World-Famous Grandmasters
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CHESS_MASTERS.map((master) => {
                  const isCurrent = selectedMasterId === master.id;
                  return (
                    <button
                      key={master.id}
                      type="button"
                      onClick={() => {
                        playSound('ui-click', soundMuted);
                        setShowOpponentModal(false);
                        onNavigate(`/game?mode=ai&master=${master.id}`);
                      }}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-center gap-3 ${
                        isCurrent
                          ? 'bg-emerald-500/10 border-emerald-500/60'
                          : 'bg-slate-950/80 hover:bg-slate-800 border-slate-800'
                      }`}
                    >
                      <MasterEmblem master={master} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">
                          {master.name} ·{' '}
                          <span className="font-notation text-emerald-400">
                            {master.rating}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {master.styleLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <p className="text-xs font-semibold text-slate-400">
                Standard Training Bots
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(['casual', 'balanced', 'tactical'] as AIDifficulty[]).map(
                  (lvl) => {
                    const isCurrent =
                      !selectedMasterId && selectedBotDifficulty === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          playSound('ui-click', soundMuted);
                          setShowOpponentModal(false);
                          onNavigate(`/game?mode=ai&difficulty=${lvl}`);
                        }}
                        className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-medium capitalize cursor-pointer ${
                          isCurrent
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-semibold'
                            : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
