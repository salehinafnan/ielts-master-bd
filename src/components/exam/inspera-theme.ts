import { ExamContrast, ExamTextSize } from '@/store/useExamStore';

export interface InsperaThemeTokens {
  shell: string;
  header: string;
  subbar: string;
  pane: string;
  paneSecondary: string;
  stickyHeader: string;
  border: string;
  card: string;
  cardMuted: string;
  mutedText: string;
  accentText: string;
  accentButton: string;
  secondaryButton: string;
  activeTab: string;
  idleTab: string;
  input: string;
  optionIdle: string;
  optionActive: string;
  qBadge: string;
  qBadgeActive: string;
  paletteIdle: string;
  paletteAnswered: string;
  paletteCurrent: string;
  modal: string;
  popover: string;
  divider: string;
  dividerHandle: string;
  audioBar: string;
  highlightClass: string;
  noteHighlightClass: string;
  stickyCard: string;
  timerNormal: string;
  timerCritical: string;
  noticeBanner: string;
  noticeBannerButton: string;
}

export const INSPERA_CONTRAST_THEMES: Record<ExamContrast, InsperaThemeTokens> = {
  white: {
    shell: 'bg-[#eef1f5] text-[#111827]',
    header: 'bg-white border-b border-[#cfd5de] text-[#111827]',
    subbar: 'bg-[#f5f7fa] border-b border-[#cfd5de] text-[#111827]',
    pane: 'bg-white text-[#111827]',
    paneSecondary: 'bg-[#f7f8fa] text-[#111827]',
    stickyHeader: 'bg-[#f7f8fa]/95 border-b border-[#cfd5de]',
    border: 'border-[#cfd5de]',
    card: 'bg-white border border-[#cfd5de] text-[#111827]',
    cardMuted: 'bg-[#f5f7fa] border border-[#dce1e8] text-[#374151]',
    mutedText: 'text-[#4b5563]',
    accentText: 'text-[#0052cc]',
    accentButton: 'bg-[#0052cc] hover:bg-[#0043a8] text-white border border-[#0043a8]',
    secondaryButton: 'bg-white hover:bg-[#f1f4f8] text-[#111827] border border-[#bfc7d4]',
    activeTab: 'bg-[#111827] text-white border border-[#111827]',
    idleTab: 'bg-white text-[#374151] border border-[#cfd5de] hover:bg-[#f3f5f8]',
    input:
      'bg-white border-[#8d97a6] text-[#111827] placeholder:text-[#6b7280] focus:border-[#0052cc] focus:ring-2 focus:ring-[#0052cc]/20',
    optionIdle: 'bg-white border-[#cfd5de] text-[#111827] hover:bg-[#f3f6fa]',
    optionActive: 'bg-[#e8f0fe] border-[#0052cc] text-[#0c2d6b]',
    qBadge: 'bg-[#e5e7eb] text-[#111827] border border-[#cbd5e1]',
    qBadgeActive: 'bg-[#0052cc] text-white border border-[#0043a8]',
    paletteIdle: 'bg-white border border-[#b5becb] text-[#1f2937] hover:border-[#0052cc]',
    paletteAnswered: 'bg-[#0052cc] border border-[#0043a8] text-white font-semibold',
    paletteCurrent:
      'bg-[#111827] border-2 border-[#0052cc] ring-2 ring-[#0052cc]/25 text-white font-bold',
    modal: 'bg-white border border-[#cfd5de] text-[#111827]',
    popover: 'bg-white border border-[#bfc7d4] text-[#111827] shadow-xl',
    divider: 'bg-[#dce1e8] hover:bg-[#0052cc]/30',
    dividerHandle: 'bg-white border border-[#bfc7d4] text-[#4b5563]',
    audioBar: 'bg-[#f5f7fa] border-b border-[#cfd5de] text-[#111827]',
    highlightClass: 'bg-[#fef08a] text-[#111827] px-0.5 rounded-[2px] cursor-pointer',
    noteHighlightClass:
      'bg-[#fde68a] text-[#111827] border-b-2 border-[#d97706] px-0.5 rounded-[2px] cursor-pointer',
    stickyCard: 'bg-[#fffbeb] border border-[#f59e0b]/60 text-[#451a03]',
    timerNormal: 'bg-[#f5f7fa] border-[#cfd5de] text-[#111827]',
    timerCritical: 'bg-[#fef2f2] border-[#ef4444] text-[#b91c1c]',
    noticeBanner: 'bg-[#fffbeb] border-b border-[#fcd34d] text-[#78350f]',
    noticeBannerButton: 'text-[#92400e] hover:text-[#451a03]',
  },
  black: {
    shell: 'bg-black text-white',
    header: 'bg-[#121212] border-b border-[#404040] text-white',
    subbar: 'bg-[#0c0c0c] border-b border-[#333333] text-white',
    pane: 'bg-[#0a0a0a] text-white',
    paneSecondary: 'bg-[#121212] text-white',
    stickyHeader: 'bg-[#121212]/95 border-b border-[#404040]',
    border: 'border-[#404040]',
    card: 'bg-[#141414] border border-[#454545] text-white',
    cardMuted: 'bg-[#1b1b1b] border border-[#404040] text-[#e5e5e5]',
    mutedText: 'text-[#d4d4d4]',
    accentText: 'text-[#93c5fd]',
    accentButton: 'bg-white hover:bg-[#e5e5e5] text-black border border-white font-semibold',
    secondaryButton: 'bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white border border-[#525252]',
    activeTab: 'bg-white text-black border border-white',
    idleTab: 'bg-[#171717] text-[#e5e5e5] border border-[#454545] hover:bg-[#262626]',
    input:
      'bg-black border-[#737373] text-white placeholder:text-[#a3a3a3] focus:border-white focus:ring-2 focus:ring-white/25',
    optionIdle: 'bg-[#121212] border-[#454545] text-white hover:bg-[#1f1f1f]',
    optionActive: 'bg-[#1e3a8a] border-[#93c5fd] text-white',
    qBadge: 'bg-[#262626] text-white border border-[#525252]',
    qBadgeActive: 'bg-white text-black border border-white',
    paletteIdle: 'bg-[#141414] border border-[#525252] text-[#e5e5e5] hover:border-white',
    paletteAnswered: 'bg-[#2563eb] border border-[#60a5fa] text-white font-semibold',
    paletteCurrent: 'bg-white border-2 border-[#60a5fa] ring-2 ring-[#60a5fa]/40 text-black font-bold',
    modal: 'bg-[#141414] border border-[#525252] text-white',
    popover: 'bg-[#171717] border border-[#525252] text-white shadow-2xl',
    divider: 'bg-[#2e2e2e] hover:bg-white/25',
    dividerHandle: 'bg-[#1f1f1f] border border-[#525252] text-white',
    audioBar: 'bg-[#121212] border-b border-[#404040] text-white',
    highlightClass: 'bg-[#fde047] text-black px-0.5 rounded-[2px] cursor-pointer',
    noteHighlightClass:
      'bg-[#fcd34d] text-black border-b-2 border-white px-0.5 rounded-[2px] cursor-pointer',
    stickyCard: 'bg-[#262006] border border-[#ca8a04] text-[#fef08a]',
    timerNormal: 'bg-[#1a1a1a] border-[#525252] text-white',
    timerCritical: 'bg-[#450a0a] border-[#f87171] text-[#fecaca]',
    noticeBanner: 'bg-[#262006] border-b border-[#a16207] text-[#fef08a]',
    noticeBannerButton: 'text-[#fde047] hover:text-white',
  },
  yellow: {
    shell: 'bg-black text-[#fde047]',
    header: 'bg-[#121212] border-b border-[#a16207] text-[#fde047]',
    subbar: 'bg-[#0c0c0c] border-b border-[#854d0e] text-[#fde047]',
    pane: 'bg-[#0a0a0a] text-[#fde047]',
    paneSecondary: 'bg-[#121212] text-[#fde047]',
    stickyHeader: 'bg-[#121212]/95 border-b border-[#a16207]',
    border: 'border-[#a16207]',
    card: 'bg-[#141414] border border-[#ca8a04] text-[#fde047]',
    cardMuted: 'bg-[#1c1910] border border-[#854d0e] text-[#fef08a]',
    mutedText: 'text-[#facc15]',
    accentText: 'text-[#fef08a]',
    accentButton: 'bg-[#fde047] hover:bg-[#facc15] text-black border border-[#fde047] font-semibold',
    secondaryButton: 'bg-[#1a180d] hover:bg-[#2b2610] text-[#fde047] border border-[#ca8a04]',
    activeTab: 'bg-[#fde047] text-black border border-[#fde047]',
    idleTab: 'bg-[#17150b] text-[#fde047] border border-[#854d0e] hover:bg-[#262210]',
    input:
      'bg-black border-[#ca8a04] text-[#fde047] placeholder:text-[#a16207] focus:border-[#fde047] focus:ring-2 focus:ring-[#fde047]/30',
    optionIdle: 'bg-[#141414] border-[#854d0e] text-[#fde047] hover:bg-[#231f0f]',
    optionActive: 'bg-[#422006] border-[#fde047] text-[#fef9c3]',
    qBadge: 'bg-[#2b2408] text-[#fde047] border border-[#a16207]',
    qBadgeActive: 'bg-[#fde047] text-black border border-[#fde047]',
    paletteIdle: 'bg-[#141414] border border-[#854d0e] text-[#fde047] hover:border-[#fde047]',
    paletteAnswered: 'bg-[#ca8a04] border border-[#fde047] text-black font-semibold',
    paletteCurrent:
      'bg-[#fde047] border-2 border-white ring-2 ring-[#fde047]/40 text-black font-bold',
    modal: 'bg-[#141414] border border-[#ca8a04] text-[#fde047]',
    popover: 'bg-[#1a180d] border border-[#ca8a04] text-[#fde047] shadow-2xl',
    divider: 'bg-[#422006] hover:bg-[#fde047]/30',
    dividerHandle: 'bg-[#1a180d] border border-[#ca8a04] text-[#fde047]',
    audioBar: 'bg-[#121212] border-b border-[#a16207] text-[#fde047]',
    highlightClass: 'bg-white text-black px-0.5 rounded-[2px] cursor-pointer',
    noteHighlightClass:
      'bg-[#fef08a] text-black border-b-2 border-white px-0.5 rounded-[2px] cursor-pointer',
    stickyCard: 'bg-[#2b2408] border border-[#fde047] text-[#fef9c3]',
    timerNormal: 'bg-[#1a180d] border-[#a16207] text-[#fde047]',
    timerCritical: 'bg-[#450a0a] border-[#fde047] text-[#fef08a]',
    noticeBanner: 'bg-[#2b2408] border-b border-[#ca8a04] text-[#fef08a]',
    noticeBannerButton: 'text-[#fde047] hover:text-white',
  },
};

