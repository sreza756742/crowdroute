import { useCallback, useEffect, useRef, useState } from 'react';

export type Route = { name: 'home' } | { name: 'about' } | { name: 'event'; id: string };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '');
  if (path === 'about') return { name: 'about' };
  const match = path.match(/^event\/(.+)$/);
  if (match) return { name: 'event', id: decodeURIComponent(match[1]) };
  return { name: 'home' };
}

/** Hash routing so the browser/OS back gesture works and event links can be shared. */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(location.hash));
  const depth = useRef(0);
  useEffect(() => {
    const onChange = () => setRoute(parseHash(location.hash));
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
  }, []);
  const navigate = useCallback((next: Route) => {
    depth.current += 1;
    location.hash = next.name === 'home' ? '/' : next.name === 'about' ? '/about' : `/event/${encodeURIComponent(next.id)}`;
  }, []);
  const back = useCallback(() => {
    // Only step back through history we created; a deep link should land on home, not leave the site.
    if (depth.current > 0) { depth.current -= 1; history.back(); }
    else {
      history.replaceState(null, '', `${location.pathname}${location.search}#/`);
      setRoute({ name: 'home' });
    }
  }, []);
  return { route, navigate, back };
}
