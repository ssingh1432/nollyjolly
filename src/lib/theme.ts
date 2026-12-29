/** The first theme is the default. Names are in English, Nepali and Hindi. */
export const THEMES = {
  warm: { en: 'Warm', ne: 'न्यानो', hi: 'गर्म' },
  premium: { en: 'Premium', ne: 'प्रिमियम', hi: 'प्रीमियम' },
  bold: { en: 'Bold', ne: 'चम्किलो', hi: 'चटकीला' },
} as const;
export type Theme = keyof typeof THEMES;
export const pickTheme = (value?: string): Theme => (value && Object.hasOwn(THEMES, value) ? (value as Theme) : 'warm');
export const THEME_LABEL = { en: 'Theme', ne: 'थिम', hi: 'थीम' } as const;
