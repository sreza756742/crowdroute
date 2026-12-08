import { useEffect, useState } from 'react';

export type ThemePreference = 'dark' | 'light' | 'system';
const NEXT: Record<ThemePreference, ThemePreference> = { dark: 'light', light: 'system', system: 'dark' };

function readSaved(): ThemePreference {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'system' ? saved : 'dark';
  } catch { return 'dark'; }
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemePreference>(readSaved);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'light' : 'dark') : theme;
      document.documentElement.dataset.theme = resolved;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'light' ? '#f6f7f9' : '#0b0d10');
    };
    apply();
    try { localStorage.setItem('theme', theme); } catch { /* storage unavailable (private mode) */ }
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
  return { theme, cycleTheme: () => setTheme((value) => NEXT[value]) };
}
