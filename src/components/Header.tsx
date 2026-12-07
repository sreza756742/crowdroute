import { Info, Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../hooks/useTheme';
import { isStale, relativeUpdated } from '../lib/time';

export function Header({ theme, onCycleTheme, onAbout, updatedAt }: { theme: ThemePreference; onCycleTheme: () => void; onAbout: () => void; updatedAt: string }) {
  return <header className="topbar">
    <div className="topbar-inner">
      <a className="brand" href="#/" aria-label="Auckland Driver Events home">
        <img src="driver-mark.svg" alt="" width="32" height="32" />
        <span><strong>Driver Events</strong><small>Auckland</small></span>
      </a>
      <div className="header-actions">
        <UpdateStatus updatedAt={updatedAt} />
        <button className="icon-button" aria-label={`Theme: ${theme}. Change theme`} title={`Theme: ${theme}`} onClick={onCycleTheme}>
          {theme === 'dark' ? <Moon /> : theme === 'light' ? <Sun /> : <Monitor />}
        </button>
        <button className="icon-button" aria-label="About" title="About the data" onClick={onAbout}><Info /></button>
      </div>
    </div>
  </header>;
}

export function UpdateStatus({ updatedAt }: { updatedAt: string }) {
  const stale = isStale(updatedAt);
  return <span className={`update-status ${stale ? 'stale' : ''}`} role="status" title={new Date(updatedAt).toLocaleString('en-NZ')}>
    <span className="status-dot" aria-hidden="true" />
    {stale ? 'Data may be out of date' : `Updated ${relativeUpdated(updatedAt)}`}
  </span>;
}
