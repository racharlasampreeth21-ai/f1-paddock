import { useMemo, type CSSProperties } from 'react';
import { ArrowLeftRight, Trophy, X } from 'lucide-react';
import { DriverAvatar } from './DriverAvatar';
import { FloatingTelemetryCard } from './FloatingTelemetryCard';
import { ScrambleText } from './ScrambleText';
import { TeamLogo } from './TeamLogo';
import { computeDriverBattleMetrics } from '../data/tacticalTelemetry';
import type { Driver, Team } from '../types/f1';

interface BattleModeArenaProps {
  teams: Team[];
  driverAId: string;
  driverBId: string;
  onSelectDriverA: (driverId: string) => void;
  onSelectDriverB: (driverId: string) => void;
  onSwapDrivers: () => void;
  onClose: () => void;
}

interface DriverOption {
  driver: Driver;
  team: Team;
}

interface ComparisonRow {
  id: string;
  label: string;
  unit: string;
  valA: number;
  valB: number;
  maxScale: number;
  formatValue: (n: number) => string;
  formatDelta: (diff: number) => string;
}

export function BattleModeArena({
  teams,
  driverAId,
  driverBId,
  onSelectDriverA,
  onSelectDriverB,
  onSwapDrivers,
  onClose,
}: BattleModeArenaProps) {
  const allOptions = useMemo<DriverOption[]>(
    () =>
      teams.flatMap((team) =>
        team.drivers.map((driver) => ({
          driver,
          team,
        })),
      ),
    [teams],
  );

  const optionA =
    allOptions.find((o) => o.driver.id === driverAId) ?? allOptions[0];
  const optionB =
    allOptions.find((o) => o.driver.id === driverBId) ??
    allOptions.find((o) => o.driver.id !== optionA.driver.id) ??
    allOptions[1] ??
    allOptions[0];

  const metricsA = useMemo(
    () => computeDriverBattleMetrics(optionA.driver, optionA.team),
    [optionA],
  );
  const metricsB = useMemo(
    () => computeDriverBattleMetrics(optionB.driver, optionB.team),
    [optionB],
  );

  const maxPointsOnGrid = useMemo(
    () => Math.max(100, ...allOptions.map((o) => o.driver.points)),
    [allOptions],
  );
  const maxWinsOnGrid = useMemo(
    () => Math.max(5, ...allOptions.map((o) => o.driver.wins)),
    [allOptions],
  );

  const comparisonRows: ComparisonRow[] = [
    {
      id: 'qualifying',
      label: 'Qualifying Pace',
      unit: 'Percentile',
      valA: metricsA.qualifyingPace,
      valB: metricsB.qualifyingPace,
      maxScale: 100,
      formatValue: (n) => `${n} / 100`,
      formatDelta: (d) => `+${d} idx`,
    },
    {
      id: 'points',
      label: 'Current Season Points',
      unit: '2026 Championship',
      valA: metricsA.currentSeasonPoints,
      valB: metricsB.currentSeasonPoints,
      maxScale: maxPointsOnGrid,
      formatValue: (n) => `${n} pts`,
      formatDelta: (d) => `+${d} pts`,
    },
    {
      id: 'wins',
      label: 'Race Wins',
      unit: '2026 Grands Prix',
      valA: metricsA.raceWins,
      valB: metricsB.raceWins,
      maxScale: maxWinsOnGrid,
      formatValue: (n) => `${n}`,
      formatDelta: (d) => `+${d} ${d === 1 ? 'win' : 'wins'}`,
    },
    {
      id: 'projection',
      label: 'Next-Season Projection',
      unit: '2027 Index',
      valA: metricsA.nextSeasonProjection,
      valB: metricsB.nextSeasonProjection,
      maxScale: 100,
      formatValue: (n) => `${n} / 100`,
      formatDelta: (d) => `+${d} idx`,
    },
  ];

  const arenaVars = {
    '--team-a-primary': optionA.team.theme.primaryHex,
    '--team-a-glow': optionA.team.theme.glowRgba,
    '--team-b-primary': optionB.team.theme.primaryHex,
    '--team-b-glow': optionB.team.theme.glowRgba,
  } as CSSProperties;

  const driverACssScope = {
    '--team-primary': optionA.team.theme.primaryHex,
    '--team-secondary': optionA.team.theme.secondaryHex,
    '--team-accent': optionA.team.theme.accentHex,
    '--team-glow': optionA.team.theme.glowRgba,
    '--team-badge-bg': optionA.team.theme.badgeBg,
  } as CSSProperties;

  const driverBCssScope = {
    '--team-primary': optionB.team.theme.primaryHex,
    '--team-secondary': optionB.team.theme.secondaryHex,
    '--team-accent': optionB.team.theme.accentHex,
    '--team-glow': optionB.team.theme.glowRgba,
    '--team-badge-bg': optionB.team.theme.badgeBg,
  } as CSSProperties;

  const scrambleKey = `${optionA.driver.id}-${optionB.driver.id}`;

  const winsCountA = comparisonRows.filter((r) => r.valA > r.valB).length;
  const winsCountB = comparisonRows.filter((r) => r.valB > r.valA).length;

  return (
    <section
      id="battle-mode"
      aria-label="Driver Head-to-Head Battle Mode"
      style={arenaVars}
      className="scroll-mt-28 space-y-5"
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-white/12 shadow-2xl"
        style={{
          background:
            'linear-gradient(112deg, color-mix(in srgb, var(--team-a-primary) 17%, rgba(10, 14, 22, 0.96)) 0%, rgba(10, 14, 22, 0.96) 49.4%, rgba(255, 255, 255, 0.16) 50%, rgba(10, 14, 22, 0.96) 50.6%, color-mix(in srgb, var(--team-b-primary) 17%, rgba(10, 14, 22, 0.96)) 100%)',
        }}
      >
        {/* Top Dual-Livery Specular Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              'linear-gradient(90deg, var(--team-a-primary) 0%, rgba(255,255,255,0.45) 50%, var(--team-b-primary) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-8 space-y-7">
          {/* Arena Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 text-xs text-slate-400">
                <span className="font-mono-tabular font-semibold tracking-wider text-white">
                  HEAD-TO-HEAD TELEMETRY ARENA
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {optionA.driver.code} ({winsCountA}) vs {optionB.driver.code} ({winsCountB})
                </span>
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Driver Battle Mode
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onSwapDrivers}
                className="flex items-center gap-2 rounded-md border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-white/30 hover:text-white cursor-pointer whitespace-nowrap shrink-0 team-transition"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Swap Sides</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Battle Mode"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/[0.04] text-slate-300 hover:border-white/30 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Dual Driver Selection & Identity Split */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Driver A Corner */}
            <div style={driverACssScope} className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="battle-driver-a"
                  className="font-mono-tabular text-xs font-semibold tracking-wider"
                  style={{ color: 'var(--team-a-primary)' }}
                >
                  CONTENDER A · LEFT LANE
                </label>
                <span className="font-mono-tabular text-xs text-slate-400">
                  {optionA.team.shortName}
                </span>
              </div>

              <select
                id="battle-driver-a"
                value={optionA.driver.id}
                onChange={(e) => onSelectDriverA(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C1018]/95 px-3.5 py-2.5 text-sm font-medium text-white focus:border-[var(--team-a-primary)] focus:outline-none"
              >
                {teams.map((team) => (
                  <optgroup key={team.id} label={team.name}>
                    {team.drivers.map((drv) => (
                      <option key={drv.id} value={drv.id}>
                        #{drv.number} {drv.name} ({team.shortName})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <FloatingTelemetryCard
                tiltMaxDeg={2}
                contentClassName="p-4 sm:p-5"
              >
                <div className="flex items-center gap-4">
                  <DriverAvatar driver={optionA.driver} teamName={optionA.team.name} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <TeamLogo team={optionA.team} size="sm" isActive />
                      <span className="truncate text-xs text-slate-400">
                        {optionA.team.name}
                      </span>
                    </div>
                    <h3 className="font-display truncate text-2xl font-bold text-white sm:text-3xl">
                      {optionA.driver.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular text-xs text-slate-300">
                      <span
                        className="font-bold"
                        style={{ color: 'var(--team-a-primary)' }}
                      >
                        #{optionA.driver.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{optionA.driver.telemetryAverages.topSpeedKmh.toFixed(1)} km/h</span>
                      <span aria-hidden="true">·</span>
                      <span>{optionA.driver.telemetryAverages.corneringG.toFixed(2)} G</span>
                    </div>
                  </div>
                </div>
              </FloatingTelemetryCard>
            </div>

            {/* Driver B Corner */}
            <div style={driverBCssScope} className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="battle-driver-b"
                  className="font-mono-tabular text-xs font-semibold tracking-wider"
                  style={{ color: 'var(--team-b-primary)' }}
                >
                  CONTENDER B · RIGHT LANE
                </label>
                <span className="font-mono-tabular text-xs text-slate-400">
                  {optionB.team.shortName}
                </span>
              </div>

              <select
                id="battle-driver-b"
                value={optionB.driver.id}
                onChange={(e) => onSelectDriverB(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0C1018]/95 px-3.5 py-2.5 text-sm font-medium text-white focus:border-[var(--team-b-primary)] focus:outline-none"
              >
                {teams.map((team) => (
                  <optgroup key={team.id} label={team.name}>
                    {team.drivers.map((drv) => (
                      <option key={drv.id} value={drv.id}>
                        #{drv.number} {drv.name} ({team.shortName})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <FloatingTelemetryCard
                tiltMaxDeg={2}
                contentClassName="p-4 sm:p-5"
              >
                <div className="flex items-center gap-4">
                  <DriverAvatar driver={optionB.driver} teamName={optionB.team.name} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <TeamLogo team={optionB.team} size="sm" isActive />
                      <span className="truncate text-xs text-slate-400">
                        {optionB.team.name}
                      </span>
                    </div>
                    <h3 className="font-display truncate text-2xl font-bold text-white sm:text-3xl">
                      {optionB.driver.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular text-xs text-slate-300">
                      <span
                        className="font-bold"
                        style={{ color: 'var(--team-b-primary)' }}
                      >
                        #{optionB.driver.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{optionB.driver.telemetryAverages.topSpeedKmh.toFixed(1)} km/h</span>
                      <span aria-hidden="true">·</span>
                      <span>{optionB.driver.telemetryAverages.corneringG.toFixed(2)} G</span>
                    </div>
                  </div>
                </div>
              </FloatingTelemetryCard>
            </div>
          </div>

          {/* 4 Side-by-Side Floating Comparison Rows */}
          <div className="space-y-3.5">
            {comparisonRows.map((row) => {
              const pctA = Math.min(100, (row.valA / Math.max(1, row.maxScale)) * 100);
              const pctB = Math.min(100, (row.valB / Math.max(1, row.maxScale)) * 100);
              const leader: 'A' | 'B' | 'tie' =
                row.valA > row.valB ? 'A' : row.valB > row.valA ? 'B' : 'tie';
              const diff = Math.abs(row.valA - row.valB);
              const leaderColor =
                leader === 'A'
                  ? 'var(--team-a-primary)'
                  : leader === 'B'
                    ? 'var(--team-b-primary)'
                    : '#94A3B8';

              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-white/10 bg-[#0A0E16]/85 px-4 py-4 sm:px-5 shadow-lg"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tabular text-sm font-bold text-white">
                        <ScrambleText
                          value={row.formatValue(row.valA)}
                          triggerKey={scrambleKey}
                        />
                      </span>
                      {leader === 'A' && (
                        <span
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-black whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: 'var(--team-a-primary)',
                            boxShadow: '0 0 14px -2px var(--team-a-primary)',
                          }}
                        >
                          <Trophy className="h-3 w-3" />
                          <span>
                            {optionA.driver.code}{' '}
                            <ScrambleText
                              value={row.formatDelta(diff)}
                              triggerKey={scrambleKey}
                            />
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="text-center">
                      <span className="text-xs font-semibold text-slate-200">{row.label}</span>
                      <span className="ml-2 hidden text-[11px] text-slate-500 sm:inline">
                        {row.unit}
                      </span>
                      {leader === 'tie' && (
                        <span className="ml-2 font-mono-tabular text-[11px] text-slate-400">
                          EVEN
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {leader === 'B' && (
                        <span
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-black whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: 'var(--team-b-primary)',
                            boxShadow: '0 0 14px -2px var(--team-b-primary)',
                          }}
                        >
                          <Trophy className="h-3 w-3" />
                          <span>
                            {optionB.driver.code}{' '}
                            <ScrambleText
                              value={row.formatDelta(diff)}
                              triggerKey={scrambleKey}
                            />
                          </span>
                        </span>
                      )}
                      <span className="font-mono-tabular text-sm font-bold text-white">
                        <ScrambleText
                          value={row.formatValue(row.valB)}
                          triggerKey={scrambleKey}
                        />
                      </span>
                    </div>
                  </div>

                  {/* Mirrored Floating Comparison Bars */}
                  <div className="grid grid-cols-2 items-center gap-1.5">
                    {/* Left Bar (grows right-to-left from center divider) */}
                    <div className="flex h-2.5 w-full justify-end overflow-hidden rounded-l-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-l-full transition-all duration-300 ease-out"
                        style={{
                          width: `${pctA.toFixed(1)}%`,
                          backgroundColor: 'var(--team-a-primary)',
                          opacity: leader === 'B' ? 0.55 : 1,
                          boxShadow:
                            leader === 'A' ? '0 0 12px var(--team-a-primary)' : undefined,
                        }}
                      />
                    </div>

                    {/* Right Bar (grows left-to-right from center divider) */}
                    <div className="flex h-2.5 w-full justify-start overflow-hidden rounded-r-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-r-full transition-all duration-300 ease-out"
                        style={{
                          width: `${pctB.toFixed(1)}%`,
                          backgroundColor: 'var(--team-b-primary)',
                          opacity: leader === 'A' ? 0.55 : 1,
                          boxShadow:
                            leader === 'B' ? '0 0 12px var(--team-b-primary)' : undefined,
                        }}
                      />
                    </div>
                  </div>

                  {/* Subtle center leader hairline indicator */}
                  <div className="mt-2 flex items-center justify-center">
                    <span
                      className="font-mono-tabular text-[11px]"
                      style={{ color: leaderColor }}
                    >
                      {leader === 'A'
                        ? `${optionA.driver.name} leads by ${row.formatDelta(diff).replace('+', '')}`
                        : leader === 'B'
                          ? `${optionB.driver.name} leads by ${row.formatDelta(diff).replace('+', '')}`
                          : 'Dead heat between contenders'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
