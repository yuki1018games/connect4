import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  HelpCircle,
  History,
  LogOut,
  Palette,
  RotateCcw,
  Settings2,
  Trophy,
  Undo2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Disc } from './components/Disc';
import { GameBoard } from './components/GameBoard';
import { ReviewPanel } from './components/ReviewPanel';
import { RulesModal } from './components/RulesModal';
import { ThemeModal } from './components/ThemeModal';
import { VictoryConfetti } from './components/VictoryConfetti';
import {
  Board,
  buildBoardFromMoves,
  checkWin,
  cloneBoard,
  COLS,
  Coord,
  createEmptyBoard,
  GamePhase,
  getAvailableRow,
  isBoardFull,
  MoveRecord,
  pickSmartAiMove,
  Player,
  ROWS,
} from './utils/gameLogic';
import { soundManager } from './utils/sound';
import { BOARD_THEME_LIST, BOARD_THEMES, BoardThemeId } from './utils/themes';

type OpponentMode = 'pvp' | 'ai';
type StarterChoice = 'p1' | 'p2' | 'random';
type TimerMode = 'unlimited' | 'timed';
type TimeoutRule = 'lose' | 'switch';

const TIME_LIMIT_OPTIONS = [10, 15, 30, 60] as const;
const THEME_STORAGE_KEY = 'connect4-board-theme';

function loadSavedTheme(): BoardThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'classic' || saved === 'modern' || saved === 'pop') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'classic';
}

interface MatchScore {
  p1: number;
  p2: number;
  draws: number;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [opponentMode, setOpponentMode] = useState<OpponentMode>('pvp');
  const [p1Name, setP1Name] = useState<string>('プレイヤー 1');
  const [p2Name, setP2Name] = useState<string>('プレイヤー 2');
  const [starterChoice, setStarterChoice] = useState<StarterChoice>('p1');
  const [alternateStarter, setAlternateStarter] = useState<boolean>(true);
  const [timerMode, setTimerMode] = useState<TimerMode>('unlimited');
  const [turnLimitSec, setTurnLimitSec] = useState<number>(15);
  const [timeoutRule, setTimeoutRule] = useState<TimeoutRule>('lose');
  const [reviewEnabled, setReviewEnabled] = useState<boolean>(true);

