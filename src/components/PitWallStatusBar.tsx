import { useEffect, useMemo, useState } from 'react';
import { Radio, Swords } from 'lucide-react';
import { ScrambleText } from './ScrambleText';
import {
  TEAM_TACTICAL_PROFILES,
  TRACK_STATUS_PRESETS,
  type TrackStatusId,
} from '../data/tacticalTelemetry';
import type { Team } from '../types/f1';

interface PitWallStatusBarProps {
  selectedTeam: Team;
  activeSeason: number;
  trackStatus: TrackStatusId;
  onTrackStatusChange: (status: TrackStatusId) => void;
  battleModeOpen: boolean;
  onToggleBattleMode: () => void;
}

const WAVEFORM_BARS = [
  { height: 14, delayMs: 0, durationMs: 780 },
  { height: 20, delayMs: 140, durationMs: 920 },
  { height: 12, delayMs: 280, durationMs: 680 },
  { height: 22, delayMs: 90, durationMs: 860 },
  { height: 16, delayMs: 360, durationMs: 740 },
  { height: 24, delayMs: 200, durationMs: 960 },
  { height: 13, delayMs: 420, durationMs: 720 },
  { height: 19, delayMs: 110, durationMs: 840 },
  { height: 15, delayMs: 310, durationMs: 800 },
  { height: 11, delayMs: 490, durationMs: 700 },
];

export function PitWallStatusBar({
  selectedTeam,
  activeSeason,
  trackStatus,
  onTrackStatusChange,
  battleModeOpen,
  onToggleBattleMode,
}: PitWallStatusBarProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [radioMuted, setRadioMuted] = useState(false);

  const profile =
    TEAM_TACTICAL_PROFILES[selectedTeam.id] ?? TEAM_TACTICAL_PROFILES.mercedes;

  const radioQueue = useMemo(() => {
    const seasonPrefix =
      activeSeason !== 2026 ? [`ARCHIVE ${activeSeason} // TELEMETRY REPLAY`] : [];
    return [...seasonPrefix, ...profile.radioMessages];
  }, [activeSeason, profile.radioMessages]);

  // Reset radio message index cleanly when team or active season changes
  useEffect(() => {
    setMessageIndex(0);
  }, [selectedTeam.id, activeSeason]);

  // Cycle pit-wall race engineer callouts smoothly every 4.2s when active
  useEffect(() => {
    if (radioMuted) return;
    const timer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % radioQueue.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [radioMuted, radioQueue.length]);

  const currentMessage = radioQueue[messageIndex % radioQueue.length] ?? radioQueue[0];

  return (
    <div className="border-t border-white/[0.07] bg-[#06080C]/90">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-6 py-2">
        {/* Left: Interactive Track Status Mode Controls */}
        <div
          role="group"
          aria-label="Track status mode"
          className="flex flex-wrap items-center gap-1.5"
        >
          {TRACK_STATUS_PRESETS.map((preset) => {
            const isActive = preset.id === trackStatus;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onTrackStatusChange(preset.id)}
                aria-pressed={isActive}
                title={preset.surfaceNote}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tabular text-[11px] font-semibold tracking-wide cursor-pointer whitespace-nowrap shrink-0 team-transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--team-primary)] ${
                  isActive
                    ? 'text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
                style={
                  isActive
                    ? {
                        borderColor: preset.accentHex,
                        backgroundColor: `color-mix(in srgb, ${preset.accentHex} 16%, rgba(12, 16, 24, 0.92))`,
                        boxShadow: `0 0 14px -4px ${preset.accentHex}`,
                      }
                    : undefined
                }
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: preset.accentHex,
                    opacity: isActive ? 1 : 0.45,
                  }}
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center: Live Pit-Wall Audio Waveform Visualizer & Cycling Radio Message */}
        <div className="flex min-w-0 flex-1 items-center justify-start gap-3 lg:justify-center">
          <button
            type="button"
            onClick={() => setRadioMuted((prev) => !prev)}
            aria-pressed={!radioMuted}
            aria-label={radioMuted ? 'Resume pit-wall radio feed' : 'Pause pit-wall radio feed'}
            className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 hover:border-white/20 cursor-pointer shrink-0 team-transition"
          >
            <Radio
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: radioMuted ? '#64748B' : 'var(--team-primary)' }}
            />
            {/* SVG/CSS GPU-Accelerated Audio Waveform Bars */}
            <span
              aria-hidden="true"
              className="flex h-4 items-end gap-[2px]"
            >
              {WAVEFORM_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className={radioMuted ? 'w-[2px] rounded-full opacity-35' : 'radio-wave-bar w-[2px] rounded-full'}
                  style={{
                    height: `${Math.round((bar.height / 24) * 16)}px`,
                    backgroundColor: 'var(--team-primary)',
                    animationDelay: `${bar.delayMs}ms`,
                    animationDuration: `${bar.durationMs}ms`,
                  }}
                />
              ))}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMessageIndex((prev) => (prev + 1) % radioQueue.length)}
            title="Click to cycle next race-engineer callout"
            className="group flex min-w-0 items-center gap-2 text-left cursor-pointer"
          >
            <span
              className="font-mono-tabular hidden text-[11px] font-semibold sm:inline whitespace-nowrap shrink-0"
              style={{ color: 'var(--team-accent)' }}
            >
              {selectedTeam.shortName.toUpperCase()} RADIO
            </span>
            <span className="font-mono-tabular truncate text-xs font-medium text-slate-200 group-hover:text-white transition-colors">
              <ScrambleText
                value={currentMessage}
                triggerKey={`${selectedTeam.id}-${activeSeason}-${messageIndex}`}
                durationMs={150}
              />
            </span>
          </button>
        </div>

        {/* Right: Prominent BATTLE MODE Toggle Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleBattleMode}
            aria-pressed={battleModeOpen}
            className={`flex items-center gap-2 rounded-md border px-3.5 py-1.5 font-mono-tabular text-xs font-bold tracking-wider cursor-pointer whitespace-nowrap shrink-0 team-transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--team-primary)] ${
              battleModeOpen
                ? 'text-black'
                : 'border-[var(--team-primary)] bg-[var(--team-badge-bg)] text-white hover:brightness-110'
            }`}
            style={
              battleModeOpen
                ? {
                    backgroundColor: 'var(--team-primary)',
                    borderColor: 'var(--team-primary)',
                    boxShadow: '0 0 22px -4px var(--team-primary)',
                  }
                : {
                    boxShadow: '0 0 18px -6px var(--team-glow)',
                  }
            }
          >
            <Swords className="h-3.5 w-3.5 shrink-0" />
            <span>{battleModeOpen ? 'EXIT BATTLE MODE' : 'BATTLE MODE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
