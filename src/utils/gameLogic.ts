export const ROWS = 6;
export const COLS = 7;

export type Player = 1 | 2;
export type CellValue = Player | null;
export type Board = CellValue[][];

export interface Coord {
  row: number;
  col: number;
}

export interface MoveRecord {
  row: number;
  col: number;
  player: Player;
}

export interface WinResult {
  winner: Player;
  line: Coord[];
  lines: Coord[][];
  summaryLabel: string;
}

export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER' | 'REVIEW';

export function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<CellValue>(COLS).fill(null));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

export function getAvailableRow(board: Board, col: number): number {
  if (col < 0 || col >= COLS) return -1;
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === null) {
      return row;
    }
  }
  return -1;
}

export function isBoardFull(board: Board): boolean {
  for (let col = 0; col < COLS; col++) {
    if (board[0][col] === null) return false;
  }
  return true;
}

export function getAvailableColumns(board: Board): number[] {
  const cols: number[] = [];
  for (let col = 0; col < COLS; col++) {
    if (getAvailableRow(board, col) !== -1) {
      cols.push(col);
    }
  }
  return cols;
}

function wouldWinAtCol(board: Board, col: number, player: Player): boolean {
  const row = getAvailableRow(board, col);
  if (row === -1) return false;
  const sim = cloneBoard(board);
  sim[row][col] = player;
  return checkWin(sim)?.winner === player;
}

function scoreWindow(cells: CellValue[], aiPlayer: Player, opponent: Player): number {
  let aiCount = 0;
  let oppCount = 0;
  let emptyCount = 0;

  for (const cell of cells) {
    if (cell === aiPlayer) aiCount++;
    else if (cell === opponent) oppCount++;
    else emptyCount++;
  }

  if (aiCount === 4) return 10000;
  if (oppCount === 4) return -10000;
  if (aiCount === 3 && emptyCount === 1) return 45;
  if (aiCount === 2 && emptyCount === 2) return 9;
  if (oppCount === 3 && emptyCount === 1) return -65;
  if (oppCount === 2 && emptyCount === 2) return -14;

  return 0;
}

function evaluateBoardForAi(board: Board, aiPlayer: Player, opponent: Player): number {
  let score = 0;

  // Center column preference
  for (let row = 0; row < ROWS; row++) {
    if (board[row][3] === aiPlayer) score += 6;
    else if (board[row][3] === opponent) score -= 4;
  }

  // Horizontal windows
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col <= COLS - 4; col++) {
      score += scoreWindow(
        [board[row][col], board[row][col + 1], board[row][col + 2], board[row][col + 3]],
        aiPlayer,
        opponent
      );
    }
  }

  // Vertical windows
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row <= ROWS - 4; row++) {
      score += scoreWindow(
        [board[row][col], board[row + 1][col], board[row + 2][col], board[row + 3][col]],
        aiPlayer,
        opponent
      );
    }
  }

  // Diagonal down-right windows
  for (let row = 0; row <= ROWS - 4; row++) {
    for (let col = 0; col <= COLS - 4; col++) {
      score += scoreWindow(
        [board[row][col], board[row + 1][col + 1], board[row + 2][col + 2], board[row + 3][col + 3]],
        aiPlayer,
        opponent
      );
    }
  }

  // Diagonal down-left windows
  for (let row = 0; row <= ROWS - 4; row++) {
    for (let col = 3; col < COLS; col++) {
      score += scoreWindow(
        [board[row][col], board[row + 1][col - 1], board[row + 2][col - 2], board[row + 3][col - 3]],
        aiPlayer,
        opponent
      );
    }
  }

  return score;
}

const CENTER_ORDER = [3, 2, 4, 1, 5, 0, 6] as const;

export function pickSmartAiMove(board: Board, aiPlayer: Player = 2): number {
  const opponent: Player = aiPlayer === 1 ? 2 : 1;
  const available = CENTER_ORDER.filter((col) => getAvailableRow(board, col) !== -1);
  if (available.length === 0) return -1;

  // 1. Take immediate winning move if available
  for (const col of available) {
    if (wouldWinAtCol(board, col, aiPlayer)) {
      return col;
    }
  }

  // 2. Block any column where the opponent would complete 4 in a row
  for (const col of available) {
    if (wouldWinAtCol(board, col, opponent)) {
      return col;
    }
  }

  // 3. Avoid moves that hand the opponent an immediate win directly above
  const safeCols = available.filter((col) => {
    const row = getAvailableRow(board, col);
    const sim = cloneBoard(board);
    sim[row][col] = aiPlayer;
    return !wouldWinAtCol(sim, col, opponent);
  });

  const candidates = safeCols.length > 0 ? safeCols : available;

  // 4. Pick the highest-scoring tactical move with slight variety on near-ties
  let bestCol = candidates[0];
  let bestScore = -Infinity;

  for (const col of candidates) {
    const row = getAvailableRow(board, col);
    const sim = cloneBoard(board);
    sim[row][col] = aiPlayer;

    const centerBonus = col === 3 ? 4 : col === 2 || col === 4 ? 2 : 0;
    const totalScore =
      evaluateBoardForAi(sim, aiPlayer, opponent) + centerBonus + Math.random() * 1.5;

    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestCol = col;
    }
  }

  return bestCol;
}

const DIRECTIONS: ReadonlyArray<{ dr: number; dc: number; label: string }> = [
  { dr: 0, dc: 1, label: '横' },   // Horizontal
  { dr: 1, dc: 0, label: '縦' },   // Vertical
  { dr: 1, dc: 1, label: '斜め' }, // Diagonal down-right
  { dr: 1, dc: -1, label: '斜め' }, // Diagonal down-left
];

/**
 * Checks the board for 4 or more connected discs in any direction.
 * Returns the winner, all unique winning coordinates, maximal line segments, and a readable summary.
 */
export function checkWin(board: Board): WinResult | null {
  let winningPlayer: Player | null = null;
  const winCoords = new Map<string, Coord>();
  const lines: Coord[][] = [];
  const labels = new Set<string>();
  let maxLen = 4;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const player = board[row][col];
      if (!player) continue;

      for (const { dr, dc, label } of DIRECTIONS) {
        // Skip if previous cell along this direction belongs to the same player (already counted maximal line)
        const prevR = row - dr;
        const prevC = col - dc;
        if (
          prevR >= 0 &&
          prevR < ROWS &&
          prevC >= 0 &&
          prevC < COLS &&
          board[prevR][prevC] === player
        ) {
          continue;
        }

        const segment: Coord[] = [{ row, col }];
        let r = row + dr;
        let c = col + dc;

        while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
          segment.push({ row: r, col: c });
          r += dr;
          c += dc;
        }

        if (segment.length >= 4) {
          winningPlayer = player;
          lines.push(segment);
          labels.add(label);
          if (segment.length > maxLen) {
            maxLen = segment.length;
          }
          for (const coord of segment) {
            winCoords.set(`${coord.row}-${coord.col}`, coord);
          }
        }
      }
    }
  }

  if (winningPlayer !== null) {
    const dirText = Array.from(labels).join('・');
    const summaryLabel = `${dirText}${maxLen}つ並びで決着`;
    return {
      winner: winningPlayer,
      line: Array.from(winCoords.values()),
      lines,
      summaryLabel,
    };
  }

  return null;
}

export function buildBoardFromMoves(moves: MoveRecord[]): Board {
  const board = createEmptyBoard();
  for (const move of moves) {
    if (
      move.row >= 0 &&
      move.row < ROWS &&
      move.col >= 0 &&
      move.col < COLS
    ) {
      board[move.row][move.col] = move.player;
    }
  }
  return board;
}

