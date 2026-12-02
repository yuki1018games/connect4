import React from 'react';
import { Player } from '../utils/gameLogic';
import { BOARD_THEMES, BoardThemeId } from '../utils/themes';

interface DiscProps {
  player: Player;
  themeId?: BoardThemeId;
  size?: 'sm' | 'md' | 'board';
  isPreview?: boolean;
  isWinning?: boolean;
  isDimmed?: boolean;
  isLastMove?: boolean;
  animateDrop?: boolean;
  dropRow?: number;
  winStaggerMs?: number;
}

export const Disc: React.FC<DiscProps> = ({
  player,
  themeId = 'classic',
  size = 'board',
  isPreview = false,
  isWinning = false,
  isDimmed = false,
  isLastMove = false,
  animateDrop = false,
  dropRow = 0,
  winStaggerMs = 160,
}) => {
  const isP1 = player === 1;
  const theme = BOARD_THEMES[themeId];
  const playerTokens = isP1 ? theme.p1 : theme.p2;

  const sizeClass =
    size === 'sm'
      ? 'w-5 h-5'
      : size === 'md'
        ? 'w-9 h-9'
        : 'w-full h-full';

  const combinedStyle: React.CSSProperties | undefined =
    playerTokens.discStyle || animateDrop || isWinning
      ? ({
          ...(playerTokens.discStyle ?? {}),
          ...(animateDrop
            ? {
                '--drop-distance': -(dropRow + 1.15),
                '--drop-duration': `${155 + dropRow * 24}ms`,
              }
            : {}),
          ...(isWinning ? { '--win-stagger': `${winStaggerMs}ms` } : {}),
        } as React.CSSProperties)
      : undefined;

  return (
    <div
      style={combinedStyle}
      className={[
        'relative rounded-full border shadow-sm select-none flex items-center justify-center transition-opacity duration-200',
        sizeClass,
        playerTokens.discClass,
        animateDrop ? 'animate-disc-drop' : isWinning ? 'animate-win-disc' : '',
        isPreview ? 'opacity-85 shadow-md scale-95' : '',
        isDimmed ? 'opacity-35' : 'opacity-100',
        isWinning
          ? 'ring-[3px] ring-white shadow-[0_0_0_5px_rgba(255,255,255,0.45)] z-10'
          : '',
        !isWinning && isLastMove
          ? 'ring-2 ring-white/80'
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      {/* Expanding shockwave ring on winning discs */}
      {isWinning && size === 'board' && (
        <span
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-white animate-win-ripple"
          aria-hidden="true"
        />
      )}

      {/* Tactile recessed inner dish */}
      <div
        className={`w-[72%] h-[72%] rounded-full border flex items-center justify-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.18)] ${playerTokens.innerRingClass}`}
      >
        {/* Non-hue-only geometric emblem */}
        {size !== 'sm' && (
          isP1 ? (
            <svg viewBox="0 0 24 24" className={`w-[54%] h-[54%] ${playerTokens.emblemClass}`} fill="none">
              <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className={`w-[56%] h-[56%] ${playerTokens.emblemClass}`} fill="currentColor">
              <path d="M12 3.5L14.5 9.5L20.5 12L14.5 14.5L12 20.5L9.5 14.5L3.5 12L9.5 9.5L12 3.5Z" />
            </svg>
          )
        )}
      </div>
    </div>
  );
};
