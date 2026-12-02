import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { BOARD_THEMES, BoardThemeId } from '../utils/themes';
import { Disc } from './Disc';

interface RulesModalProps {
  isOpen: boolean;
  themeId?: BoardThemeId;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({
  isOpen,
  themeId = 'classic',
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const theme = BOARD_THEMES[themeId];
  const isDark = theme.isDark;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div
        className={`w-full max-w-md rounded-2xl border shadow-xl p-6 ${theme.cardClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center justify-between gap-4 pb-4 border-b ${
            isDark ? 'border-slate-800' : 'border-zinc-100'
          }`}
        >
          <h2 id="rules-modal-title" className="text-lg font-bold tracking-tight">
            四目並べの遊び方
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className={`w-10 h-10 -mr-2 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 ${
              isDark
                ? 'text-slate-400 hover:text-white hover:bg-slate-800 focus-visible:ring-slate-400'
                : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 focus-visible:ring-zinc-900'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className={`mt-4 space-y-4 text-sm leading-relaxed ${
            isDark ? 'text-slate-300' : 'text-zinc-700'
          }`}
        >
          <div
            className={`flex items-center gap-4 p-3 rounded-xl border ${theme.subtlePanelClass}`}
          >
            <div className="flex items-center gap-2 shrink-0">
              <Disc player={1} themeId={themeId} size="md" />
              <Disc player={2} themeId={themeId} size="md" />
            </div>
            <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-zinc-600'}`}>
              {theme.p1.colorLabel}（円マーク）と{theme.p2.colorLabel}（星マーク）のコマを交互に落として競います。
            </p>
          </div>

          <ol className="space-y-2.5 list-decimal list-inside">
            <li>
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                1列選んで落とす：
              </span>
              7つの列のいずれかをタップまたはクリックすると、コマが一番下の空きマスに落ちます。
            </li>
            <li>
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                4つ並べたら勝利：
              </span>
              縦・横・斜めのいずれかに自分のコマを先に4つ連続で並べたプレイヤーの勝ちです。
            </li>
            <li>
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                引き分け：
              </span>
              42マスすべてが埋まっても勝敗がつかない場合は引き分けになります。
            </li>
            <li>
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                持ち時間モード：
              </span>
              対局設定で時間制限をオンにすると、1手ごとの思考時間がカウントされます。0秒になると時間切れで敗北（または設定によりターン交代）となります。
            </li>
            <li>
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                AI練習モード：
              </span>
              1人で練習したいときは、対局設定で「AI練習」を選ぶと、リーチをふさぎながら戦うAIと対戦できます。
            </li>
          </ol>

          <div
            className={`pt-2 border-t text-xs space-y-1 ${
              isDark ? 'border-slate-800 text-slate-400' : 'border-zinc-100 text-zinc-500'
            }`}
          >
            <p className={`font-medium ${isDark ? 'text-slate-200' : 'text-zinc-700'}`}>
              操作のヒント
            </p>
            <p>キーボードでは「1」〜「7」キー、または左右矢印キーと「Enter / Space」で落とせます。</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${theme.primaryButtonClass}`}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
