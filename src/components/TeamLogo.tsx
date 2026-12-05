import { useEffect, useState } from 'react';
import type { Team } from '../types/f1';
import { TeamEmblem } from './TeamEmblem';

interface TeamLogoProps {
  team: Team;
  size?: 'sm' | 'md' | 'lg';
  isActive?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<TeamLogoProps['size']>, { box: string; img: string; svg: string }> = {
  sm: {
    box: 'h-8 w-8 rounded-md p-1',
    img: 'h-full w-full',
    svg: 'h-5 w-5',
  },
  md: {
    box: 'h-9 w-9 rounded-lg p-1.5',
    img: 'h-full w-full',
    svg: 'h-5 w-5',
  },
  lg: {
    box: 'h-14 w-14 rounded-xl p-2',
    img: 'h-full w-full',
    svg: 'h-9 w-9',
  },
};

export function TeamLogo({ team, size = 'sm', isActive = false }: TeamLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setImgLoaded(false);
  }, [team.id, team.logoUrl]);

  const dims = SIZE_CLASSES[size];
  const treatment = team.logoTreatment ?? 'native';
  const showImage = Boolean(team.logoUrl && !imgFailed);

  const surfaceClass =
    showImage && imgLoaded && treatment === 'light-plate'
      ? 'bg-[#F4F6F9]'
      : 'bg-[#0C1017]';

  const imgFilterClass =
    treatment === 'invert-dark' ? 'brightness-0 invert opacity-95' : '';

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border team-transition ${dims.box} ${surfaceClass}`}
      style={{
        borderColor: isActive
          ? 'var(--team-primary)'
          : 'rgba(255, 255, 255, 0.12)',
        boxShadow: isActive ? '0 0 0 1px var(--team-glow), 0 0 16px var(--team-glow)' : undefined,
      }}
    >
      {/* Geometric emblem fallback remains visible until external logo loads or if it fails */}
      <span
        aria-hidden={showImage && imgLoaded}
        className={`flex h-full w-full items-center justify-center transition-opacity duration-150 ${
          showImage && imgLoaded ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ color: team.theme.primaryHex }}
        aria-label={showImage && imgLoaded ? undefined : `${team.shortName} emblem`}
      >
        <TeamEmblem teamId={team.id} className={dims.svg} />
      </span>

      {showImage && (
        <img
          src={team.logoUrl}
          alt={`${team.shortName} logo`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgFailed(true);
            setImgLoaded(false);
          }}
          className={`absolute inset-0 m-auto p-1 ${dims.img} object-contain select-none transition-opacity duration-150 ${imgFilterClass} ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
}
