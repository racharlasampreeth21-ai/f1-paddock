import { useEffect, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { BattleModeArena } from './components/BattleModeArena';
import { DriverAvatar } from './components/DriverAvatar';
import { FloatingTelemetryCard } from './components/FloatingTelemetryCard';
import { PitWallStatusBar } from './components/PitWallStatusBar';
import { ScrambleText } from './components/ScrambleText';
import { TacticalRadarScope } from './components/TacticalRadarScope';
import { TeamLogo } from './components/TeamLogo';
import { ThermalBrakeScrollRail } from './components/ThermalBrakeScrollRail';
import { VisorTearOffOverlay } from './components/VisorTearOffOverlay';
import { WindTunnelCanvas } from './components/WindTunnelCanvas';
import { TeamThemeProvider, useTeamTheme } from './context/TeamThemeContext';
import { GRID_AVERAGE_POINTS_BY_SEASON } from './data/f1Teams';
import {
  TRACK_STATUS_PRESETS,
  type TrackStatusId,
} from './data/tacticalTelemetry';
import {
  DRIVER_TELEMETRY_INSIGHTS,
  TEAM_TELEMETRY_INSIGHTS,
} from './data/telemetryInsights';
import type { DriverRole, ProjectedTrajectory } from './types/f1';

const TRAJECTORY_STAGES: { id: ProjectedTrajectory; label: string }[] = [
  { id: 'rebuild', label: 'Rebuild' },
  { id: 'midfield-push', label: 'Midfield Push' },
  { id: 'podium-chaser', label: 'Podium Chaser' },
  { id: 'title-contender', label: 'Title Contender' },
];

const ROLE_LABELS: Record<DriverRole, string> = {
  primary: 'Race Driver',
  reserve: 'Reserve & Simulator',
  'mid-season': 'Mid-Season Entry',
};

function PaddockCommandView() {
  const { teams, selectedTeamId, selectedTeam, setSelectedTeamId } = useTeamTheme();
  const [driverFilter, setDriverFilter] = useState<'primary' | 'all'>('primary');
  const [chartMetric, setChartMetric] = useState<'points' | 'position'>('points');
  const [showGridAverage, setShowGridAverage] = useState(true);
  const [selectedSeason, setSelectedSeason] = useState<number>(2026);
  const [hoveredSeason, setHoveredSeason] = useState<number | null>(null);
  const [standingsOpen, setStandingsOpen] = useState(false);
  const [trackStatus, setTrackStatus] = useState<TrackStatusId>('green');
  const [battleModeOpen, setBattleModeOpen] = useState(false);
  const [battleDriverAId, setBattleDriverAId] = useState<string>('george-russell');
  const [battleDriverBId, setBattleDriverBId] = useState<string>('charles-leclerc');

  const activeTrackPreset =
    TRACK_STATUS_PRESETS.find((p) => p.id === trackStatus) ?? TRACK_STATUS_PRESETS[0];

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.trackStatus = activeTrackPreset.id;
    root.style.setProperty('--track-grid-line', activeTrackPreset.gridLineRgba);
    root.style.setProperty('--track-grid-major', activeTrackPreset.gridMajorRgba);
    root.style.setProperty('--track-ambient', activeTrackPreset.ambientRgba);
  }, [activeTrackPreset]);

  const handleToggleBattleMode = () => {
    setBattleModeOpen((prev) => {
      const next = !prev;
      if (next) {
        const teamLead =
          selectedTeam.drivers.find((d) => d.role === 'primary') ?? selectedTeam.drivers[0];
        if (teamLead && battleDriverAId !== teamLead.id) {
          setBattleDriverAId(teamLead.id);
          if (battleDriverBId === teamLead.id) {
            const rivalTeam = teams.find((t) => t.id !== selectedTeam.id) ?? teams[0];
            const rivalLead = rivalTeam.drivers[0];
            if (rivalLead) setBattleDriverBId(rivalLead.id);
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return next;
    });
  };

  const handleSwapBattleDrivers = () => {
    setBattleDriverAId(battleDriverBId);
    setBattleDriverBId(battleDriverAId);
  };

  const teamInsights =
    TEAM_TELEMETRY_INSIGHTS[selectedTeam.id] ?? TEAM_TELEMETRY_INSIGHTS.mercedes;

  const visibleDrivers =
    driverFilter === 'primary'
      ? selectedTeam.drivers.filter((d) => d.role === 'primary')
      : selectedTeam.drivers;

  const trajectoryIndex = TRAJECTORY_STAGES.findIndex(
    (stage) => stage.id === selectedTeam.nextSeasonOutlook.projectedTrajectory,
  );

  // Responsive SVG chart geometry for the 5-season window (2022–2026)
  const chartWidth = 680;
  const chartHeight = 250;
  const padLeft = 46;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const innerWidth = chartWidth - padLeft - padRight;
  const innerHeight = chartHeight - padTop - padBottom;

  const standings = selectedTeam.historicalStandings;
  const maxPoints = Math.max(
    100,
    ...standings.map((s) => s.points),
    ...(showGridAverage ? Object.values(GRID_AVERAGE_POINTS_BY_SEASON) : []),
  );
  const yCeiling = Math.ceil(maxPoints / 100) * 100;

  const getX = (index: number) =>
    padLeft + (standings.length > 1 ? (index / (standings.length - 1)) * innerWidth : innerWidth / 2);

  const getY = (points: number, position: number) => {
    if (chartMetric === 'points') {
      return padTop + innerHeight - (points / yCeiling) * innerHeight;
    }
    const clampedPos = Math.min(11, Math.max(1, position));
    return padTop + ((clampedPos - 1) / 10) * innerHeight;
  };

  const activePoints = standings
    .map((entry, idx) => ({
      entry,
      x: getX(idx),
      y: entry.constructorPosition > 0 ? getY(entry.points, entry.constructorPosition) : null,
    }))
    .filter((pt): pt is { entry: (typeof standings)[number]; x: number; y: number } => pt.y !== null);

  const linePath = activePoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    activePoints.length > 1
      ? `${linePath} L ${activePoints[activePoints.length - 1].x.toFixed(1)} ${(padTop + innerHeight).toFixed(1)} L ${activePoints[0].x.toFixed(1)} ${(padTop + innerHeight).toFixed(1)} Z`
      : '';

  const avgLinePath =
    chartMetric === 'points' && showGridAverage
      ? standings
          .map((entry, idx) => {
            const avgVal = GRID_AVERAGE_POINTS_BY_SEASON[entry.season] ?? 0;
            const x = getX(idx);
            const y = padTop + innerHeight - (avgVal / yCeiling) * innerHeight;
            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ')
      : '';

  const yTicks =
    chartMetric === 'points'
      ? [0, Math.round(yCeiling * 0.25), Math.round(yCeiling * 0.5), Math.round(yCeiling * 0.75), yCeiling]
      : [1, 3, 6, 9, 11];

  const activeSeasonDetail =
    standings.find((s) => s.season === (hoveredSeason ?? selectedSeason)) ??
    standings[standings.length - 1];

  const kpiCards = [
    {
      id: 'rank',
      label: 'Constructor Rank',
      value: `P${selectedTeam.currentSeasonSummary.constructorRank}`,
      subtitle: '2026 Championship',
      highlightPrimary: true,
      xray: teamInsights.kpiXRay[0],
    },
    {
      id: 'points',
      label: 'Season Points',
      value: `${selectedTeam.currentSeasonSummary.points}`,
      subtitle: 'Across 24 Grands Prix',
      highlightPrimary: false,
      xray: teamInsights.kpiXRay[1],
    },
    {
      id: 'wins',
      label: 'Grand Prix Wins',
      value: `${selectedTeam.currentSeasonSummary.wins}`,
      subtitle: '2026 race victories',
      highlightPrimary: false,
      xray: teamInsights.kpiXRay[2],
    },
    {
      id: 'podiums',
      label: 'Podium Finishes',
      value: `${selectedTeam.currentSeasonSummary.podiums}`,
      subtitle: 'Top-three results',
      highlightPrimary: false,
      xray: teamInsights.kpiXRay[3],
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Subtle track-status environmental glow (subordinate to active team livery glow) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-85 team-transition"
        style={{
          background:
            'radial-gradient(75% 55% at 50% 100%, var(--track-ambient) 0%, rgba(7, 9, 13, 0) 75%)',
        }}
      />

      {/* Dominant ambient top radiance derived from active team's --team-glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-95 team-transition"
        style={{
          background:
            'radial-gradient(62% 100% at 50% 0%, var(--team-glow) 0%, rgba(7, 9, 13, 0) 100%)',
        }}
      />

      {/* Refractive Wind-Tunnel CFD Streamlines Canvas behind floating telemetry cards */}
      <WindTunnelCanvas
        teamPrimaryHex={selectedTeam.theme.primaryHex}
        layoutKey={`${selectedTeam.id}-${battleModeOpen}-${driverFilter}-${selectedSeason}`}
      />

      {/* Anamorphic 260ms Helmet Visor Tear-Off Theme & Season Transition */}
      <VisorTearOffOverlay transitionKey={`${selectedTeam.id}-${selectedSeason}`} />

      {/* Right-Edge Carbon-Ceramic Brake Thermal Scroll Telemetry Rail */}
      <ThermalBrakeScrollRail />

      {/* Top Bar Contract: 3 clean zones separated by gap-8 + Compact Pit-Wall Radio & Status Strip */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 py-3 sm:pr-14">
          <a
            href="#overview"
            className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            F1 Paddock Command
          </a>

          <nav
            aria-label="Dashboard sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
          >
            <a
              href="#overview"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#drivers"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Drivers
            </a>
            <a
              href="#tactical-radar"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Tactical Scope
            </a>
            <a
              href="#history"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              5-Season History
            </a>
            <a
              href="#outlook"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              2027 Outlook
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setStandingsOpen(true)}
              className="rounded-md border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:border-[var(--team-primary)] hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--team-primary)] team-transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              2026 Standings
            </button>
          </div>
        </div>

        <PitWallStatusBar
          selectedTeam={selectedTeam}
          activeSeason={activeSeasonDetail?.season ?? 2026}
          trackStatus={trackStatus}
          onTrackStatusChange={setTrackStatus}
          battleModeOpen={battleModeOpen}
          onToggleBattleMode={handleToggleBattleMode}
        />
      </header>

      {/* Top Team Switcher Dock */}
      <section
        aria-label="2026 Formula 1 constructors selector"
        className="relative z-20 border-b border-white/10 bg-[#0B0E15]/85 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-[1380px] px-6 py-3 sm:pr-14">
          <div className="dock-scroll flex items-center gap-2 overflow-x-auto pb-1">
            {teams.map((team) => {
              const isSelected = team.id === selectedTeamId;
              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => setSelectedTeamId(team.id)}
                  aria-pressed={isSelected}
                  className={`group flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--team-primary)] team-transition ${
                    isSelected
                      ? 'border-[var(--team-primary)] bg-[var(--team-badge-bg)] text-white'
                      : 'border-white/[0.08] bg-[#11161F]/90 text-slate-400 hover:border-white/20 hover:text-slate-100'
                  }`}
                  style={
                    isSelected
                      ? {
                          boxShadow: '0 0 22px -6px var(--team-glow)',
                        }
                      : undefined
                  }
                >
                  <TeamLogo team={team} size="sm" isActive={isSelected} />
                  <span className="flex flex-col">
                    <span className="text-xs font-semibold leading-tight">{team.shortName}</span>
                    <span className="font-mono-tabular text-[11px] leading-tight text-slate-400">
                      P{team.currentSeasonSummary.constructorRank} · {team.currentSeasonSummary.points} pts
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-[1380px] space-y-12 px-6 py-10 sm:pr-14">
        {/* Interactive Driver Head-to-Head Battle Mode Arena (toggled from Pit-Wall Bar) */}
        {battleModeOpen && (
          <BattleModeArena
            teams={teams}
            driverAId={battleDriverAId}
            driverBId={battleDriverBId}
            onSelectDriverA={setBattleDriverAId}
            onSelectDriverB={setBattleDriverBId}
            onSwapDrivers={handleSwapBattleDrivers}
            onClose={() => setBattleModeOpen(false)}
          />
        )}

        {/* Section 1: Team Overview & 2026 Season Summary */}
        <section id="overview" className="scroll-mt-24 space-y-6">
          {/* Floating Carbon-Glass Hero Banner with Cursor X-Ray Pit-Wall Reveal */}
          <FloatingTelemetryCard
            tiltMaxDeg={1.5}
            contentClassName="p-6 sm:p-8"
            xrayOverlay={
              <div className="flex h-full flex-col justify-between gap-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className="font-mono-tabular text-xs font-semibold tracking-wider"
                    style={{ color: 'var(--team-secondary)' }}
                  >
                    {teamInsights.heroCallsign}
                  </span>
                  <span
                    className="font-mono-tabular text-xs font-semibold"
                    style={{ color: 'var(--team-accent)' }}
                  >
                    {teamInsights.heroXRayMetric}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p
                    className="font-display text-3xl font-bold tracking-tight sm:text-5xl"
                    style={{ color: 'var(--team-secondary)' }}
                  >
                    {teamInsights.heroXRayTitle}
                  </p>
                  <p className="max-w-3xl font-mono-tabular text-xs leading-relaxed text-slate-200 sm:text-sm">
                    {teamInsights.heroXRayDetail}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tabular text-xs text-slate-300">
                  <span>Chassis {selectedTeam.chassis}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedTeam.powerUnit}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: 'var(--team-secondary)' }}>
                    {teamInsights.outlookXRayTag}
                  </span>
                </div>
              </div>
            }
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                  <span>2026 Constructor Briefing</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedTeam.base}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    Chassis <ScrambleText value={selectedTeam.chassis} triggerKey={selectedTeam.id} />
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <TeamLogo team={selectedTeam} size="lg" isActive />
                  <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl text-balance">
                    <ScrambleText value={selectedTeam.name} triggerKey={selectedTeam.id} />
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
                  <span>Power Unit: {selectedTeam.powerUnit}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>Team Principal: {selectedTeam.teamPrincipal}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-white/10 pt-4 text-xs text-slate-400 lg:col-span-4 lg:items-end lg:border-t-0 lg:pt-0">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-xs border border-white/20"
                      style={{ backgroundColor: 'var(--team-primary)' }}
                    />
                    <span className="font-mono-tabular text-slate-300">
                      <ScrambleText
                        value={selectedTeam.theme.primaryHex}
                        triggerKey={selectedTeam.id}
                      />
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-xs border border-white/20"
                      style={{ backgroundColor: 'var(--team-secondary)' }}
                    />
                    <span className="font-mono-tabular text-slate-300">
                      <ScrambleText
                        value={selectedTeam.theme.secondaryHex}
                        triggerKey={selectedTeam.id}
                      />
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-xs border border-white/20"
                      style={{ backgroundColor: 'var(--team-accent)' }}
                    />
                    <span className="font-mono-tabular text-slate-300">
                      <ScrambleText
                        value={selectedTeam.theme.accentHex}
                        triggerKey={selectedTeam.id}
                      />
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  Move cursor across panels for pit-wall X-Ray telemetry
                </p>
              </div>
            </div>
          </FloatingTelemetryCard>

          {/* 4-Column Floating KPI Telemetry Cards with Cursor X-Ray Delta Lenses */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((kpi) => (
              <FloatingTelemetryCard
                key={kpi.id}
                tiltMaxDeg={2.4}
                contentClassName="p-5"
                xrayOverlay={
                  <div className="flex h-full flex-col justify-between p-5">
                    <p
                      className="font-mono-tabular text-xs font-medium tracking-wide"
                      style={{ color: 'var(--team-secondary)' }}
                    >
                      {kpi.xray.label}
                    </p>
                    <p
                      className="font-mono-tabular mt-2 text-3xl font-semibold sm:text-4xl"
                      style={{ color: 'var(--team-secondary)' }}
                    >
                      {kpi.xray.value}
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs text-slate-200">
                      {kpi.xray.detail}
                    </p>
                  </div>
                }
              >
                <p className="text-xs font-medium text-slate-400">{kpi.label}</p>
                <p
                  className="font-mono-tabular mt-2 text-3xl font-semibold sm:text-4xl"
                  style={{ color: kpi.highlightPrimary ? 'var(--team-primary)' : '#FFFFFF' }}
                >
                  <ScrambleText value={kpi.value} triggerKey={selectedTeam.id} />
                </p>
                <p className="mt-1 text-xs text-slate-500">{kpi.subtitle}</p>
              </FloatingTelemetryCard>
            ))}
          </div>

          {/* 2026 Season Highlights Floating Surface */}
          <FloatingTelemetryCard tiltMaxDeg={1.2} enableReticle={false} contentClassName="p-6">
            <div className="grid gap-6 md:grid-cols-3 md:divide-x md:divide-white/10">
              {selectedTeam.currentSeasonSummary.highlights.map((highlight, idx) => (
                <div
                  key={highlight}
                  className={`space-y-2 ${idx > 0 ? 'md:pl-6' : ''}`}
                >
                  <p
                    className="font-mono-tabular text-xs font-medium"
                    style={{ color: 'var(--team-accent)' }}
                  >
                    0{idx + 1}. 2026 Season Highlight
                  </p>
                  <p className="text-sm leading-relaxed text-slate-300">{highlight}</p>
                </div>
              ))}
            </div>
          </FloatingTelemetryCard>
        </section>

        {/* Section 2: Current Drivers Roster & Telemetry Averages */}
        <section id="drivers" className="scroll-mt-24 space-y-6 border-t border-white/10 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                2026 Driver Roster &amp; Telemetry
              </h2>
              <p className="text-sm text-slate-400">
                Season scoring totals and averaged 2026 active-aero and MGU-K telemetry benchmarks.
              </p>
            </div>

            {selectedTeam.drivers.some((d) => d.role !== 'primary') && (
              <div
                role="tablist"
                aria-label="Filter drivers by role"
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#10141D] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={driverFilter === 'primary'}
                  onClick={() => setDriverFilter('primary')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                    driverFilter === 'primary'
                      ? 'bg-[var(--team-primary)] text-black font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Race Lineup
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={driverFilter === 'all'}
                  onClick={() => setDriverFilter('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                    driverFilter === 'all'
                      ? 'bg-[var(--team-primary)] text-black font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Include Reserve ({selectedTeam.drivers.length})
                </button>
              </div>
            )}
          </div>

          <div
            className={`grid gap-6 ${
              visibleDrivers.length >= 3
                ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                : 'grid-cols-1 lg:grid-cols-2'
            }`}
          >
            {visibleDrivers.map((driver) => {
              const speedPct = Math.min(
                100,
                Math.max(0, ((driver.telemetryAverages.topSpeedKmh - 332) / 16) * 100),
              );
              const gPct = Math.min(
                100,
                Math.max(0, ((driver.telemetryAverages.corneringG - 4.6) / 0.8) * 100),
              );
              const ersPct = Math.min(
                100,
                Math.max(0, ((driver.telemetryAverages.ersEfficiencyPct - 84) / 14) * 100),
              );

              const driverInsight = DRIVER_TELEMETRY_INSIGHTS[driver.id] ?? {
                radioTag: `PIT WALL CH-${driver.number}`,
                stintDelta: `Top Speed Benchmark: ${driver.telemetryAverages.topSpeedKmh.toFixed(1)} km/h`,
                aeroNote: `Peak Lateral Load: ${driver.telemetryAverages.corneringG.toFixed(2)} G`,
                energyNote: `ERS Efficiency: ${driver.telemetryAverages.ersEfficiencyPct.toFixed(1)}%`,
              };

              const scrambleKey = `${selectedTeam.id}-${driverFilter}`;

              return (
                <FloatingTelemetryCard
                  key={driver.id}
                  tiltMaxDeg={2.2}
                  className="h-full"
                  contentClassName="flex h-full flex-col justify-between gap-6 p-6"
                  xrayOverlay={
                    <div className="flex h-full flex-col justify-between gap-5 p-6">
                      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                        <div className="space-y-1">
                          <p
                            className="font-mono-tabular text-xs font-semibold tracking-wider"
                            style={{ color: 'var(--team-secondary)' }}
                          >
                            {driverInsight.radioTag}
                          </p>
                          <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                            {driver.name}
                          </p>
                        </div>
                        <span
                          className="font-display font-mono-tabular text-3xl font-bold leading-none sm:text-4xl"
                          style={{ color: 'var(--team-secondary)' }}
                        >
                          #{driver.number}
                        </span>
                      </div>

                      <div className="space-y-3.5 font-mono-tabular text-xs">
                        <div className="space-y-1">
                          <p className="text-[11px] text-slate-400">Stint Pace Delta</p>
                          <p
                            className="text-sm font-semibold"
                            style={{ color: 'var(--team-secondary)' }}
                          >
                            {driverInsight.stintDelta}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[11px] text-slate-400">Aero &amp; Mechanical Feed</p>
                          <p className="text-sm text-slate-100">{driverInsight.aeroNote}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[11px] text-slate-400">MGU-K Energy Harvest</p>
                          <p className="text-sm text-slate-100">{driverInsight.energyNote}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono-tabular text-[11px] text-slate-400">
                        <span>{selectedTeam.chassis} Telemetry Feed</span>
                        <span style={{ color: 'var(--team-accent)' }}>
                          {driver.telemetryAverages.ersEfficiencyPct.toFixed(1)}% ERS
                        </span>
                      </div>
                    </div>
                  }
                >
                  <article className="flex h-full flex-col justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <DriverAvatar driver={driver} teamName={selectedTeam.name} />

                      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                              <span>{ROLE_LABELS[driver.role]}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{driver.code}</span>
                            </div>
                            <h3 className="font-display truncate text-2xl font-bold tracking-tight text-white sm:text-3xl">
                              {driver.name}
                            </h3>
                          </div>
                          <span
                            className="font-display font-mono-tabular shrink-0 text-3xl font-bold leading-none sm:text-4xl"
                            style={{ color: 'var(--team-primary)' }}
                          >
                            #<ScrambleText value={driver.number} triggerKey={scrambleKey} />
                          </span>
                        </div>

                        <p className="mt-2 truncate text-xs text-slate-400">
                          {driver.nationality}
                        </p>
                      </div>
                    </div>

                    {/* Driver Season Counters */}
                    <div className="grid grid-cols-5 gap-3 border-y border-white/10 py-4">
                      <div>
                        <p className="text-[11px] text-slate-400">Points</p>
                        <p className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                          <ScrambleText value={driver.points} triggerKey={scrambleKey} />
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Wins</p>
                        <p className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                          <ScrambleText value={driver.wins} triggerKey={scrambleKey} />
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Podiums</p>
                        <p className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                          <ScrambleText value={driver.podiums} triggerKey={scrambleKey} />
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Poles</p>
                        <p className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                          <ScrambleText value={driver.poles} triggerKey={scrambleKey} />
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Fast Laps</p>
                        <p className="font-mono-tabular mt-1 text-lg font-semibold text-white">
                          <ScrambleText value={driver.fastestLaps} triggerKey={scrambleKey} />
                        </p>
                      </div>
                    </div>

                    {/* Telemetry Averages */}
                    <div className="space-y-3.5">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Average Top Speed</span>
                          <span className="font-mono-tabular font-medium text-white">
                            <ScrambleText
                              value={`${driver.telemetryAverages.topSpeedKmh.toFixed(1)} km/h`}
                              triggerKey={scrambleKey}
                            />
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className="h-full rounded-full team-transition"
                            style={{
                              width: `${speedPct.toFixed(1)}%`,
                              backgroundColor: 'var(--team-primary)',
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Peak Cornering Load</span>
                          <span className="font-mono-tabular font-medium text-white">
                            <ScrambleText
                              value={`${driver.telemetryAverages.corneringG.toFixed(2)} G`}
                              triggerKey={scrambleKey}
                            />
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className="h-full rounded-full team-transition"
                            style={{
                              width: `${gPct.toFixed(1)}%`,
                              backgroundColor: 'var(--team-accent)',
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">ERS Deployment Efficiency</span>
                          <span className="font-mono-tabular font-medium text-white">
                            <ScrambleText
                              value={`${driver.telemetryAverages.ersEfficiencyPct.toFixed(1)}%`}
                              triggerKey={scrambleKey}
                            />
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className="h-full rounded-full team-transition"
                            style={{
                              width: `${ersPct.toFixed(1)}%`,
                              backgroundColor: 'var(--team-secondary)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                </FloatingTelemetryCard>
              );
            })}
          </div>
        </section>

        {/* Section 2B: Tactical Percentile Radar Scope (5-Axis SVG) */}
        <TacticalRadarScope team={selectedTeam} />

        {/* Section 3: Last 5 Seasons Performance View (2022–2026) */}
        <section id="history" className="scroll-mt-24 space-y-6 border-t border-white/10 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                Five-Season Constructor Trajectory (2022–2026)
              </h2>
              <p className="text-sm text-slate-400">
                Points output and championship ranking progression across the ground-effect cycle into 2026.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Interactive Season Switcher (triggers Visor Tear-Off transition) */}
              <div
                role="tablist"
                aria-label="Focus season selector"
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#10141D] p-1"
              >
                {standings.map((entry) => {
                  const isSeasonSelected = selectedSeason === entry.season;
                  return (
                    <button
                      key={entry.season}
                      type="button"
                      role="tab"
                      aria-selected={isSeasonSelected}
                      onClick={() => setSelectedSeason(entry.season)}
                      className={`font-mono-tabular rounded-md px-2.5 py-1.5 text-xs cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                        isSeasonSelected
                          ? 'bg-white/[0.12] text-white font-semibold border border-[var(--team-primary)]/60'
                          : 'border border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      {entry.season}
                    </button>
                  );
                })}
              </div>

              {chartMetric === 'points' && (
                <button
                  type="button"
                  onClick={() => setShowGridAverage((prev) => !prev)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                    showGridAverage
                      ? 'border-white/25 bg-white/[0.08] text-white'
                      : 'border-white/10 bg-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {showGridAverage ? 'Hide Grid Average' : 'Show Grid Average'}
                </button>
              )}

              <div
                role="tablist"
                aria-label="Chart metric selector"
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#10141D] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={chartMetric === 'points'}
                  onClick={() => setChartMetric('points')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                    chartMetric === 'points'
                      ? 'bg-[var(--team-primary)] text-black font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Points
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={chartMetric === 'position'}
                  onClick={() => setChartMetric('position')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                    chartMetric === 'position'
                      ? 'bg-[var(--team-primary)] text-black font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Rank
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Responsive SVG Interactive Chart inside Floating Telemetry Card */}
            <FloatingTelemetryCard
              tiltMaxDeg={1.4}
              className="lg:col-span-7"
              contentClassName="flex h-full flex-col justify-between gap-5 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {chartMetric === 'points'
                    ? 'Constructors Championship Points'
                    : 'Constructors Championship Finish (P1 Top)'}
                </span>
                {activeSeasonDetail && (
                  <span className="font-mono-tabular text-slate-200">
                    <ScrambleText
                      value={
                        activeSeasonDetail.constructorPosition > 0
                          ? `${activeSeasonDetail.season}: P${activeSeasonDetail.constructorPosition} · ${activeSeasonDetail.points} pts`
                          : `${activeSeasonDetail.season}: Pre-Entry Development`
                      }
                      triggerKey={`${selectedTeam.id}-${chartMetric}-${activeSeasonDetail.season}`}
                    />
                  </span>
                )}
              </div>

              <div className="w-full">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="h-auto w-full overflow-visible"
                  role="img"
                  aria-label={`${selectedTeam.shortName} five-season ${chartMetric} chart from 2022 to 2026`}
                >
                  <defs>
                    <linearGradient id="teamAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--team-primary)" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="var(--team-primary)" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines & Y Labels */}
                  {yTicks.map((tick) => {
                    const y =
                      chartMetric === 'points'
                        ? padTop + innerHeight - (tick / yCeiling) * innerHeight
                        : padTop + ((tick - 1) / 10) * innerHeight;
                    return (
                      <g key={tick}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={chartWidth - padRight}
                          y2={y}
                          stroke="rgba(255,255,255,0.07)"
                          strokeWidth="1"
                        />
                        <text
                          x={padLeft - 10}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-500 text-[11px] tabular-nums"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {chartMetric === 'points' ? tick : `P${tick}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Grid Average Reference Curve */}
                  {avgLinePath && (
                    <path
                      d={avgLinePath}
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.45)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                  )}

                  {/* Area Under Team Curve */}
                  {areaPath && chartMetric === 'points' && (
                    <path d={areaPath} fill="url(#teamAreaFill)" />
                  )}

                  {/* Team Trajectory Path */}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="var(--team-primary)"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Season Data Nodes & X-Axis Labels */}
                  {standings.map((entry, idx) => {
                    const x = getX(idx);
                    const isCompeting = entry.constructorPosition > 0;
                    const y = isCompeting
                      ? getY(entry.points, entry.constructorPosition)
                      : padTop + innerHeight;
                    const isSelected = selectedSeason === entry.season;
                    const isHighlighted = hoveredSeason === entry.season || isSelected;

                    return (
                      <g
                        key={entry.season}
                        onClick={() => setSelectedSeason(entry.season)}
                        onMouseEnter={() => setHoveredSeason(entry.season)}
                        onMouseLeave={() => setHoveredSeason(null)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x - 30}
                          y={padTop}
                          width={60}
                          height={innerHeight + padBottom}
                          fill="transparent"
                        />

                        {isCompeting ? (
                          <>
                            {isSelected && (
                              <circle
                                cx={x}
                                cy={y}
                                r={11}
                                fill="var(--team-primary)"
                                fillOpacity="0.18"
                              />
                            )}
                            <circle
                              cx={x}
                              cy={y}
                              r={isHighlighted ? 6.5 : 4.5}
                              fill={isSelected ? 'var(--team-primary)' : '#07090D'}
                              stroke="var(--team-primary)"
                              strokeWidth="2.5"
                            />
                            <text
                              x={x}
                              y={y - 13}
                              textAnchor="middle"
                              className={`text-[11px] font-medium tabular-nums ${
                                isHighlighted ? 'fill-white' : 'fill-slate-300'
                              }`}
                              style={{ fontFamily: 'var(--font-mono)' }}
                            >
                              {chartMetric === 'points'
                                ? entry.points
                                : `P${entry.constructorPosition}`}
                            </text>
                          </>
                        ) : (
                          <text
                            x={x}
                            y={padTop + innerHeight - 8}
                            textAnchor="middle"
                            className="fill-slate-600 text-[10px]"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            Pre-Entry
                          </text>
                        )}

                        <text
                          x={x}
                          y={chartHeight - 8}
                          textAnchor="middle"
                          className={`text-[11px] tabular-nums ${
                            isHighlighted ? 'fill-white font-semibold' : 'fill-slate-400'
                          }`}
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {entry.season}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs text-slate-400">
                <p className="text-slate-300">{activeSeasonDetail?.notes}</p>
                {chartMetric === 'points' && showGridAverage && (
                  <span className="whitespace-nowrap text-slate-500">
                    Dashed line: Active grid average
                  </span>
                )}
              </div>
            </FloatingTelemetryCard>

            {/* Season-by-Season Table inside Floating Telemetry Card */}
            <FloatingTelemetryCard
              tiltMaxDeg={1.4}
              enableReticle={false}
              className="lg:col-span-5"
              contentClassName="overflow-x-auto"
            >
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="px-4 py-3.5 font-medium">Season</th>
                    <th className="px-3 py-3.5 text-right font-medium">Finish</th>
                    <th className="px-3 py-3.5 text-right font-medium">Points</th>
                    <th className="px-3 py-3.5 text-right font-medium">Wins</th>
                    <th className="px-4 py-3.5 text-right font-medium">Podiums</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {[...standings].reverse().map((row) => {
                    const isSelected = selectedSeason === row.season;
                    const isHovered = hoveredSeason === row.season;
                    return (
                      <tr
                        key={row.season}
                        onClick={() => setSelectedSeason(row.season)}
                        onMouseEnter={() => setHoveredSeason(row.season)}
                        onMouseLeave={() => setHoveredSeason(null)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-white/[0.07]'
                            : isHovered
                              ? 'bg-white/[0.05]'
                              : 'hover:bg-white/[0.03]'
                        }`}
                        style={
                          isSelected
                            ? { boxShadow: 'inset 2px 0 0 0 var(--team-primary)' }
                            : undefined
                        }
                      >
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex items-center gap-2 font-mono-tabular font-semibold text-white">
                            <span>{row.season}</span>
                            {isSelected && (
                              <span
                                className="inline-block h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: 'var(--team-primary)' }}
                              />
                            )}
                          </div>
                          <div className="mt-0.5 text-xs leading-snug text-slate-400">
                            {row.notes}
                          </div>
                        </td>
                        <td className="font-mono-tabular px-3 py-3.5 text-right align-top font-semibold">
                          {row.constructorPosition > 0 ? (
                            <span
                              style={{
                                color:
                                  row.constructorPosition === 1
                                    ? 'var(--team-primary)'
                                    : '#E2E8F0',
                              }}
                            >
                              <ScrambleText
                                value={`P${row.constructorPosition}`}
                                triggerKey={selectedTeam.id}
                              />
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">Pre-Entry</span>
                          )}
                        </td>
                        <td className="font-mono-tabular px-3 py-3.5 text-right align-top text-slate-200">
                          {row.constructorPosition > 0 ? (
                            <ScrambleText value={row.points} triggerKey={selectedTeam.id} />
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="font-mono-tabular px-3 py-3.5 text-right align-top text-slate-300">
                          {row.constructorPosition > 0 ? (
                            <ScrambleText value={row.wins} triggerKey={selectedTeam.id} />
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="font-mono-tabular px-4 py-3.5 text-right align-top text-slate-300">
                          {row.constructorPosition > 0 ? (
                            <ScrambleText value={row.podiums} triggerKey={selectedTeam.id} />
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </FloatingTelemetryCard>
          </div>
        </section>

        {/* Section 4: 2027 Outlook & Predictions Panel */}
        <section id="outlook" className="scroll-mt-24 space-y-6 border-t border-white/10 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                <ScrambleText
                  value={selectedTeam.nextSeasonOutlook.targetSeason}
                  triggerKey={selectedTeam.id}
                />{' '}
                Outlook &amp; Technical Priorities
              </h2>
              <p className="text-sm text-slate-400">
                Projected trajectory, confirmed seats, and winter development focus entering year two of the 2026 rules.
              </p>
            </div>
            <div className="text-xs text-slate-400">
              Projected Trajectory:{' '}
              <span className="font-semibold" style={{ color: 'var(--team-primary)' }}>
                <ScrambleText
                  value={TRAJECTORY_STAGES[trajectoryIndex]?.label ?? ''}
                  triggerKey={selectedTeam.id}
                />
              </span>
            </div>
          </div>

          <FloatingTelemetryCard
            tiltMaxDeg={1.3}
            contentClassName="space-y-8 p-6 sm:p-8"
          >
            {/* 4-Stage Trajectory Progression Scale */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TRAJECTORY_STAGES.map((stage, idx) => {
                const isActive = idx === trajectoryIndex;
                const isReached = idx <= trajectoryIndex;
                return (
                  <div key={stage.id} className="space-y-2">
                    <div
                      className="h-1.5 w-full rounded-full team-transition"
                      style={{
                        backgroundColor: isReached
                          ? 'var(--team-primary)'
                          : 'rgba(255,255,255,0.08)',
                        opacity: isActive ? 1 : isReached ? 0.45 : 1,
                      }}
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className={isActive ? 'font-semibold text-white' : 'text-slate-500'}>
                        {stage.label}
                      </span>
                      {isActive && (
                        <span
                          className="font-mono-tabular text-[11px]"
                          style={{ color: 'var(--team-accent)' }}
                        >
                          2027 Target
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-8 border-t border-white/10 pt-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">Executive Forecast</h3>
                    <span
                      className="font-mono-tabular text-[11px]"
                      style={{ color: 'var(--team-secondary)' }}
                    >
                      {teamInsights.outlookXRayTag}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {selectedTeam.nextSeasonOutlook.outlookSummary}
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-white/10 pt-5">
                  <h3 className="text-sm font-semibold text-white">
                    {selectedTeam.nextSeasonOutlook.targetSeason} Lineup Status
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {selectedTeam.nextSeasonOutlook.confirmedLineup.map((seat) => (
                      <li key={seat} className="flex items-start gap-2.5">
                        <ChevronRight
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: 'var(--team-primary)' }}
                        />
                        <span>{seat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-8">
                <h3 className="text-sm font-semibold text-white">
                  Key Engineering &amp; Development Focus Areas
                </h3>
                <ol className="divide-y divide-white/[0.07]">
                  {selectedTeam.nextSeasonOutlook.keyFocusAreas.map((focus, idx) => (
                    <li key={focus} className="flex items-baseline gap-4 py-3 first:pt-1 last:pb-0">
                      <span
                        className="font-mono-tabular text-xs font-semibold shrink-0"
                        style={{ color: 'var(--team-accent)' }}
                      >
                        0{idx + 1}.
                      </span>
                      <span className="text-sm leading-relaxed text-slate-300">{focus}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </FloatingTelemetryCard>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-6">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-500">
          <span>F1 Paddock Command · 2026 Grid into 2027 Season Reference</span>
          <span>11 Constructors · Reactive Pit-Wall Telemetry Interface</span>
        </div>
      </footer>

      {/* 2026 Constructors Standings Quick-Compare Drawer */}
      {standingsOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="2026 Constructors Championship Standings"
          onClick={() => setStandingsOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#0B0F17]/95 shadow-2xl backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  2026 Constructors Standings
                </h2>
                <p className="text-xs text-slate-400">
                  Select any constructor to switch the active paddock theme.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStandingsOpen(false)}
                aria-label="Close standings panel"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-slate-400 hover:border-white/25 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06] px-6 py-2">
              {teams.map((team) => {
                const isSelected = team.id === selectedTeamId;
                const leaderPts = teams[0]?.currentSeasonSummary.points || 1;
                const barWidth = (team.currentSeasonSummary.points / leaderPts) * 100;

                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => {
                      setSelectedTeamId(team.id);
                      setStandingsOpen(false);
                    }}
                    className={`w-full py-3.5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-tabular w-7 text-xs font-semibold text-slate-400">
                          P{team.currentSeasonSummary.constructorRank}
                        </span>
                        <TeamLogo team={team} size="md" isActive={isSelected} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {team.shortName}
                            {isSelected && (
                              <span
                                className="ml-2 text-xs font-normal"
                                style={{ color: team.theme.primaryHex }}
                              >
                                Active
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-slate-500">{team.powerUnit}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono-tabular text-sm font-semibold text-white">
                          {team.currentSeasonSummary.points} pts
                        </p>
                        <p className="font-mono-tabular text-[11px] text-slate-400">
                          {team.currentSeasonSummary.wins}W · {team.currentSeasonSummary.podiums}P
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${barWidth.toFixed(1)}%`,
                          backgroundColor: team.theme.primaryHex,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TeamThemeProvider>
      <PaddockCommandView />
    </TeamThemeProvider>
  );
}
