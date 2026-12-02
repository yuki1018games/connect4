import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { BOARD_THEME_LIST, BOARD_THEMES, BoardThemeId } from '../utils/themes';

interface ThemeModalProps {
  isOpen: boolean;
  themeId: BoardThemeId;
  onSelectTheme: (id: BoardThemeId) => void;
  onClose: () => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  themeId,
  onSelectTheme,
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

  const currentTheme = BOARD_THEMES[themeId];
  const isDark = currentTheme.isDark;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
    >
      <div
        className={`w-full max-w-md rounded-2xl border shadow-xl p-6 ${currentTheme.cardClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-center justify-between gap-4 pb-4 border-b ${
            isDark ? 'border-slate-800' : 'border-zinc-100'
          }`}
        >
          <div>
            <h2 id="theme-modal-title" className="text-lg font-bold tracking-tight">
              盤面テーマ設定
            </h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
              盤面とコマのカラーリングをいつでも切り替えられます
            </p>
          </div>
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

        <div className="mt-4 space-y-2.5">
          {BOARD_THEME_LIST.map((theme) => {
            const selected = theme.id === themeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                aria-pressed={selected}
                className={[
                  'w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all focus-visible:outline-none focus-visible:ring-2',
                  selected
                    ? isDark
                      ? 'border-sky-400 bg-slate-800/90 ring-1 ring-sky-400/50'
                      : 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900/15'
                    : isDark
                      ? 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/50'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/70',
                ].join(' ')}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Mini board & discs color swatch */}
                  <div
                    className="w-14 h-10 rounded-lg p-1.5 grid grid-cols-2 gap-1 shrink-0 shadow-inner border border-black/10"
                    style={{ backgroundColor: theme.swatchColors.board }}
                    aria-hidden="true"
                  >
                    <span
                      className="rounded-full"
                      style={{ backgroundColor: theme.swatchColors.p1 }}
                    />
                    <span
                      className="rounded-full"
                      style={{ backgroundColor: theme.swatchColors.hole }}
                    />
                    <span
                      className="rounded-full"
                      style={{ backgroundColor: theme.swatchColors.hole }}
                    />
                    <span
                      className="rounded-full"
                      style={{ backgroundColor: theme.swatchColors.p2 }}
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">
                      {theme.name}（{theme.subtitle}）
                    </p>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-zinc-500'}`}>
                      {theme.p1.colorLabel} × {theme.p2.colorLabel}のコマ ·{' '}
                      {theme.id === 'classic'
                        ? '温かみのある木目調'
                        : theme.id === 'modern'
                          ? '目に優しいダーク基調'
                          : '明るく軽やかなパステル調'}
                    </p>
                  </div>
                </div>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    selected
                      ? isDark
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-zinc-900 text-white'
                      : isDark
                        ? 'border border-slate-700'
                        : 'border border-zinc-200'
                  }`}
                  aria-hidden="true"
                >
                  {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${currentTheme.primaryButtonClass}`}
          >
            完了
          </button>
        </div>
      </div>
    </div>
  );
};
