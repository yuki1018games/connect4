import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  RotateCcw,
  SkipBack,
  SkipForward,
  Undo2,
} from 'lucide-react';
import { MoveRecord, Player } from '../utils/gameLogic';
import { BOARD_THEMES, BoardThemeId } from '../utils/themes';

interface ReviewPanelProps {
  history: MoveRecord[];
  reviewStep: number;
  branchMoves: MoveRecord[];
  p1Name: string;
  p2Name: string;
  themeId: BoardThemeId;
  branchWinner: Player | null;
  branchDraw: boolean;
  matchWinner: Player | null;
  matchWinSummary: string | null;
  alternateStarter: boolean;
  onSelectStep: (step: number) => void;
  onStepBranchBack: () => void;
  onResetBranch: () => void;
  onExitReview: () => void;
  onStartNextRound: () => void;
}

export const ReviewPanel: React.FC<ReviewPanelProps> = ({
  history,
  reviewStep,
  branchMoves,
  p1Name,
  p2Name,
  themeId,
  branchWinner,
  branchDraw,
  matchWinner,
  matchWinSummary,
  alternateStarter,
  onSelectStep,
  onStepBranchBack,
  onResetBranch,
  onExitReview,
  onStartNextRound,
}) => {
  const theme = BOARD_THEMES[themeId];
  const isDark = theme.isDark;
  const focusRing = isDark ? 'focus-visible:ring-sky-400' : 'focus-visible:ring-zinc-900';

  const isBranching = branchMoves.length > 0;
  const activeMove = isBranching
    ? branchMoves[branchMoves.length - 1]
    : reviewStep > 0
      ? history[reviewStep - 1]
      : null;

  const activeMoveName = activeMove
    ? activeMove.player === 1
      ? p1Name
      : p2Name
    : null;

  const isAtMainEnd = !isBranching && reviewStep === history.length;

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 shadow-sm ${theme.cardClass}`}>
      {/* Header & Exit/Next Round Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              感想戦モード
            </h2>
            {isBranching ? (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md ${
                  isDark
                    ? 'bg-sky-950/70 text-sky-300 border border-sky-800/70'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                <GitBranch className="w-3 h-3" />
                <span>変化検討中（+{branchMoves.length}手）</span>
              </span>
            ) : (
              <span
                className={`text-xs font-mono tabular-nums ${
                  isDark ? 'text-slate-400' : 'text-zinc-500'
                }`}
              >
                本譜 {reviewStep} / {history.length} 手
              </span>
            )}
          </div>

          <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-300' : 'text-zinc-600'}`}>
            {isBranching ? (
              branchWinner ? (
                <span>
                  変化手順で{' '}
                  <strong className={isDark ? 'text-white' : 'text-zinc-900'}>
                    {branchWinner === 1 ? p1Name : p2Name}
                  </strong>{' '}
                  が4つ揃えました
                </span>
              ) : branchDraw ? (
                '変化手順で引き分けになりました'
              ) : (
                `本譜 ${reviewStep}手目から分岐：${activeMoveName} → ${activeMove!.col + 1}列目`
              )
            ) : activeMove ? (
              <>
                <span>
                  {reviewStep}手目：{activeMoveName} → {activeMove.col + 1}列目
                </span>
                {isAtMainEnd && matchWinner && matchWinSummary && (
                  <span> · {matchWinSummary}</span>
                )}
              </>
            ) : (
              '初期盤面（第0手）· 先頭から手順を確認できます'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExitReview}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.secondaryButtonClass}`}
          >
            結果へ戻る
          </button>
          <button
            type="button"
            onClick={onStartNextRound}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.primaryButtonClass}`}
          >
            {alternateStarter ? '次の対局へ' : 'もう一局'}
          </button>
        </div>
      </div>

      {/* Stepper Controls & Scrubber */}
      <div
        className={`p-3 rounded-xl border space-y-3 ${theme.subtlePanelClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {isBranching ? (
            <div className="flex flex-wrap items-center gap-2 w-full justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onStepBranchBack}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                  }`}
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>検討を1手戻す</span>
                </button>
                <button
                  type="button"
                  onClick={onResetBranch}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${theme.primaryButtonClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>本譜に戻る</span>
                </button>
              </div>
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
                引き続き盤面をクリックして変化を試せます
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectStep(0)}
                  disabled={reviewStep === 0}
                  aria-label="最初の手に戻る"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                  }`}
                >
                  <SkipBack className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">最初</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStep(Math.max(0, reviewStep - 1))}
                  disabled={reviewStep === 0}
                  aria-label="1手戻る"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>1手戻る</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStep(Math.min(history.length, reviewStep + 1))}
                  disabled={reviewStep === history.length}
                  aria-label="1手進む"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                  }`}
                >
                  <span>1手進む</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStep(history.length)}
                  disabled={reviewStep === history.length}
                  aria-label="最後の手に進む"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800'
                      : 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                  }`}
                >
                  <span className="hidden sm:inline">最後</span>
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3 flex-1 min-w-[160px] max-w-xs">
                <input
                  type="range"
                  min={0}
                  max={history.length}
                  value={reviewStep}
                  onChange={(e) => onSelectStep(Number(e.target.value))}
                  aria-label="棋譜の手数スライダー"
                  className={`w-full cursor-pointer ${isDark ? 'accent-sky-400' : 'accent-zinc-900'}`}
                />
                <span
                  className={`font-mono text-xs tabular-nums whitespace-nowrap ${
                    isDark ? 'text-slate-300' : 'text-zinc-600'
                  }`}
                >
                  {reviewStep}/{history.length}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Clickable Move Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectStep(0)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !isBranching && reviewStep === 0
                ? theme.primaryButtonClass
                : isDark
                  ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  : 'bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200/80'
            }`}
          >
            開始
          </button>
          {history.map((move, idx) => {
            const stepNum = idx + 1;
            const isCurrent = !isBranching && reviewStep === stepNum;
            const dotColor =
              move.player === 1 ? theme.swatchColors.p1 : theme.swatchColors.p2;

            return (
              <button
                key={stepNum}
                type="button"
                onClick={() => onSelectStep(stepNum)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-xs tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                  isCurrent
                    ? theme.primaryButtonClass
                    : isDark
                      ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      : 'bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200/80'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                  aria-hidden="true"
                />
                <span>
                  {stepNum}.{move.col + 1}列
                </span>
              </button>
            );
          })}
        </div>

        {!isBranching && (
          <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
            ヒント：左右矢印キー（← / →）で手数を移動でき、盤面の列をクリックするとその局面から別の手を試せます。
          </p>
        )}
      </div>
    </div>
  );
};
