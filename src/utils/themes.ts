import type React from 'react';

export type BoardThemeId = 'classic' | 'modern' | 'pop';

export interface PlayerThemeTokens {
  colorLabel: string;
  discClass: string;
  discStyle?: React.CSSProperties;
  innerRingClass: string;
  emblemClass: string;
  activeRingClass: string;
  activeTextClass: string;
  progressBarClass: string;
  targetRingClass: string;
  winBoardFrameClass: string;
  bannerLightClass: string;
  bannerDarkClass: string;
  badgeClass: string;
  glowStroke: string;
}

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  pageBg: string;
  headerClass: string;
  cardClass: string;
  subtlePanelClass: string;
  inputClass: string;
  segmentTrackClass: string;
  segmentActiveClass: string;
  segmentInactiveClass: string;
  primaryButtonClass: string;
  secondaryButtonClass: string;
  boardFrameStyle?: React.CSSProperties;
  boardFrameClass: string;
  boardLegClass: string;
  holeClass: string;
  colNumberClass: string;
  colNumberActiveClass: string;
  swatchColors: {
    board: string;
    hole: string;
    p1: string;
    p2: string;
  };
  confettiP1: string[];
  confettiP2: string[];
  p1: PlayerThemeTokens;
  p2: PlayerThemeTokens;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  classic: {
    id: 'classic',
    name: 'クラシック',
    subtitle: '木目調',
    isDark: false,
    pageBg: 'bg-[#F3EFE6] text-stone-900',
    headerClass: 'border-stone-200/90 bg-[#FAF7F2]/85',
    cardClass: 'bg-white border-stone-200/90 text-stone-900',
    subtlePanelClass: 'bg-stone-50 border-stone-200/80',
    inputClass:
      'bg-stone-50 border-stone-200 text-stone-900 focus:bg-white focus:ring-amber-900',
    segmentTrackClass: 'bg-stone-100',
    segmentActiveClass: 'bg-white text-stone-900 shadow-sm',
    segmentInactiveClass: 'text-stone-600 hover:text-stone-900',
    primaryButtonClass: 'bg-[#5C3A21] hover:bg-[#492D18] text-white',
    secondaryButtonClass: 'bg-stone-100 hover:bg-stone-200/80 text-stone-800',
    boardFrameStyle: {
      backgroundColor: '#7A4E2D',
      backgroundImage: [
        'repeating-linear-gradient(92deg, rgba(58,33,14,0.16) 0px, rgba(58,33,14,0.16) 2px, transparent 2px, transparent 11px)',
        'repeating-linear-gradient(88deg, rgba(255,222,185,0.08) 0px, rgba(255,222,185,0.08) 3px, transparent 3px, transparent 17px)',
        'linear-gradient(155deg, #8B5A36 0%, #6F4526 52%, #59351C 100%)',
      ].join(', '),
    },
    boardFrameClass:
      'border-[#4A2B14] shadow-[0_18px_38px_-12px_rgba(48,28,12,0.42),inset_0_2px_0_rgba(255,228,196,0.22)]',
    boardLegClass: 'bg-[#4E2F18]',
    holeClass: 'bg-[#EAE3D5] shadow-[inset_0_3px_7px_rgba(45,25,10,0.42)]',
    colNumberClass: 'text-amber-100/65',
    colNumberActiveClass: 'text-white font-bold',
    swatchColors: {
      board: '#7A4E2D',
      hole: '#EAE3D5',
      p1: '#352820',
      p2: '#D99B43',
    },
    confettiP1: ['#3D2E25', '#5C4638', '#C9A77C', '#F5E6D3', '#7A4E2D'],
    confettiP2: ['#E6AE5C', '#D18D32', '#F7D89C', '#FFFBEB', '#7A4E2D'],
    p1: {
      colorLabel: '黒檀',
      discClass: 'border-[#1B130F]',
      discStyle: {
        backgroundColor: '#352820',
        backgroundImage: [
          'repeating-linear-gradient(108deg, rgba(255,235,210,0.05) 0px, rgba(255,235,210,0.05) 1.5px, transparent 1.5px, transparent 6px)',
          'linear-gradient(145deg, #4A392E 0%, #31241D 52%, #1E1510 100%)',
        ].join(', '),
      },
      innerRingClass: 'border-[#A78B73]/30 bg-black/20',
      emblemClass: 'text-[#F3E5D0]/85',
      activeRingClass: 'border-stone-800 ring-2 ring-stone-800/20 shadow-md',
      activeTextClass: 'font-semibold text-stone-900',
      progressBarClass: 'bg-stone-800',
      targetRingClass: 'ring-2 ring-inset ring-stone-800/75',
      winBoardFrameClass:
        'border-stone-200/80 shadow-[0_22px_48px_-10px_rgba(48,28,12,0.52),inset_0_2px_0_rgba(255,228,196,0.28)]',
      bannerLightClass: 'bg-gradient-to-r from-stone-100 via-white to-white border-stone-300',
      bannerDarkClass: 'bg-slate-900 border-slate-700',
      badgeClass: 'bg-stone-800 text-amber-100',
      glowStroke: 'rgba(245,230,211,0.65)',
    },
    p2: {
      colorLabel: 'メープル',
      discClass: 'border-[#96601F]',
      discStyle: {
        backgroundColor: '#D99B43',
        backgroundImage: [
          'repeating-linear-gradient(112deg, rgba(120,66,14,0.08) 0px, rgba(120,66,14,0.08) 1.5px, transparent 1.5px, transparent 6px)',
          'linear-gradient(145deg, #F0C274 0%, #DB9D42 54%, #BA7A23 100%)',
        ].join(', '),
      },
      innerRingClass: 'border-amber-100/65 bg-amber-900/10',
      emblemClass: 'text-[#4A2B0D]/75',
      activeRingClass: 'border-amber-600 ring-2 ring-amber-500/25 shadow-md',
      activeTextClass: 'font-semibold text-amber-800',
      progressBarClass: 'bg-amber-600',
      targetRingClass: 'ring-2 ring-inset ring-amber-600/85',
      winBoardFrameClass:
        'border-amber-300/80 shadow-[0_22px_48px_-10px_rgba(217,155,67,0.45),inset_0_2px_0_rgba(255,228,196,0.28)]',
      bannerLightClass: 'bg-gradient-to-r from-amber-50 via-white to-white border-amber-200',
      bannerDarkClass: 'bg-slate-900 border-amber-700',
      badgeClass: 'bg-amber-500 text-amber-950',
      glowStroke: 'rgba(253,230,138,0.7)',
    },
  },
  modern: {
    id: 'modern',
    name: 'モダン',
    subtitle: 'ダークモード',
    isDark: true,
    pageBg: 'bg-[#0B1120] text-slate-100',
    headerClass: 'border-slate-800 bg-slate-900/85',
    cardClass: 'bg-slate-900 border-slate-800 text-slate-100',
    subtlePanelClass: 'bg-slate-800/70 border-slate-700/80',
    inputClass:
      'bg-slate-800/80 border-slate-700 text-slate-100 placeholder:text-slate-400 focus:bg-slate-800 focus:ring-sky-400',
    segmentTrackClass: 'bg-slate-800',
    segmentActiveClass: 'bg-slate-700 text-white shadow-sm',
    segmentInactiveClass: 'text-slate-400 hover:text-slate-100',
    primaryButtonClass: 'bg-slate-100 hover:bg-white text-slate-950',
    secondaryButtonClass: 'bg-slate-800 hover:bg-slate-700 text-slate-100',
    boardFrameStyle: {
      backgroundImage: 'linear-gradient(160deg, #273449 0%, #1A2436 55%, #111827 100%)',
    },
    boardFrameClass:
      'border-slate-700/90 shadow-[0_22px_44px_-12px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)]',
    boardLegClass: 'bg-slate-800',
    holeClass: 'bg-[#090E1A] shadow-[inset_0_3px_8px_rgba(0,0,0,0.75)]',
    colNumberClass: 'text-slate-400/75',
    colNumberActiveClass: 'text-white font-bold',
    swatchColors: {
      board: '#1E293B',
      hole: '#090E1A',
      p1: '#0EA5E9',
      p2: '#F43F5E',
    },
    confettiP1: ['#38BDF8', '#0EA5E9', '#7DD3FC', '#BAE6FD', '#F8FAFC'],
    confettiP2: ['#FB7185', '#F43F5E', '#FDA4AF', '#FECDD3', '#F8FAFC'],
    p1: {
      colorLabel: 'シアン',
      discClass:
        'bg-gradient-to-br from-sky-300 via-sky-500 to-cyan-600 border-sky-200/40',
      innerRingClass: 'border-sky-100/50 bg-cyan-950/20',
      emblemClass: 'text-sky-50/95',
      activeRingClass: 'border-sky-400 ring-2 ring-sky-400/25 shadow-md',
      activeTextClass: 'font-semibold text-sky-300',
      progressBarClass: 'bg-sky-400',
      targetRingClass: 'ring-2 ring-inset ring-sky-400/85',
      winBoardFrameClass:
        'border-sky-400/75 shadow-[0_22px_48px_-10px_rgba(56,189,248,0.42),inset_0_1px_0_rgba(255,255,255,0.2)]',
      bannerLightClass: 'bg-sky-50 border-sky-200',
      bannerDarkClass:
        'bg-gradient-to-r from-sky-950/80 via-slate-900 to-slate-900 border-sky-700/70',
      badgeClass: 'bg-sky-500 text-slate-950',
      glowStroke: 'rgba(125,211,252,0.7)',
    },
    p2: {
      colorLabel: 'マゼンタ',
      discClass:
        'bg-gradient-to-br from-rose-300 via-rose-500 to-pink-600 border-rose-200/40',
      innerRingClass: 'border-rose-100/50 bg-rose-950/20',
      emblemClass: 'text-rose-50/95',
      activeRingClass: 'border-rose-400 ring-2 ring-rose-400/25 shadow-md',
      activeTextClass: 'font-semibold text-rose-300',
      progressBarClass: 'bg-rose-400',
      targetRingClass: 'ring-2 ring-inset ring-rose-400/85',
      winBoardFrameClass:
        'border-rose-400/75 shadow-[0_22px_48px_-10px_rgba(244,63,94,0.42),inset_0_1px_0_rgba(255,255,255,0.2)]',
      bannerLightClass: 'bg-rose-50 border-rose-200',
      bannerDarkClass:
        'bg-gradient-to-r from-rose-950/80 via-slate-900 to-slate-900 border-rose-700/70',
      badgeClass: 'bg-rose-500 text-white',
      glowStroke: 'rgba(253,164,175,0.7)',
    },
  },
  pop: {
    id: 'pop',
    name: 'ポップ',
    subtitle: 'パステル調',
    isDark: false,
    pageBg: 'bg-[#F4F6FC] text-slate-800',
    headerClass: 'border-indigo-100 bg-white/85',
    cardClass: 'bg-white border-indigo-100 text-slate-800',
    subtlePanelClass: 'bg-indigo-50/60 border-indigo-100',
    inputClass:
      'bg-slate-50 border-indigo-100 text-slate-800 focus:bg-white focus:ring-indigo-500',
    segmentTrackClass: 'bg-indigo-50',
    segmentActiveClass: 'bg-white text-indigo-950 shadow-sm',
    segmentInactiveClass: 'text-slate-600 hover:text-indigo-950',
    primaryButtonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    secondaryButtonClass: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-950',
    boardFrameStyle: {
      backgroundImage: 'linear-gradient(155deg, #8BA9F9 0%, #7393EE 55%, #6283E5 100%)',
    },
    boardFrameClass:
      'border-[#5574D4] shadow-[0_18px_38px_-12px_rgba(98,131,229,0.36),inset_0_2px_0_rgba(255,255,255,0.38)]',
    boardLegClass: 'bg-[#5A7AE0]',
    holeClass: 'bg-[#F4F6FC] shadow-[inset_0_3px_6px_rgba(79,105,190,0.28)]',
    colNumberClass: 'text-indigo-100/85',
    colNumberActiveClass: 'text-white font-bold',
    swatchColors: {
      board: '#7898F0',
      hole: '#F4F6FC',
      p1: '#FB7185',
      p2: '#FCD34D',
    },
    confettiP1: ['#FDA4AF', '#FB7185', '#FECDD3', '#A5B4FC', '#FFFFFF'],
    confettiP2: ['#FDE68A', '#FCD34D', '#FEF08A', '#A5B4FC', '#FFFFFF'],
    p1: {
      colorLabel: '赤',
      discClass:
        'bg-gradient-to-br from-rose-300 via-rose-400 to-red-400 border-rose-500/45',
      innerRingClass: 'border-rose-100/75 bg-rose-500/15',
      emblemClass: 'text-rose-950/65',
      activeRingClass: 'border-rose-400 ring-2 ring-rose-400/25 shadow-md',
      activeTextClass: 'font-semibold text-rose-600',
      progressBarClass: 'bg-rose-400',
      targetRingClass: 'ring-2 ring-inset ring-rose-400/85',
      winBoardFrameClass:
        'border-rose-300/85 shadow-[0_22px_48px_-10px_rgba(251,113,133,0.42),inset_0_2px_0_rgba(255,255,255,0.38)]',
      bannerLightClass: 'bg-gradient-to-r from-rose-50 via-white to-white border-rose-200',
      bannerDarkClass: 'bg-slate-900 border-rose-700',
      badgeClass: 'bg-rose-500 text-white',
      glowStroke: 'rgba(255,228,230,0.75)',
    },
    p2: {
      colorLabel: '黄',
      discClass:
        'bg-gradient-to-br from-yellow-200 via-amber-200 to-amber-300 border-amber-400/45',
      innerRingClass: 'border-yellow-100/80 bg-amber-400/15',
      emblemClass: 'text-amber-950/65',
      activeRingClass: 'border-amber-400 ring-2 ring-amber-400/25 shadow-md',
      activeTextClass: 'font-semibold text-amber-700',
      progressBarClass: 'bg-amber-400',
      targetRingClass: 'ring-2 ring-inset ring-amber-400/85',
      winBoardFrameClass:
        'border-amber-300/85 shadow-[0_22px_48px_-10px_rgba(251,191,36,0.42),inset_0_2px_0_rgba(255,255,255,0.38)]',
      bannerLightClass: 'bg-gradient-to-r from-amber-50 via-white to-white border-amber-200',
      bannerDarkClass: 'bg-slate-900 border-amber-700',
      badgeClass: 'bg-amber-400 text-amber-950',
      glowStroke: 'rgba(254,243,199,0.75)',
    },
  },
};

export const BOARD_THEME_LIST: BoardTheme[] = [
  BOARD_THEMES.classic,
  BOARD_THEMES.modern,
  BOARD_THEMES.pop,
];
