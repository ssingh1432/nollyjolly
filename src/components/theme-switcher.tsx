'use client';
import { useState } from 'react';
import type { Lang } from '@/lib/i18n';
import { THEME_LABEL, THEMES, type Theme } from '@/lib/theme';

/** Changes the colours at once, and keeps the choice in a cookie so the server draws it next time. */
export function ThemeSwitcher({ current, lang }: { current: Theme; lang: Lang }) {
  const [theme, setTheme] = useState(current);
  return (
    <select aria-label={THEME_LABEL[lang]} value={theme} className="field w-auto text-sm"
      onChange={(e) => {
        const next = e.target.value as Theme;
        setTheme(next);
        document.documentElement.dataset.theme = next;
        document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
      }}>
      {Object.entries(THEMES).map(([key, names]) => <option key={key} value={key}>{names[lang]}</option>)}
    </select>
  );
}