export interface InsperaTextSizeTokens {
  passage: string;
  heading: string;
  question: string;
  input: string;
}

export const INSPERA_TEXT_SIZES: Record<ExamTextSize, InsperaTextSizeTokens> = {
  standard: {
    passage: 'text-sm sm:text-[15px] leading-relaxed',
    heading: 'text-base sm:text-lg',
    question: 'text-sm sm:text-[15px] leading-relaxed',
    input: 'text-sm',
  },
  large: {
    passage: 'text-base sm:text-[17px] leading-relaxed',
    heading: 'text-lg sm:text-xl',
    question: 'text-base leading-relaxed',
    input: 'text-base',
  },
  xlarge: {
    passage: 'text-lg sm:text-[19px] leading-relaxed',
    heading: 'text-xl sm:text-2xl',
    question: 'text-base sm:text-lg leading-relaxed',
    input: 'text-base sm:text-lg',
  },
};

export const CONTRAST_LABELS: { value: ExamContrast; label: string; sampleClass: string }[] = [
  { value: 'white', label: 'Black on white', sampleClass: 'bg-white text-[#111827] border-[#cfd5de]' },
  { value: 'black', label: 'White on black', sampleClass: 'bg-black text-white border-[#525252]' },
  { value: 'yellow', label: 'Yellow on black', sampleClass: 'bg-black text-[#fde047] border-[#ca8a04]' },
];

export const TEXT_SIZE_LABELS: { value: ExamTextSize; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'large', label: 'Large' },
  { value: 'xlarge', label: 'Extra large' },
];
