import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Board,
  COLS,
  Coord,
  getAvailableRow,
  MoveRecord,
  Player,
  ROWS,
} from '../utils/gameLogic';
import { Disc } from './Disc';
import { BOARD_THEMES, BoardThemeId } from '../utils/themes';

interface GameBoardProps {
  board: Board;
  currentPlayer: Player;
  themeId: BoardThemeId;
  isInteractive: boolean;
  winningLine: Coord[];
  winningLines: Coord[][];
  winner: Player | null;
  lastMove: MoveRecord | null;
  moveCount: number;
  suppressEffects?: boolean;
  disableArrowNavigation?: boolean;
  onDropDisc: (col: number) => void;
}

interface SvgSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  currentPlayer,
  themeId,
  isInteractive,
  winningLine,
  winningLines,
  winner,
  lastMove,
  moveCount,
  suppressEffects = false,
  disableArrowNavigation = false,
  onDropDisc,
}) => {
  const theme = BOARD_THEMES[themeId];
  const [activeCol, setActiveCol] = useState<number>(3);
  const [isHoveringBoard, setIsHoveringBoard] = useState<boolean>(false);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [gridSize, setGridSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [svgSegments, setSvgSegments] = useState<SvgSegment[]>([]);

  const winningIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    winningLine.forEach((c, idx) => {
      map.set(`${c.row}-${c.col}`, idx);
    });
    return map;
  }, [winningLine]);

  const hasWin = winningLine.length >= 4;

  // Measure cell centers so the SVG winning connector line hits dead-center at any viewport width
  useLayoutEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl || !hasWin || winningLines.length === 0) {
      setSvgSegments([]);
      return;
    }

    const computeSegments = () => {
      const gridRect = gridEl.getBoundingClientRect();
      setGridSize({ width: gridRect.width, height: gridRect.height });

      const segments: SvgSegment[] = [];
      for (const segment of winningLines) {
        if (segment.length < 2) continue;
        const first = segment[0];
        const last = segment[segment.length - 1];
        const startEl = gridEl.querySelector<HTMLElement>(
          `[data-cell="${first.row}-${first.col}"]`
        );
        const endEl = gridEl.querySelector<HTMLElement>(
          `[data-cell="${last.row}-${last.col}"]`
        );
        if (!startEl || !endEl) continue;

        const r1 = startEl.getBoundingClientRect();
        const r2 = endEl.getBoundingClientRect();
        segments.push({
          x1: r1.left - gridRect.left + r1.width / 2,
          y1: r1.top - gridRect.top + r1.height / 2,
          x2: r2.left - gridRect.left + r2.width / 2,
          y2: r2.top - gridRect.top + r2.height / 2,
        });
      }
      setSvgSegments(segments);
    };

    computeSegments();

    const observer = new ResizeObserver(computeSegments);
    observer.observe(gridEl);
    return () => observer.disconnect();
  }, [hasWin, winningLines]);

  // Keyboard navigation for fast single-device / desktop play
  useEffect(() => {
    if (!isInteractive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key >= '1' && e.key <= String(COLS)) {
        const colIdx = Number(e.key) - 1;
        setActiveCol(colIdx);
        setIsHoveringBoard(true);
        if (getAvailableRow(board, colIdx) !== -1) {
          onDropDisc(colIdx);
        }
        return;
      }

      if (e.key === 'ArrowLeft' && !disableArrowNavigation) {
        e.preventDefault();
        setIsHoveringBoard(true);
        setActiveCol((prev) => (prev - 1 + COLS) % COLS);
      } else if (e.key === 'ArrowRight' && !disableArrowNavigation) {
        e.preventDefault();
        setIsHoveringBoard(true);
        setActiveCol((prev) => (prev + 1) % COLS);
      } else if ((e.key === 'Enter' || e.key === ' ') && !disableArrowNavigation) {
        const activeEl = document.activeElement;
        // Let native button click handle focused buttons outside the board
        if (activeEl instanceof HTMLButtonElement && !activeEl.dataset.boardCol) {
          return;
        }
        e.preventDefault();
        if (getAvailableRow(board, activeCol) !== -1) {
          onDropDisc(activeCol);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInteractive, disableArrowNavigation, activeCol, board, onDropDisc]);

  const targetRow = isInteractive ? getAvailableRow(board, activeCol) : -1;
  const impactDelayMs = lastMove ? 135 + lastMove.row * 24 : 150;

  return (
    <div
      className="w-full max-w-[540px] mx-auto select-none"
      onMouseLeave={() => setIsHoveringBoard(false)}
    >
      {/* Top hover / preview drop rail */}
      <div
        className="grid grid-cols-7 gap-2 sm:gap-2.5 px-3 sm:px-4 mb-2 h-11 sm:h-14 items-center"
        aria-hidden="true"
      >
        {Array.from({ length: COLS }).map((_, col) => {
          const canDrop = isInteractive && getAvailableRow(board, col) !== -1;
          const showPreview = canDrop && isHoveringBoard && activeCol === col;

          return (
            <div key={col} className="flex items-center justify-center h-full">
              <div
                className={`w-9 h-9 sm:w-12 sm:h-12 transition-all duration-150 ${
                  showPreview ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 pointer-events-none'
                }`}
              >
                {showPreview && <Disc player={currentPlayer} themeId={themeId} isPreview />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Physical Connect Four Board + Stand Legs */}
      <div
        className={hasWin && !suppressEffects ? 'animate-board-win-shake' : ''}
        style={
          hasWin && !suppressEffects
            ? ({
                '--win-shake-delay': `${impactDelayMs}ms`,
              } as React.CSSProperties)
            : undefined
        }
      >
        <div
          style={theme.boardFrameStyle}
          className={[
            'relative rounded-2xl sm:rounded-3xl p-3 sm:p-4 border transition-shadow duration-300',
            hasWin
              ? winner === 1
                ? theme.p1.winBoardFrameClass
                : theme.p2.winBoardFrameClass
              : theme.boardFrameClass,
          ].join(' ')}
        >
          {/* Interactive Column Overlay Grid */}
          <div
            ref={gridRef}
            className="relative grid grid-cols-7 gap-2 sm:gap-2.5"
            role="grid"
            aria-label="四目並べの盤面（7列×6行）"
          >
            {Array.from({ length: COLS }).map((_, col) => {
              const availRow = getAvailableRow(board, col);
              const isColPlayable = isInteractive && availRow !== -1;
              const isColFocused = isHoveringBoard && activeCol === col;

              return (
                <button
                  key={col}
                  type="button"
                  data-board-col={col}
                  disabled={!isColPlayable}
                  onMouseEnter={() => {
                    setActiveCol(col);
                    setIsHoveringBoard(true);
                  }}
                  onFocus={() => {
                    setActiveCol(col);
                  }}
                  onClick={() => {
                    if (isColPlayable) {
                      setActiveCol(col);
                      onDropDisc(col);
                    }
                  }}
                  aria-label={`${col + 1}列目にコマを落とす${!isColPlayable ? '（満杯）' : ''}`}
                  className={[
                    'group relative flex flex-col gap-2 sm:gap-2.5 rounded-xl p-0.5 -m-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300',
                    isColPlayable ? 'cursor-pointer' : 'cursor-default',
                    isColPlayable && isColFocused ? 'bg-white/[0.06]' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {Array.from({ length: ROWS }).map((__, row) => {
                    const cell = board[row][col];
                    const winIdx = winningIndexMap.get(`${row}-${col}`);
                    const isWinCell = winIdx !== undefined;
                    const isLast =
                      lastMove !== null &&
                      lastMove.row === row &&
                      lastMove.col === col;
                    const isTargetLanding =
                      isColPlayable &&
                      isColFocused &&
                      targetRow === row &&
                      cell === null;

                    return (
                      <div
                        key={`${row}-${col}`}
                        data-cell={`${row}-${col}`}
                        className={[
                          'relative aspect-square w-full rounded-full flex items-center justify-center p-[5%] transition-colors duration-150',
                          theme.holeClass,
                          isTargetLanding
                            ? currentPlayer === 1
                              ? theme.p1.targetRingClass
                              : theme.p2.targetRingClass
                            : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {cell !== null && (
                          <Disc
                            key={`${row}-${col}-${isLast && !suppressEffects ? moveCount : 'static'}`}
                            player={cell}
                            themeId={themeId}
                            isWinning={isWinCell}
                            isDimmed={hasWin && !isWinCell}
                            isLastMove={isLast && !hasWin}
                            animateDrop={isLast && !suppressEffects}
                            dropRow={row}
                            winStaggerMs={
                              suppressEffects
                                ? 0
                                : isWinCell
                                  ? impactDelayMs + winIdx * 55
                                  : impactDelayMs
                            }
                          />
                        )}
                      </div>
                    );
                  })}
                </button>
              );
            })}

            {/* Animated SVG Winning Line Overlay */}
            {hasWin && svgSegments.length > 0 && gridSize.width > 0 && (
              <svg
                width={gridSize.width}
                height={gridSize.height}
                viewBox={`0 0 ${gridSize.width} ${gridSize.height}`}
                className="pointer-events-none absolute inset-0 z-20 overflow-visible"
                aria-hidden="true"
              >
                {svgSegments.map((seg, idx) => (
                  <g key={idx}>
                    {/* Outer subtle glow stroke */}
                    <line
                      x1={seg.x1}
                      y1={seg.y1}
                      x2={seg.x2}
                      y2={seg.y2}
                      stroke={winner === 1 ? theme.p1.glowStroke : theme.p2.glowStroke}
                      strokeWidth={14}
                      strokeLinecap="round"
                      style={{ '--win-line-delay': `${impactDelayMs + 40}ms` } as React.CSSProperties}
                      className="animate-win-line"
                    />
                    {/* Crisp inner white line */}
                    <line
                      x1={seg.x1}
                      y1={seg.y1}
                      x2={seg.x2}
                      y2={seg.y2}
                      stroke="#FFFFFF"
                      strokeWidth={6}
                      strokeLinecap="round"
                      style={{ '--win-line-delay': `${impactDelayMs + 40}ms` } as React.CSSProperties}
                      className="animate-win-line"
                    />
                  </g>
                ))}
              </svg>
            )}
          </div>

          {/* Column numbers footer for quick visual reference */}
          <div className="grid grid-cols-7 gap-2 sm:gap-2.5 mt-2.5 px-0.5" aria-hidden="true">
            {Array.from({ length: COLS }).map((_, col) => (
              <div
                key={col}
                className={`text-center font-mono text-[11px] tabular-nums transition-colors ${
                  isInteractive && isHoveringBoard && activeCol === col
                    ? theme.colNumberActiveClass
                    : theme.colNumberClass
                }`}
              >
                {col + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Tactile stand legs */}
        <div className="flex justify-between px-4 sm:px-6" aria-hidden="true">
          <div className={`w-8 sm:w-10 h-3 rounded-b-lg shadow-sm ${theme.boardLegClass}`} />
          <div className={`w-8 sm:w-10 h-3 rounded-b-lg shadow-sm ${theme.boardLegClass}`} />
        </div>
      </div>
    </div>
  );
};
