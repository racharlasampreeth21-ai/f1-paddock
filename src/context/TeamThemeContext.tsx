import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { DEFAULT_TEAM_ID, F1_TEAMS_2026, F1_TEAMS_BY_ID } from '../data/f1Teams';
import type { Team } from '../types/f1';

export interface TeamThemeContextValue {
  teams: Team[];
  selectedTeamId: string;
  selectedTeam: Team;
  setSelectedTeamId: (teamId: string) => void;
  teamCssVars: CSSProperties;
}

const TeamThemeContext = createContext<TeamThemeContextValue | null>(null);

interface TeamThemeProviderProps {
  initialTeamId?: string;
  children: ReactNode;
}

export function TeamThemeProvider({
  initialTeamId = DEFAULT_TEAM_ID,
  children,
}: TeamThemeProviderProps) {
  const [selectedTeamId, setSelectedTeamIdState] = useState<string>(() =>
    F1_TEAMS_BY_ID[initialTeamId] ? initialTeamId : DEFAULT_TEAM_ID,
  );

  const selectedTeam = useMemo<Team>(
    () => F1_TEAMS_BY_ID[selectedTeamId] ?? F1_TEAMS_2026[0],
    [selectedTeamId],
  );

  const setSelectedTeamId = useCallback((teamId: string) => {
    if (F1_TEAMS_BY_ID[teamId]) {
      setSelectedTeamIdState(teamId);
    }
  }, []);

  const teamCssVars = useMemo<CSSProperties>(
    () =>
      ({
        '--team-primary': selectedTeam.theme.primaryHex,
        '--team-secondary': selectedTeam.theme.secondaryHex,
        '--team-accent': selectedTeam.theme.accentHex,
        '--team-glow': selectedTeam.theme.glowRgba,
        '--team-badge-bg': selectedTeam.theme.badgeBg,
      }) as CSSProperties,
    [selectedTeam],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--team-primary', selectedTeam.theme.primaryHex);
    root.style.setProperty('--team-secondary', selectedTeam.theme.secondaryHex);
    root.style.setProperty('--team-accent', selectedTeam.theme.accentHex);
    root.style.setProperty('--team-glow', selectedTeam.theme.glowRgba);
    root.style.setProperty('--team-badge-bg', selectedTeam.theme.badgeBg);
    root.dataset.team = selectedTeam.id;
  }, [selectedTeam]);

  const value = useMemo<TeamThemeContextValue>(
    () => ({
      teams: F1_TEAMS_2026,
      selectedTeamId: selectedTeam.id,
      selectedTeam,
      setSelectedTeamId,
      teamCssVars,
    }),
    [selectedTeam, setSelectedTeamId, teamCssVars],
  );

  return (
    <TeamThemeContext.Provider value={value}>
      <div
        style={teamCssVars}
        data-team={selectedTeam.id}
        className="telemetry-grid-canvas min-h-screen text-[#F1F5F9] team-transition"
      >
        {children}
      </div>
    </TeamThemeContext.Provider>
  );
}

export function useTeamTheme(): TeamThemeContextValue {
  const context = useContext(TeamThemeContext);
  if (!context) {
    throw new Error('useTeamTheme must be used within a TeamThemeProvider');
  }
  return context;
}
