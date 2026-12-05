import { useEffect, useMemo, useState } from 'react';
import { FloatingTelemetryCard } from './FloatingTelemetryCard';
import { ScrambleText } from './ScrambleText';
import {
  TEAM_TACTICAL_PROFILES,
  computeDriverRadarProfile,
  type RadarAxisMetric,
} from '../data/tacticalTelemetry';
import type { Team } from '../types/f1';

interface TacticalRadarScopeProps {
  team: Team;
}

const CX = 210;
const CY = 185;
const RADIUS = 122;
const RINGS = [25, 50, 75, 100];

function polarPoint(axisIndex: number, totalAxes: number, pct: number) {
  const angle = -Math.PI / 2 + (axisIndex * 2 * Math.PI) / totalAxes;
  const r = (pct / 100) * RADIUS;
  return {
    x: CX + r * Math.cos(angle),
    y: CY + r * Math.sin(angle),
    angle,
  };
}

function polygonPoints(values: number[]): string {
  return values
    .map((val, idx) => {
      const pt = polarPoint(idx, values.length, val);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');
}

export function TacticalRadarScope({ team }: TacticalRadarScopeProps) {
  const [scopeTarget, setScopeTarget] = useState<'team' | string>('team');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Reset scope to team aggregate whenever constructor switches
  useEffect(() => {
    setScopeTarget('team');
    setHoveredIndex(null);
  }, [team.id]);

  const primaryDrivers = useMemo(
    () => team.drivers.filter((d) => d.role === 'primary'),
    [team.drivers],
  );

  const metrics = useMemo<RadarAxisMetric[]>(() => {
    if (scopeTarget === 'team') {
      return (TEAM_TACTICAL_PROFILES[team.id] ?? TEAM_TACTICAL_PROFILES.mercedes).radar;
    }
    const driver = team.drivers.find((d) => d.id === scopeTarget);
    if (!driver) {
      return (TEAM_TACTICAL_PROFILES[team.id] ?? TEAM_TACTICAL_PROFILES.mercedes).radar;
    }
    return computeDriverRadarProfile(driver, team);
  }, [scopeTarget, team]);

  const activeDriverName =
    scopeTarget === 'team'
      ? `${team.shortName} Constructor Aggregate`
      : team.drivers.find((d) => d.id === scopeTarget)?.name ?? team.shortName;

  const scores = metrics.map((m) => m.score);
  const thresholds = metrics.map((m) => m.threshold);
  const averagePercentile = Math.round(
    scores.reduce((sum, s) => sum + s, 0) / Math.max(1, scores.length),
  );

  const hoveredMetric = hoveredIndex !== null ? metrics[hoveredIndex] : null;
  const hoveredVertex =
    hoveredIndex !== null ? polarPoint(hoveredIndex, metrics.length, metrics[hoveredIndex].score) : null;

  const scrambleKey = `${team.id}-${scopeTarget}`;

  return (
    <section id="tactical-radar" className="scroll-mt-24 space-y-6 border-t border-white/10 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white">
            Tactical Percentile Radar Scope
          </h2>
          <p className="text-sm text-slate-400">
            Five-axis competitive envelope benchmarked against the 2026 Championship Threshold.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Radar scope subject"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#10141D] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scopeTarget === 'team'}
            onClick={() => setScopeTarget('team')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
              scopeTarget === 'team'
                ? 'bg-[var(--team-primary)] text-black font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {team.shortName} Team
          </button>
          {primaryDrivers.map((drv) => (
            <button
              key={drv.id}
              type="button"
              role="tab"
              aria-selected={scopeTarget === drv.id}
              onClick={() => setScopeTarget(drv.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 team-transition ${
                scopeTarget === drv.id
                  ? 'bg-[var(--team-primary)] text-black font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              #{drv.number} {drv.code}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive 5-Axis SVG Spider / Radar Chart */}
        <FloatingTelemetryCard
          tiltMaxDeg={1.4}
          className="lg:col-span-7"
          contentClassName="relative flex flex-col justify-between gap-4 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span className="font-medium text-slate-200">{activeDriverName}</span>
            <div className="flex items-center gap-4 font-mono-tabular">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--team-primary)' }}
                />
                <span>Active Scope</span>
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="inline-block w-4 border-t border-dashed border-slate-400" />
                <span>Championship Threshold</span>
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <svg
              viewBox="0 0 420 370"
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label={`Five-axis tactical radar scope for ${activeDriverName}`}
            >
              <defs>
                <radialGradient id="radarTeamFill" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="var(--team-primary)" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="var(--team-primary)" stopOpacity="0.10" />
                </radialGradient>
              </defs>

              {/* Concentric Grid Pentagons */}
              {RINGS.map((ring) => (
                <polygon
                  key={ring}
                  points={polygonPoints([ring, ring, ring, ring, ring])}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="1"
                />
              ))}

              {/* Radial Axis Spokes & Scale Ticks */}
              {metrics.map((metric, idx) => {
                const outer = polarPoint(idx, metrics.length, 100);
                const labelPt = polarPoint(idx, metrics.length, 121);
                const textAnchor =
                  Math.abs(labelPt.x - CX) < 12
                    ? 'middle'
                    : labelPt.x > CX
                      ? 'start'
                      : 'end';

                return (
                  <g key={metric.key}>
                    <line
                      x1={CX}
                      y1={CY}
                      x2={outer.x}
                      y2={outer.y}
                      stroke="rgba(255, 255, 255, 0.09)"
                      strokeWidth="1"
                    />
                    <text
                      x={labelPt.x}
                      y={labelPt.y}
                      textAnchor={textAnchor}
                      dominantBaseline="middle"
                      className={`text-[11px] font-medium transition-colors ${
                        hoveredIndex === idx ? 'fill-white font-semibold' : 'fill-slate-400'
                      }`}
                    >
                      {metric.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Ring Numeric Markers along Vertical Axis */}
              {[50, 75, 100].map((ring) => {
                const pt = polarPoint(0, 5, ring);
                return (
                  <text
                    key={ring}
                    x={pt.x + 6}
                    y={pt.y + 3}
                    className="fill-slate-500 text-[9px] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {ring}
                  </text>
                );
              })}

              {/* Dashed Championship Threshold Polygon */}
              <polygon
                points={polygonPoints(thresholds)}
                fill="none"
                stroke="rgba(226, 232, 240, 0.45)"
                strokeWidth="1.4"
                strokeDasharray="5 4"
              />

              {/* Active Team / Driver Translucent Polygon */}
              <polygon
                points={polygonPoints(scores)}
                fill="url(#radarTeamFill)"
                stroke="var(--team-primary)"
                strokeWidth="2.4"
                strokeLinejoin="round"
                className="transition-all duration-300 ease-out"
              />

              {/* Interactive Vertex Nodes */}
              {metrics.map((metric, idx) => {
                const pt = polarPoint(idx, metrics.length, metric.score);
                const isHovered = hoveredIndex === idx;

                return (
                  <g
                    key={metric.key}
                    tabIndex={0}
                    role="button"
                    aria-label={`${metric.label}: ${metric.score}th percentile. ${metric.context}`}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                    className="cursor-pointer outline-none"
                  >
                    {/* Generous invisible hit target */}
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                    {/* Outer Halo when active */}
                    {isHovered && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="10"
                        fill="var(--team-primary)"
                        opacity="0.24"
                      />
                    )}

                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6 : 4.5}
                      fill="#07090D"
                      stroke="var(--team-primary)"
                      strokeWidth="2.4"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Tactical Tooltip Anchored Near Hovered Vertex */}
            {hoveredMetric && hoveredVertex && (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-30 w-60 rounded-lg border bg-[#090D15]/96 p-3 shadow-2xl backdrop-blur-md"
                style={{
                  left: `${Math.min(72, Math.max(28, (hoveredVertex.x / 420) * 100))}%`,
                  top: `${Math.min(76, Math.max(16, (hoveredVertex.y / 370) * 100))}%`,
                  transform:
                    hoveredVertex.y > CY
                      ? 'translate(-50%, -118%)'
                      : 'translate(-50%, 16%)',
                  borderColor: 'var(--team-primary)',
                  boxShadow: '0 12px 30px -8px rgba(0,0,0,0.9), 0 0 18px -6px var(--team-glow)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {hoveredMetric.label}
                  </span>
                  <span
                    className="font-mono-tabular text-xs font-bold"
                    style={{ color: 'var(--team-primary)' }}
                  >
                    {hoveredMetric.score}th pct
                  </span>
                </div>
                <p
                  className="font-mono-tabular mt-1 text-[11px]"
                  style={{ color: 'var(--team-secondary)' }}
                >
                  {hoveredMetric.score >= hoveredMetric.threshold
                    ? `+${hoveredMetric.score - hoveredMetric.threshold} above Championship Threshold (${hoveredMetric.threshold})`
                    : `${hoveredMetric.score - hoveredMetric.threshold} vs Championship Threshold (${hoveredMetric.threshold})`}
                </p>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-300">
                  {hoveredMetric.context}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-400">
            <span>Hover or focus any radar vertex for percentile engineering context</span>
            <span className="font-mono-tabular text-slate-200">
              Composite Index:{' '}
              <strong style={{ color: 'var(--team-primary)' }}>
                <ScrambleText value={`${averagePercentile} / 100`} triggerKey={scrambleKey} />
              </strong>
            </span>
          </div>
        </FloatingTelemetryCard>

        {/* Paired 5-Axis Engineering Breakdown Panel */}
        <FloatingTelemetryCard
          tiltMaxDeg={1.4}
          enableReticle={false}
          className="lg:col-span-5"
          contentClassName="flex h-full flex-col justify-between p-6"
        >
          <div className="space-y-1 border-b border-white/10 pb-4">
            <p className="font-mono-tabular text-xs text-slate-400">
              5-AXIS PERCENTILE MATRIX
            </p>
            <h3 className="font-display text-2xl font-bold text-white">
              {activeDriverName}
            </h3>
          </div>

          <div className="my-4 divide-y divide-white/[0.06]">
            {metrics.map((metric, idx) => {
              const delta = metric.score - metric.threshold;
              const isHighlighted = hoveredIndex === idx;
              return (
                <div
                  key={metric.key}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className={`py-3.5 transition-colors first:pt-1 last:pb-1 ${
                    isHighlighted ? 'bg-white/[0.03] -mx-2 px-2 rounded-md' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-200">
                      {metric.label}
                    </span>
                    <div className="flex items-center gap-2.5 font-mono-tabular text-xs">
                      <span
                        className="text-[11px]"
                        style={{
                          color: delta >= 0 ? 'var(--team-accent)' : '#94A3B8',
                        }}
                      >
                        {delta >= 0 ? `+${delta}` : delta} vs {metric.threshold}
                      </span>
                      <span className="w-11 text-right font-bold text-white">
                        <ScrambleText value={`${metric.score}%`} triggerKey={scrambleKey} />
                      </span>
                    </div>
                  </div>

                  {/* Mini Bar with Championship Threshold Tick */}
                  <div className="relative mt-2 h-1.5 w-full rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${metric.score}%`,
                        backgroundColor: 'var(--team-primary)',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-[-2px] h-2.5 w-[1.5px] bg-slate-200/75"
                      style={{ left: `${metric.threshold}%` }}
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
                    {metric.context}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="border-t border-white/10 pt-3 font-mono-tabular text-[11px] text-slate-500">
            White tick marks indicate 2026 Championship Threshold percentile per axis.
          </div>
        </FloatingTelemetryCard>
      </div>
    </section>
  );
}