  const [board, setBoard] = useState<Board>(() => createEmptyBoard());
  const [roundStarter, setRoundStarter] = useState<Player>(1);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(1);
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [winner, setWinner] = useState<Player | null>(null);
  const [winningLine, setWinningLine] = useState<Coord[]>([]);
  const [winningLines, setWinningLines] = useState<Coord[][]>([]);
  const [winSummary, setWinSummary] = useState<string | null>(null);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [scores, setScores] = useState<MatchScore>({ p1: 0, p2: 0, draws: 0 });
  const [remainingMs, setRemainingMs] = useState<number>(15000);
  const [timeoutNotice, setTimeoutNotice] = useState<string | null>(null);
  const [reviewStep, setReviewStep] = useState<number>(0);
  const [branchMoves, setBranchMoves] = useState<MoveRecord[]>([]);

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isThemeOpen, setIsThemeOpen] = useState<boolean>(false);
  const [isQuitConfirmOpen, setIsQuitConfirmOpen] = useState<boolean>(false);
  const [themeId, setThemeId] = useState<BoardThemeId>(loadSavedTheme);
  const lastBeepSecRef = useRef<number | null>(null);

  const theme = BOARD_THEMES[themeId];
  const focusRing = theme.isDark
    ? 'focus-visible:ring-sky-400'
    : 'focus-visible:ring-zinc-900';

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // Ignore storage access errors
    }
  }, [themeId]);

  const isAiMode = opponentMode === 'ai';
  const displayP1 = p1Name.trim() || (isAiMode ? 'あなた' : 'プレイヤー 1');
  const displayP2 = isAiMode ? 'AIプレイヤー' : p2Name.trim() || 'プレイヤー 2';

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  };

  const resolveInitialStarter = (choice: StarterChoice): Player => {
    if (choice === 'p1') return 1;
    if (choice === 'p2') return 2;
    return Math.random() < 0.5 ? 1 : 2;
  };

  const startNewMatch = () => {
    const first = resolveInitialStarter(starterChoice);
    setBoard(createEmptyBoard());
    setHistory([]);
    setWinner(null);
    setWinningLine([]);
    setWinningLines([]);
    setWinSummary(null);
    setRoundNumber(1);
    setScores({ p1: 0, p2: 0, draws: 0 });
    setRoundStarter(first);
    setCurrentPlayer(first);
    setRemainingMs(turnLimitSec * 1000);
    setTimeoutNotice(null);
    setReviewStep(0);
    setBranchMoves([]);
    lastBeepSecRef.current = null;
    setPhase('PLAYING');
  };

  const startNextRound = () => {
    const nextStarter: Player = alternateStarter
      ? roundStarter === 1
        ? 2
        : 1
      : roundStarter;

    setBoard(createEmptyBoard());
    setHistory([]);
    setWinner(null);
    setWinningLine([]);
    setWinningLines([]);
    setWinSummary(null);
    setRoundNumber((r) => r + 1);
    setRoundStarter(nextStarter);
    setCurrentPlayer(nextStarter);
    setRemainingMs(turnLimitSec * 1000);
    setTimeoutNotice(null);
    setReviewStep(0);
    setBranchMoves([]);
    lastBeepSecRef.current = null;
    setPhase('PLAYING');
  };

  const resetCurrentRound = () => {
    setBoard(createEmptyBoard());
    setHistory([]);
    setWinner(null);
    setWinningLine([]);
    setWinningLines([]);
    setWinSummary(null);
    setCurrentPlayer(roundStarter);
    setRemainingMs(turnLimitSec * 1000);
    setTimeoutNotice(null);
    setReviewStep(0);
    setBranchMoves([]);
    lastBeepSecRef.current = null;
    setPhase('PLAYING');
  };

  const returnToMenu = () => {
    setIsQuitConfirmOpen(false);
    setTimeoutNotice(null);
    setReviewStep(0);
    setBranchMoves([]);
    setPhase('TITLE_MENU');
  };

  const enterReview = () => {
    setBranchMoves([]);
    setReviewStep(history.length);
    setPhase('REVIEW');
  };

  const exitReview = () => {
    setBranchMoves([]);
    setPhase('GAME_OVER');
  };

  const selectReviewStep = useCallback(
    (step: number) => {
      setBranchMoves([]);
      setReviewStep(Math.max(0, Math.min(history.length, step)));
    },
    [history.length]
  );

  const stepBranchBack = useCallback(() => {
    if (branchMoves.length === 0) return;
    soundManager.playUndo();
    setBranchMoves((prev) => prev.slice(0, -1));
  }, [branchMoves.length]);

  const resetBranch = useCallback(() => {
    setBranchMoves([]);
  }, []);

  const requestQuitMatch = () => {
    const hasProgress =
      history.length > 0 || scores.p1 > 0 || scores.p2 > 0 || scores.draws > 0;
    if (phase === 'PLAYING' && hasProgress) {
      setIsQuitConfirmOpen(true);
    } else {
      returnToMenu();
    }
  };

  const isTimerPaused = isRulesOpen || isThemeOpen || isQuitConfirmOpen;

  // Turn countdown timer (paused while a modal is open)
  useEffect(() => {
    if (phase !== 'PLAYING' || timerMode !== 'timed' || isTimerPaused) {
      return;
    }

    let lastTime = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTime;
      lastTime = now;

      setRemainingMs((prev) => Math.max(0, prev - elapsed));
    }, 100);

    return () => window.clearInterval(interval);
  }, [phase, timerMode, isTimerPaused]);

  // Subtle tick warning in the final 3 seconds
  const remainingSec = Math.ceil(remainingMs / 1000);
  useEffect(() => {
    if (phase !== 'PLAYING' || timerMode !== 'timed' || isTimerPaused) {
      lastBeepSecRef.current = null;
      return;
    }

    if (remainingSec > 0 && remainingSec <= 3 && lastBeepSecRef.current !== remainingSec) {
      lastBeepSecRef.current = remainingSec;
      soundManager.playTick();
    } else if (remainingSec > 3) {
      lastBeepSecRef.current = null;
    }
  }, [remainingSec, phase, timerMode, isTimerPaused]);

  // Handle timeout when remaining time reaches 0
  useEffect(() => {
    if (phase !== 'PLAYING' || timerMode !== 'timed') return;
    if (remainingMs > 0) return;

    const timedOutName = currentPlayer === 1 ? displayP1 : displayP2;
    const nextPlayer: Player = currentPlayer === 1 ? 2 : 1;
    const nextPlayerName = nextPlayer === 1 ? displayP1 : displayP2;

    lastBeepSecRef.current = null;

    if (timeoutRule === 'lose') {
      soundManager.playTimeout();
      setTimeout(() => soundManager.playWin(), 180);
      setWinner(nextPlayer);
      setWinningLine([]);
      setWinningLines([]);
      setWinSummary(`${timedOutName} の持ち時間が0秒になり時間切れ`);
      setScores((prev) => ({
        ...prev,
        p1: nextPlayer === 1 ? prev.p1 + 1 : prev.p1,
        p2: nextPlayer === 2 ? prev.p2 + 1 : prev.p2,
      }));
      setPhase('GAME_OVER');
      return;
    }

    soundManager.playTimeout();
    setTimeoutNotice(`${timedOutName} の持ち時間が0秒になったため、${nextPlayerName} の番に交代しました`);
    setCurrentPlayer(nextPlayer);
    setRemainingMs(turnLimitSec * 1000);
  }, [remainingMs, phase, timerMode, timeoutRule, currentPlayer, displayP1, displayP2, turnLimitSec]);

  const commitMove = useCallback(
    (col: number, actor: Player) => {
      if (phase !== 'PLAYING' || currentPlayer !== actor) return;

      const row = getAvailableRow(board, col);
      if (row === -1) return;

      const nextBoard = cloneBoard(board);
      nextBoard[row][col] = actor;

      const move: MoveRecord = { row, col, player: actor };
      const nextHistory = [...history, move];

      setBoard(nextBoard);
      setHistory(nextHistory);
      setTimeoutNotice(null);

      const winResult = checkWin(nextBoard);
      if (winResult) {
        const impactDelay = 135 + row * 24;
        soundManager.playDrop(row);
        setTimeout(() => soundManager.playWin(), impactDelay);
        setWinner(winResult.winner);
        setWinningLine(winResult.line);
        setWinningLines(winResult.lines);
        setWinSummary(winResult.summaryLabel);
        setScores((prev) => ({
          ...prev,
          p1: winResult.winner === 1 ? prev.p1 + 1 : prev.p1,
          p2: winResult.winner === 2 ? prev.p2 + 1 : prev.p2,
        }));
        setPhase('GAME_OVER');
        return;
      }

      if (isBoardFull(nextBoard)) {
        soundManager.playDrop(row);
        setTimeout(() => soundManager.playDraw(), 135 + row * 24);
        setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
        setPhase('GAME_OVER');
        return;
      }

      soundManager.playDrop(row);
      setCurrentPlayer(actor === 1 ? 2 : 1);
      setRemainingMs(turnLimitSec * 1000);
      lastBeepSecRef.current = null;
    },
    [phase, board, currentPlayer, history, turnLimitSec]
  );

  const handleDropDisc = useCallback(
    (col: number) => {
      if (isAiMode && currentPlayer === 2) return;
      commitMove(col, currentPlayer);
    },
    [isAiMode, currentPlayer, commitMove]
  );

  // Tactical AI move after realistic thinking delay
  useEffect(() => {
    if (phase !== 'PLAYING' || !isAiMode || currentPlayer !== 2 || isTimerPaused) {
      return;
    }

    const aiTimer = window.setTimeout(() => {
      const col = pickSmartAiMove(board, 2);
      if (col !== -1) {
        commitMove(col, 2);
      }
    }, 620);

    return () => window.clearTimeout(aiTimer);
  }, [phase, isAiMode, currentPlayer, isTimerPaused, board, commitMove]);

  const canUndo =
    phase === 'PLAYING' &&
    history.length > 0 &&
    (!isAiMode || (currentPlayer === 1 && history.some((m) => m.player === 1)));

  const handleUndo = () => {
    if (!canUndo) return;

    if (isAiMode) {
      // Undo back to just before Player 1's most recent move
      let cutIndex = history.length - 1;
      while (cutIndex >= 0 && history[cutIndex].player !== 1) {
        cutIndex--;
      }
      if (cutIndex < 0) return;

      const nextBoard = cloneBoard(board);
      for (let i = history.length - 1; i >= cutIndex; i--) {
        const m = history[i];
        nextBoard[m.row][m.col] = null;
      }

      soundManager.playUndo();
      setBoard(nextBoard);
      setHistory(history.slice(0, cutIndex));
      setCurrentPlayer(1);
      setRemainingMs(turnLimitSec * 1000);
      setTimeoutNotice(null);
      lastBeepSecRef.current = null;
      return;
    }

    const last = history[history.length - 1];
    const nextBoard = cloneBoard(board);
    nextBoard[last.row][last.col] = null;

    soundManager.playUndo();
    setBoard(nextBoard);
    setHistory(history.slice(0, -1));
    setCurrentPlayer(last.player);
    setRemainingMs(turnLimitSec * 1000);
    setTimeoutNotice(null);
    lastBeepSecRef.current = null;
  };

  const isAiThinking = phase === 'PLAYING' && isAiMode && currentPlayer === 2;
  const lastMove = history.length > 0 ? history[history.length - 1] : null;
  const maxCells = ROWS * COLS;

  // Derived state for Post-Game Review (感想戦)
  const reviewCombinedMoves =
    phase === 'REVIEW' ? [...history.slice(0, reviewStep), ...branchMoves] : [];
  const reviewBoard =
    phase === 'REVIEW' ? buildBoardFromMoves(reviewCombinedMoves) : board;
  const reviewLastMove =
    phase === 'REVIEW'
      ? reviewCombinedMoves.length > 0
        ? reviewCombinedMoves[reviewCombinedMoves.length - 1]
        : null
      : lastMove;
  const reviewWinResult = phase === 'REVIEW' ? checkWin(reviewBoard) : null;
  const reviewIsFull = phase === 'REVIEW' ? isBoardFull(reviewBoard) : false;
  const reviewNextPlayer: Player =
    reviewCombinedMoves.length > 0
      ? reviewCombinedMoves[reviewCombinedMoves.length - 1].player === 1
        ? 2
        : 1
      : roundStarter;
  const canExploreBranch =
    phase === 'REVIEW' && !reviewWinResult && !reviewIsFull;

  const handleReviewDropDisc = useCallback(
    (col: number) => {
      if (!canExploreBranch) return;
      const row = getAvailableRow(reviewBoard, col);
      if (row === -1) return;

      soundManager.playDrop(row);
      setBranchMoves((prev) => [
        ...prev,
        { row, col, player: reviewNextPlayer },
      ]);
    },
    [canExploreBranch, reviewBoard, reviewNextPlayer]
  );

  // Left/Right arrow key stepping during 感想戦
  useEffect(() => {
    if (phase !== 'REVIEW' || isRulesOpen || isThemeOpen || isQuitConfirmOpen) {
      return;
    }

    const handleReviewKeys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (branchMoves.length > 0) {
          stepBranchBack();
        } else if (reviewStep > 0) {
          selectReviewStep(reviewStep - 1);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (branchMoves.length === 0 && reviewStep < history.length) {
          selectReviewStep(reviewStep + 1);
        }
      }
    };

    window.addEventListener('keydown', handleReviewKeys);
    return () => window.removeEventListener('keydown', handleReviewKeys);
  }, [
    phase,
    isRulesOpen,
    isThemeOpen,
    isQuitConfirmOpen,
    branchMoves.length,
    reviewStep,
    history.length,
    stepBranchBack,
    selectReviewStep,
  ]);

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${theme.pageBg}`}>
      {/* Clean 3-Zone Top Bar */}
      <header className={`w-full border-b backdrop-blur-sm transition-colors duration-200 ${theme.headerClass}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={returnToMenu}
            className={`text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 ${focusRing} rounded-md px-1 -mx-1 ${
              theme.isDark ? 'text-slate-100' : 'text-zinc-900'
            }`}
          >
            四目並べ
          </button>

          {/* Zone 2: Concise Navigation Controls */}
          <nav
            className={`flex items-center gap-4 sm:gap-6 text-sm font-medium ${
              theme.isDark ? 'text-slate-300' : 'text-zinc-600'
            }`}
          >
            <button
              type="button"
              onClick={() => setIsRulesOpen(true)}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 py-1.5 focus-visible:outline-none focus-visible:ring-2 ${focusRing} rounded-md ${
                theme.isDark ? 'hover:text-white' : 'hover:text-zinc-900'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>遊び方</span>
            </button>
            <button
              type="button"
              onClick={() => setIsThemeOpen(true)}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 py-1.5 focus-visible:outline-none focus-visible:ring-2 ${focusRing} rounded-md ${
                theme.isDark ? 'hover:text-white' : 'hover:text-zinc-900'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>テーマ</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!isMuted}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 py-1.5 focus-visible:outline-none focus-visible:ring-2 ${focusRing} rounded-md ${
                theme.isDark ? 'hover:text-white' : 'hover:text-zinc-900'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden xs:inline sm:inline">{isMuted ? '消音中' : '効果音'}</span>
            </button>
            {phase !== 'TITLE_MENU' && (
              <button
                type="button"
                onClick={returnToMenu}
                className={`hidden sm:inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 py-1.5 focus-visible:outline-none focus-visible:ring-2 ${focusRing} rounded-md ${
                  theme.isDark ? 'hover:text-white' : 'hover:text-zinc-900'
                }`}
              >
                <Settings2 className="w-4 h-4" />
                <span>対局設定</span>
              </button>
            )}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {phase === 'TITLE_MENU' ? (
              <button
                type="button"
                onClick={startNewMatch}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.primaryButtonClass}`}
              >
                対局を始める
              </button>
            ) : (
              <button
                type="button"
                onClick={resetCurrentRound}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.primaryButtonClass}`}
              >
                盤面をリセット
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center py-6 sm:py-8 px-4 sm:px-6">
        {phase === 'TITLE_MENU' ? (
          /* TITLE_MENU: Setup & Tabletop Entry */
          <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Game Overview & Tactile Preview */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p
                  className={`text-xs font-medium tracking-wide ${
                    theme.isDark ? 'text-slate-400' : 'text-zinc-500'
                  }`}
                >
                  1台のデバイスで2人対戦 · 7列 × 6行 · {theme.name}（{theme.subtitle}）
                </p>
                <h1
                  className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight [text-wrap:balance] leading-[1.15] ${
                    theme.isDark ? 'text-slate-50' : 'text-zinc-900'
                  }`}
                >
                  交互に落として、先に4つ揃える。
                </h1>
                <p
                  className={`text-base leading-relaxed max-w-lg ${
                    theme.isDark ? 'text-slate-300' : 'text-zinc-600'
                  }`}
                >
                  スマホやパソコンを囲んで、その場ですぐに対戦できる四目並べです。縦・横・斜めのいずれかに自分のコマを4つ並べたプレイヤーの勝利となります。
                </p>
              </div>

              {/* Miniature Decorative Showcase Board Preview */}
              <div
                style={theme.boardFrameStyle}
                className={`rounded-2xl p-4 border max-w-sm transition-all duration-200 ${theme.boardFrameClass}`}
              >
                <div className="grid grid-cols-5 gap-2">
                  {[
                    null, null, null, null, null,
                    null, null, 2, null, null,
                    null, 1, 1, 2, null,
                    2, 1, 2, 1, null,
                    1, 2, 1, 2, 1,
                  ].map((val, i) => (
                    <div
                      key={i}
                      className={`aspect-square rounded-full p-[6%] flex items-center justify-center transition-colors duration-200 ${theme.holeClass}`}
                    >
                      {val === 1 && (
                        <Disc
                          player={1}
                          themeId={themeId}
                          isWinning={i === 12 || i === 16 || i === 20 || i === 8}
                        />
                      )}
                      {val === 2 && <Disc player={2} themeId={themeId} />}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Match Configuration Form */}
            <div className="lg:col-span-6">
              <div className={`rounded-2xl border shadow-sm p-6 sm:p-8 space-y-6 transition-colors duration-200 ${theme.cardClass}`}>
                <div>
                  <h2 className={`text-xl font-bold ${theme.isDark ? 'text-slate-50' : 'text-zinc-900'}`}>
                    対局の準備
                  </h2>
                  <p className={`mt-1 text-sm ${theme.isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
                    対戦モードや盤面テーマ、持ち時間を決めて対局を開始します。
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Opponent Mode Selector: PvP vs AI Practice */}
                  <div>
                    <span
                      className={`block text-sm font-semibold mb-1.5 ${
                        theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                      }`}
                    >
                      対戦相手
                    </span>
                    <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-lg ${theme.segmentTrackClass}`}>
                      <button
                        type="button"
                        onClick={() => setOpponentMode('pvp')}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                          opponentMode === 'pvp'
                            ? theme.segmentActiveClass
                            : theme.segmentInactiveClass
                        }`}
                      >
                        <Users className="w-4 h-4 shrink-0" />
                        <span>対人戦（2人）</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpponentMode('ai')}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                          opponentMode === 'ai'
                            ? theme.segmentActiveClass
                            : theme.segmentInactiveClass
                        }`}
                      >
                        <Bot className="w-4 h-4 shrink-0" />
                        <span>AI練習（1人）</span>
                      </button>
                    </div>
                  </div>

                  {/* Board Theme Selector */}
                  <div>
                    <span
                      className={`block text-sm font-semibold mb-1.5 ${
                        theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                      }`}
                    >
                      盤面テーマ
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {BOARD_THEME_LIST.map((item) => {
                        const selected = item.id === themeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setThemeId(item.id)}
                            aria-pressed={selected}
                            className={`text-left p-2.5 rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                              selected
                                ? theme.isDark
                                  ? 'bg-slate-800 border-sky-400 ring-1 ring-sky-400/30'
                                  : 'bg-white border-zinc-900 ring-1 ring-zinc-900/15 shadow-sm'
                                : theme.isDark
                                  ? 'bg-slate-800/50 border-slate-700/80 hover:border-slate-600'
                                  : 'bg-zinc-50/70 border-zinc-200 hover:border-zinc-300 hover:bg-white'
                            }`}
                          >
                            <div
                              className="h-7 w-full rounded-md px-2 flex items-center justify-center gap-1.5 mb-2"
                              style={{ backgroundColor: item.swatchColors.board }}
                            >
                              <span
                                className="w-3 h-3 rounded-full shadow-inner"
                                style={{ backgroundColor: item.swatchColors.p1 }}
                              />
                              <span
                                className="w-3 h-3 rounded-full shadow-inner"
                                style={{ backgroundColor: item.swatchColors.hole }}
                              />
                              <span
                                className="w-3 h-3 rounded-full shadow-inner"
                                style={{ backgroundColor: item.swatchColors.p2 }}
                              />
                            </div>
                            <p
                              className={`text-xs font-bold leading-tight truncate ${
                                theme.isDark ? 'text-slate-100' : 'text-zinc-900'
                              }`}
                            >
                              {item.name}
                            </p>
                            <p
                              className={`text-[11px] leading-tight mt-0.5 truncate ${
                                theme.isDark ? 'text-slate-400' : 'text-zinc-500'
                              }`}
                            >
                              {item.subtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Player 1 Name */}
                  <div>
                    <label
                      htmlFor="p1-name"
                      className={`flex items-center gap-2 text-sm font-semibold mb-1.5 ${
                        theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                      }`}
                    >
                      <Disc player={1} size="sm" themeId={themeId} />
                      <span>
                        {isAiMode
                          ? `あなた（${theme.p1.colorLabel}・円マーク）`
                          : `プレイヤー 1（${theme.p1.colorLabel}・円マーク）`}
                      </span>
                    </label>
                    <input
                      id="p1-name"
                      type="text"
                      maxLength={16}
                      value={p1Name}
                      onChange={(e) => setP1Name(e.target.value)}
                      placeholder={isAiMode ? 'あなた' : 'プレイヤー 1'}
                      className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-colors ${theme.inputClass}`}
                    />
                  </div>

                  {/* Player 2 Name or AI Opponent Info */}
                  {isAiMode ? (
                    <div className={`p-3 rounded-xl border flex items-center gap-3 ${theme.subtlePanelClass}`}>
                      <Disc player={2} size="sm" themeId={themeId} />
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold flex items-center gap-1.5 ${theme.isDark ? 'text-slate-100' : 'text-zinc-800'}`}>
                          <span>AIプレイヤー（{theme.p2.colorLabel}・星マーク）</span>
                        </p>
                        <p className={`text-xs ${theme.isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
                          3つ揃ったリーチをふさぎ、4つ揃う手を狙います
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="p2-name"
                        className={`flex items-center gap-2 text-sm font-semibold mb-1.5 ${
                          theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                        }`}
                      >
                        <Disc player={2} size="sm" themeId={themeId} />
                        <span>プレイヤー 2（{theme.p2.colorLabel}・星マーク）</span>
                      </label>
                      <input
                        id="p2-name"
                        type="text"
                        maxLength={16}
                        value={p2Name}
                        onChange={(e) => setP2Name(e.target.value)}
                        placeholder="プレイヤー 2"
                        className={`w-full px-3.5 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-colors ${theme.inputClass}`}
                      />
                    </div>
                  )}

                  {/* Starting Player */}
                  <div>
                    <span
                      className={`block text-sm font-semibold mb-1.5 ${
                        theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                      }`}
                    >
                      第1局の先攻
                    </span>
                    <div className={`grid grid-cols-3 gap-1.5 p-1 rounded-lg ${theme.segmentTrackClass}`}>
                      {(
                        [
                          { id: 'p1', label: isAiMode ? 'あなた' : 'プレイヤー 1' },
                          { id: 'p2', label: isAiMode ? 'AI' : 'プレイヤー 2' },
                          { id: 'random', label: 'ランダム' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStarterChoice(opt.id)}
                          className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                            starterChoice === opt.id
                              ? theme.segmentActiveClass
                              : theme.segmentInactiveClass
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Timer Mode Selector */}
                  <div className="space-y-2.5">
                    <div>
                      <span
                        className={`block text-sm font-semibold mb-1.5 ${
                          theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                        }`}
                      >
                        思考時間モード
                      </span>
                      <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-lg ${theme.segmentTrackClass}`}>
                        <button
                          type="button"
                          onClick={() => setTimerMode('unlimited')}
                          className={`py-2 px-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                            timerMode === 'unlimited'
                              ? theme.segmentActiveClass
                              : theme.segmentInactiveClass
                          }`}
                        >
                          ノーマル（時間制限なし）
                        </button>
                        <button
                          type="button"
                          onClick={() => setTimerMode('timed')}
                          className={`py-2 px-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                            timerMode === 'timed'
                              ? theme.segmentActiveClass
                              : theme.segmentInactiveClass
                          }`}
                        >
                          持ち時間（制限あり）
                        </button>
                      </div>
                    </div>

                    {timerMode === 'timed' && (
                      <div className={`p-3.5 rounded-xl border space-y-3 ${theme.subtlePanelClass}`}>
                        <div className="space-y-2">
                          <span className={`block text-xs font-semibold ${theme.isDark ? 'text-slate-300' : 'text-zinc-700'}`}>
                            1手あたりの持ち時間
                          </span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {TIME_LIMIT_OPTIONS.map((sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => setTurnLimitSec(sec)}
                                className={`py-2 px-2 font-mono text-xs sm:text-sm font-semibold tabular-nums rounded-lg border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                                  turnLimitSec === sec
                                    ? theme.isDark
                                      ? 'bg-slate-100 text-slate-950 border-slate-100'
                                      : 'bg-zinc-900 text-white border-zinc-900'
                                    : theme.isDark
                                      ? 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
                                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300 hover:text-zinc-900'
                                }`}
                              >
                                {sec}秒
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className={`pt-2 border-t space-y-1.5 ${theme.isDark ? 'border-slate-700/80' : 'border-zinc-200/70'}`}>
                          <span className={`block text-xs font-semibold ${theme.isDark ? 'text-slate-300' : 'text-zinc-700'}`}>
                            0秒になったときのルール
                          </span>
                          <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-lg ${theme.isDark ? 'bg-slate-900/80' : 'bg-zinc-200/60'}`}>
                            <button
                              type="button"
                              onClick={() => setTimeoutRule('lose')}
                              className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                                timeoutRule === 'lose'
                                  ? theme.segmentActiveClass
                                  : theme.segmentInactiveClass
                              }`}
                            >
                              時間切れで負け
                            </button>
                            <button
                              type="button"
                              onClick={() => setTimeoutRule('switch')}
                              className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                                timeoutRule === 'switch'
                                  ? theme.segmentActiveClass
                                  : theme.segmentInactiveClass
                              }`}
                            >
                              自動でターン交代
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selectable Post-Game Review (感想戦) */}
                  <div>
                    <span
                      className={`block text-sm font-semibold mb-1.5 ${
                        theme.isDark ? 'text-slate-200' : 'text-zinc-800'
                      }`}
                    >
                      対局後の感想戦
                    </span>
                    <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-lg ${theme.segmentTrackClass}`}>
                      <button
                        type="button"
                        onClick={() => setReviewEnabled(true)}
                        className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                          reviewEnabled
                            ? theme.segmentActiveClass
                            : theme.segmentInactiveClass
                        }`}
                      >
                        あり（棋譜・分岐検討）
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewEnabled(false)}
                        className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                          !reviewEnabled
                            ? theme.segmentActiveClass
                            : theme.segmentInactiveClass
                        }`}
                      >
                        なし
                      </button>
                    </div>
                  </div>

                  {/* Alternate Starter Toggle */}
                  <label className="flex items-center justify-between gap-4 pt-1 cursor-pointer select-none">
                    <div>
                      <span className={`block text-sm font-medium ${theme.isDark ? 'text-slate-200' : 'text-zinc-800'}`}>
                        2局目以降は先攻を交互に入れ替える
                      </span>
                      <span className={`block text-xs ${theme.isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
                        連戦するときに公平な順番で遊べます
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={alternateStarter}
                      onChange={(e) => setAlternateStarter(e.target.checked)}
                      className={`w-5 h-5 rounded cursor-pointer shrink-0 ${theme.isDark ? 'accent-sky-400' : 'accent-zinc-900'}`}
                    />
                  </label>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={startNewMatch}
                    className={`flex-1 py-3 px-6 text-sm font-bold rounded-xl transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.primaryButtonClass}`}
                  >
                    対局を始める
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRulesOpen(true)}
                    className={`py-3 px-5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.secondaryButtonClass}`}
                  >
                    ルールを見る
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* PLAYING & GAME_OVER: Single-Device 2-Player Arena */
          <div className="max-w-6xl w-full mx-auto space-y-5">
            {/* Match Meta Strip (Unboxed Typography) */}
            <div
              className={`flex flex-wrap items-center justify-between gap-4 px-1 text-xs sm:text-sm ${
                theme.isDark ? 'text-slate-400' : 'text-zinc-500'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                <span className={`font-sans font-semibold ${theme.isDark ? 'text-slate-200' : 'text-zinc-800'}`}>
                  {isAiMode ? 'AI練習モード' : '2人対戦'}
                </span>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${theme.isDark ? 'text-slate-200' : 'text-zinc-800'}`}>
                  第 {roundNumber} 局
                </span>
                <span aria-hidden="true">·</span>
                <span>手数 {history.length} / {maxCells}</span>
                <span aria-hidden="true">·</span>
                <span>引き分け {scores.draws}</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">
                  {timerMode === 'timed'
                    ? `持ち時間 ${turnLimitSec}秒/手（${timeoutRule === 'lose' ? '0秒で負け' : '0秒で交代'}）`
                    : 'ノーマル（時間制限なし）'}
                </span>
              </div>

              <div className={`text-xs ${theme.isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
                {phase === 'PLAYING'
                  ? isAiThinking
                    ? 'AIが次の手を考えています...'
                    : '列をタップ、または数字キー 1〜7 でコマを落とします'
                  : phase === 'REVIEW'
                    ? '感想戦 · 左右キーで手数移動、盤面クリックで変化検討'
                    : '対局終了'}
              </div>
            </div>

            {/* Auto-turn-switch notice on timeout */}
            {phase === 'PLAYING' && timeoutNotice && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-xl border px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm ${
                  theme.isDark
                    ? 'bg-amber-950/50 border-amber-800/70 text-amber-200'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <Clock className={`w-4 h-4 shrink-0 ${theme.isDark ? 'text-amber-400' : 'text-amber-700'}`} />
                <span className="font-medium">{timeoutNotice}</span>
              </div>
            )}

            {/* Game Over Result Banner (Non-blocking, sits cleanly above board) */}
            {phase === 'GAME_OVER' && (
              <div
                role="status"
                aria-live="polite"
                className={[
                  'animate-victory-banner rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm',
                  theme.isDark
                    ? winner === 1
                      ? theme.p1.bannerDarkClass
                      : winner === 2
                        ? theme.p2.bannerDarkClass
                        : 'bg-slate-900 border-slate-800'
                    : winner === 1
                      ? theme.p1.bannerLightClass
                      : winner === 2
                        ? theme.p2.bannerLightClass
                        : 'bg-white border-zinc-200',
                ].join(' ')}
              >
                <div className="flex items-center gap-3.5">
                  {winner ? (
                    <div className="relative shrink-0">
                      <Disc player={winner} size="md" themeId={themeId} />
                      <span
                        className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border shadow-sm ${
                          theme.isDark ? 'border-slate-900' : 'border-white'
                        } ${winner === 1 ? theme.p1.badgeClass : theme.p2.badgeClass}`}
                        aria-hidden="true"
                      >
                        <Trophy className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center ${
                        theme.isDark ? 'bg-slate-800 text-slate-300' : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      <Trophy className="w-4 h-4" />
                    </div>
                  )}
                  <div>
                    <p
                      className={`text-base sm:text-xl font-extrabold tracking-tight ${
                        theme.isDark ? 'text-slate-50' : 'text-zinc-900'
                      }`}
                    >
                      {winner
                        ? `${winner === 1 ? displayP1 : displayP2} の勝利！`
                        : '引き分け'}
                    </p>
                    <p className={`text-xs sm:text-sm ${theme.isDark ? 'text-slate-300' : 'text-zinc-600'}`}>
                      {winner
                        ? `${winSummary ?? '4つ並びが完成しました'} · ${history.length}手で決着`
                        : 'すべてのマスが埋まりました'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                  {reviewEnabled && history.length > 0 && (
                    <button
                      type="button"
                      onClick={enterReview}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                        theme.isDark
                          ? 'border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700'
                          : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50'
                      }`}
                    >
                      <History className="w-4 h-4" />
                      <span>感想戦</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={returnToMenu}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.secondaryButtonClass}`}
                  >
                    設定へ戻る
                  </button>
                  <button
                    type="button"
                    onClick={startNextRound}
                    className={`px-5 py-2.5 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.primaryButtonClass}`}
                  >
                    {alternateStarter ? '次の対局（先攻交代）' : 'もう一局'}
                  </button>
                </div>
              </div>
            )}

            {/* Post-Game Review Controls Panel */}
            {phase === 'REVIEW' && (
              <ReviewPanel
                history={history}
                reviewStep={reviewStep}
                branchMoves={branchMoves}
                p1Name={displayP1}
                p2Name={displayP2}
                themeId={themeId}
                branchWinner={branchMoves.length > 0 ? reviewWinResult?.winner ?? null : null}
                branchDraw={branchMoves.length > 0 && !reviewWinResult && reviewIsFull}
                matchWinner={winner}
                matchWinSummary={winSummary}
                alternateStarter={alternateStarter}
                onSelectStep={selectReviewStep}
                onStepBranchBack={stepBranchBack}
                onResetBranch={resetBranch}
                onExitReview={exitReview}
                onStartNextRound={startNextRound}
              />
            )}

            {/* 3-Column Tabletop Grid: Player 1 | Board | Player 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,540px)_240px] gap-5 lg:gap-8 items-start justify-center">
              {/* Mobile Compact Side-by-Side Scoreboard / Desktop Left Player 1 Card */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-0 lg:mt-14">
                <PlayerCard
                  player={1}
                  name={displayP1}
                  score={scores.p1}
                  isActive={
                    (phase === 'PLAYING' && currentPlayer === 1) ||
                    (phase === 'REVIEW' && canExploreBranch && reviewNextPlayer === 1)
                  }
                  isWinner={
                    (phase === 'GAME_OVER' && winner === 1) ||
                    (phase === 'REVIEW' &&
                      (reviewWinResult?.winner === 1 ||
                        (branchMoves.length === 0 &&
                          reviewStep === history.length &&
                          winner === 1)))
                  }
                  isStarter={roundStarter === 1}
                  timerMode={phase === 'REVIEW' ? 'unlimited' : timerMode}
                  turnLimitSec={turnLimitSec}
                  remainingMs={remainingMs}
                  themeId={themeId}
                />

                {/* Mobile-only Player 2 card placed beside Player 1 */}
                <div className="lg:hidden">
                  <PlayerCard
                    player={2}
                    name={displayP2}
                    score={scores.p2}
                    isActive={
                      (phase === 'PLAYING' && currentPlayer === 2) ||
                      (phase === 'REVIEW' && canExploreBranch && reviewNextPlayer === 2)
                    }
                    isWinner={
                      (phase === 'GAME_OVER' && winner === 2) ||
                      (phase === 'REVIEW' &&
                        (reviewWinResult?.winner === 2 ||
                          (branchMoves.length === 0 &&
                            reviewStep === history.length &&
                            winner === 2)))
                    }
                    isStarter={roundStarter === 2}
                    isBot={isAiMode}
                    timerMode={phase === 'REVIEW' ? 'unlimited' : timerMode}
                    turnLimitSec={turnLimitSec}
                    remainingMs={remainingMs}
                    themeId={themeId}
                  />
                </div>
              </div>

              {/* Center Focal Anchor: Interactive Board + Utility Controls */}
              <div className="space-y-4">
                <GameBoard
                  board={reviewBoard}
                  currentPlayer={phase === 'REVIEW' ? reviewNextPlayer : currentPlayer}
                  isInteractive={
                    (phase === 'PLAYING' && !isAiThinking) ||
                    canExploreBranch
                  }
                  winningLine={
                    phase === 'REVIEW' ? reviewWinResult?.line ?? [] : winningLine
                  }
                  winningLines={
                    phase === 'REVIEW' ? reviewWinResult?.lines ?? [] : winningLines
                  }
                  winner={
                    phase === 'REVIEW' ? reviewWinResult?.winner ?? null : winner
                  }
                  lastMove={reviewLastMove}
                  moveCount={
                    phase === 'REVIEW' ? reviewCombinedMoves.length : history.length
                  }
                  suppressEffects={phase === 'REVIEW'}
                  disableArrowNavigation={phase === 'REVIEW'}
                  themeId={themeId}
                  onDropDisc={
                    phase === 'REVIEW' ? handleReviewDropDisc : handleDropDisc
                  }
                />

                {/* Board Action Toolbar */}
                {phase !== 'REVIEW' && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={!canUndo}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                        theme.isDark
                          ? 'border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800'
                          : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50'
                      }`}
                    >
                      <Undo2 className="w-4 h-4" />
                      <span>1手戻す</span>
                    </button>

                    <button
                      type="button"
                      onClick={resetCurrentRound}
                      disabled={history.length === 0 && phase === 'PLAYING'}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                        theme.isDark
                          ? 'border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800'
                          : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50'
                      }`}
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>やり直す</span>
                    </button>

                    <button
                      type="button"
                      onClick={requestQuitMatch}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                        theme.isDark
                          ? 'border-rose-800/70 bg-slate-900 text-rose-300 hover:bg-rose-950/60 hover:border-rose-700'
                          : 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50 hover:border-rose-300'
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>対局をやめる</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop Right Player 2 Card */}
              <div className="hidden lg:block lg:mt-14">
                <PlayerCard
                  player={2}
                  name={displayP2}
                  score={scores.p2}
                  isActive={
                    (phase === 'PLAYING' && currentPlayer === 2) ||
                    (phase === 'REVIEW' && canExploreBranch && reviewNextPlayer === 2)
                  }
                  isWinner={
                    (phase === 'GAME_OVER' && winner === 2) ||
                    (phase === 'REVIEW' &&
                      (reviewWinResult?.winner === 2 ||
                        (branchMoves.length === 0 &&
                          reviewStep === history.length &&
                          winner === 2)))
                  }
                  isStarter={roundStarter === 2}
                  isBot={isAiMode}
                  timerMode={phase === 'REVIEW' ? 'unlimited' : timerMode}
                  turnLimitSec={turnLimitSec}
                  remainingMs={remainingMs}
                  themeId={themeId}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <VictoryConfetti
        winner={phase === 'GAME_OVER' ? winner : null}
        delayMs={winningLine.length >= 4 && lastMove ? 135 + lastMove.row * 24 : 80}
        themeId={themeId}
      />

      <RulesModal
        isOpen={isRulesOpen}
        themeId={themeId}
        onClose={() => setIsRulesOpen(false)}
      />

      <ThemeModal
        isOpen={isThemeOpen}
        themeId={themeId}
        onSelectTheme={setThemeId}
        onClose={() => setIsThemeOpen(false)}
      />

      {isQuitConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/55 backdrop-blur-[2px]"
          onClick={() => setIsQuitConfirmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quit-dialog-title"
        >
          <div
            className={`w-full max-w-sm rounded-2xl border shadow-xl p-6 space-y-4 ${theme.cardClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <h2 id="quit-dialog-title" className="text-lg font-bold tracking-tight">
                対局をやめますか？
              </h2>
              <p className={`text-sm leading-relaxed ${theme.isDark ? 'text-slate-300' : 'text-zinc-600'}`}>
                現在の盤面とスコアはリセットされ、対局設定画面に戻ります。
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsQuitConfirmOpen(false)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.secondaryButtonClass}`}
              >
                対局を続ける
              </button>
              <button
                type="button"
                onClick={returnToMenu}
                className="px-4 py-2.5 text-sm font-bold text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                対局をやめる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface PlayerCardProps {
  player: Player;
  name: string;
  score: number;
  isActive: boolean;
  isWinner: boolean;
  isStarter: boolean;
  isBot?: boolean;
  timerMode: TimerMode;
  turnLimitSec: number;
  remainingMs: number;
  themeId: BoardThemeId;
}

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  name,
  score,
  isActive,
  isWinner,
  isStarter,
  isBot = false,
  timerMode,
  turnLimitSec,
  remainingMs,
  themeId,
}) => {
  const theme = BOARD_THEMES[themeId];
  const isDark = theme.isDark;
  const playerTokens = player === 1 ? theme.p1 : theme.p2;

  const statusText = isWinner
    ? '勝利'
    : isActive
      ? isBot
        ? '思考中...'
        : 'あなたの番'
      : '待機中';

  const totalMs = turnLimitSec * 1000;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const progressRatio = isActive && totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const isUrgent = isActive && timerMode === 'timed' && remainingSec <= 3;

  return (
    <div
      className={[
        'rounded-2xl border p-4 sm:p-5 transition-all duration-150',
        isDark ? 'bg-slate-900' : 'bg-white',
        isActive || isWinner
          ? playerTokens.activeRingClass
          : isDark
            ? 'border-slate-800 opacity-85'
            : 'border-zinc-200/80 opacity-80',
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0">
            <Disc player={player} size="md" themeId={themeId} />
          </div>
          <div className="min-w-0">
            <p
              className={`text-sm sm:text-base font-bold truncate flex items-center gap-1.5 ${
                isDark ? 'text-slate-100' : 'text-zinc-900'
              }`}
            >
              {isBot && (
                <Bot className={`w-4 h-4 shrink-0 ${isDark ? 'text-slate-400' : 'text-zinc-500'}`} />
              )}
              <span className="truncate">{name}</span>
            </p>
            <p className={`text-xs whitespace-nowrap ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
              {isStarter ? '先攻' : '後攻'}
              <span aria-hidden="true"> · </span>
              <span
                className={
                  isWinner
                    ? `inline-flex items-center gap-1 font-bold ${isDark ? 'text-white' : 'text-zinc-900'}`
                    : isActive
                      ? playerTokens.activeTextClass
                      : isDark
                        ? 'text-slate-400'
                        : 'text-zinc-500'
                }
              >
                {isWinner && <Trophy className="w-3 h-3 text-amber-500" />}
                {statusText}
              </span>
            </p>
          </div>
        </div>
      </div>

      {timerMode === 'timed' && (
        <div className={`mt-3.5 pt-3 border-t space-y-1.5 ${isDark ? 'border-slate-800' : 'border-zinc-100'}`}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className={`inline-flex items-center gap-1 font-medium ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
              <Clock className="w-3.5 h-3.5" />
              <span>残り時間</span>
            </span>
            <span
              className={`font-mono font-bold tabular-nums ${
                isUrgent
                  ? isDark
                    ? 'text-rose-400'
                    : 'text-rose-600'
                  : isActive
                    ? isDark
                      ? 'text-slate-100'
                      : 'text-zinc-900'
                    : isDark
                      ? 'text-slate-500'
                      : 'text-zinc-400'
              }`}
            >
              {isActive ? `${remainingSec}秒` : `${turnLimitSec}秒`}
            </span>
          </div>
          <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-zinc-100'}`}>
            <div
              style={{ transform: `scaleX(${isActive ? progressRatio : 0})` }}
              className={`h-full w-full origin-left transition-transform duration-100 ease-linear ${
                isUrgent ? 'bg-rose-600' : playerTokens.progressBarClass
              }`}
            />
          </div>
        </div>
      )}

      <div className={`mt-3.5 pt-3 border-t flex items-baseline justify-between ${isDark ? 'border-slate-800' : 'border-zinc-100'}`}>
        <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>勝利数</span>
        <span className={`font-mono text-2xl font-bold tabular-nums ${isDark ? 'text-slate-100' : 'text-zinc-900'}`}>
          {score}
        </span>
      </div>
    </div>
  );
};
