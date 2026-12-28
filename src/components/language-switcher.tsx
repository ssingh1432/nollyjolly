'use client';
import { useRouter } from 'next/navigation';

export function LanguageSwitcher({ current }: { current: string }) {
  const router = useRouter();
  return (
    <select aria-label="Language / भाषा" value={current} className="field w-auto text-sm"
      onChange={(e) => {
        document.cookie = `lang=${e.target.value}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
        router.refresh();
      }}>
      <option value="en">English</option>
      <option value="ne">नेपाली</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
}
