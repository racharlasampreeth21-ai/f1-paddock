import { useEffect, useState } from 'react';
import type { Driver } from '../types/f1';

interface DriverAvatarProps {
  driver: Driver;
  teamName: string;
}

const wikiThumbnailCache = new Map<string, string | null>();

function getDriverInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function DriverAvatar({ driver, teamName }: DriverAvatarProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(driver.portraitUrl ?? null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [triedWikiFallback, setTriedWikiFallback] = useState(false);

  useEffect(() => {
    setResolvedUrl(driver.portraitUrl ?? null);
    setImageLoaded(false);
    setTriedWikiFallback(false);
  }, [driver.id, driver.portraitUrl]);

  useEffect(() => {
    if (resolvedUrl || triedWikiFallback || !driver.wikiTitle) {
      return;
    }

    const title = driver.wikiTitle;
    if (wikiThumbnailCache.has(title)) {
      const cached = wikiThumbnailCache.get(title) ?? null;
      setTriedWikiFallback(true);
      if (cached) {
        setResolvedUrl(cached);
      }
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { thumbnail?: { source?: string } } | null) => {
        if (cancelled) return;
        const source = data?.thumbnail?.source ?? null;
        wikiThumbnailCache.set(title, source);
        setTriedWikiFallback(true);
        if (source) {
          setResolvedUrl(source);
        }
      })
      .catch(() => {
        if (cancelled) return;
        wikiThumbnailCache.set(title, null);
        setTriedWikiFallback(true);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [resolvedUrl, triedWikiFallback, driver.wikiTitle]);

  const handleImageError = () => {
    setImageLoaded(false);
    setResolvedUrl(null);
  };

  const initials = getDriverInitials(driver.name);

  return (
    <div
      className="relative h-24 w-20 sm:h-28 sm:w-24 shrink-0 overflow-hidden rounded-xl border bg-[#0B0F16] team-transition"
      style={{
        borderColor: 'color-mix(in srgb, var(--team-primary) 42%, rgba(255, 255, 255, 0.12))',
      }}
    >
      {/* Clean engineered fallback avatar (visible until portrait loads or if image fails) */}
      <div
        aria-hidden={imageLoaded}
        className={`absolute inset-0 flex flex-col items-center justify-between p-2.5 text-center transition-opacity duration-200 ${
          imageLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          background:
            'linear-gradient(180deg, var(--team-badge-bg) 0%, rgba(11, 15, 22, 0.96) 100%)',
        }}
      >
        <span className="font-mono-tabular text-[10px] font-medium tracking-wider text-slate-400">
          {driver.code}
        </span>

        <span
          className="font-display font-mono-tabular text-3xl font-bold leading-none"
          style={{ color: 'var(--team-primary)' }}
        >
          #{driver.number}
        </span>

        <span className="font-mono-tabular text-xs font-semibold tracking-wider text-slate-200">
          {initials}
        </span>
      </div>

      {/* Real driver portrait with uniform aspect framing and top-aligned crop */}
      {resolvedUrl && (
        <>
          <img
            src={resolvedUrl}
            alt={`${driver.name} (#${driver.number}) — ${teamName}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={handleImageError}
            className={`h-full w-full object-cover object-top transition-opacity duration-200 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {imageLoaded && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
            />
          )}
        </>
      )}
    </div>
  );
}
