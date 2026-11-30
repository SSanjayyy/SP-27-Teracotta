// SYNCD — Midnight + Electric Blue (same palette as the web prototype)
export const colors = {
  void: '#12202A',
  surface: '#254154',
  surfaceRaised: '#294654',
  surfaceHover: '#376371',
  border: 'rgba(255, 255, 255, 0.07)',
  borderStrong: 'rgba(255, 255, 255, 0.14)',
  electric: '#349CD2',
  electricBright: '#0284C7',
  electricGlow: '#67B5DD',
  electricDim: 'rgba(52, 156, 210, 0.16)',
  text: '#FFFFFF',
  textMuted: '#C2CFED',
  textFaint: '#8891B0',
  success: '#44B56E',
  warn: '#E09237',
  danger: '#E35151',

  // Mood accents for check-in chips and the My Week calendar.
  // PLACEHOLDERS until Donalthea's palette lands (same keys, just swap the hex).
  moodJoyful: '#F2B441',
  moodCalm: '#5DBB9A',
  moodSleepy: '#8E9BD6',
  moodFiredUp: '#E3704F',
  moodThoughtful: '#B48AE0',
} as const;

// Mood color for check-in chips and the My Week list.
export const moodColors = {
  joyful: colors.moodJoyful,
  calm: colors.moodCalm,
  sleepy: colors.moodSleepy,
  fired_up: colors.moodFiredUp,
  thoughtful: colors.moodThoughtful,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
