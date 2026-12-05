export type DriverRole = 'primary' | 'reserve' | 'mid-season';

export type ProjectedTrajectory =
  | 'title-contender'
  | 'podium-chaser'
  | 'midfield-push'
  | 'rebuild';

export interface DriverTelemetryAverages {
  topSpeedKmh: number;
  corneringG: number;
  ersEfficiencyPct: number;
}

export interface Driver {
  id: string;
  name: string;
  code: string;
  nationality: string;
  number: number;
  teamId: string;
  role: DriverRole;
  portraitUrl?: string;
  wikiTitle?: string;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  telemetryAverages: DriverTelemetryAverages;
}

export interface SeasonStanding {
  season: number;
  /** Constructor championship finish (1–11). Use 0 for pre-entry seasons before grid debut. */
  constructorPosition: number;
  points: number;
  wins: number;
  podiums: number;
  notes: string;
}

export interface NextSeasonOutlook {
  targetSeason: number;
  confirmedLineup: string[];
  keyFocusAreas: string[];
  projectedTrajectory: ProjectedTrajectory;
  outlookSummary: string;
}

export interface TeamTheme {
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  glowRgba: string;
  badgeBg: string;
}

export interface CurrentSeasonSummary {
  wins: number;
  podiums: number;
  points: number;
  constructorRank: number;
  highlights: string[];
}

export type LogoTreatment = 'invert-dark' | 'light-plate' | 'native';

export interface Team {
  id: string;
  name: string;
  shortName: string;
  base: string;
  powerUnit: string;
  chassis: string;
  teamPrincipal: string;
  theme: TeamTheme;
  logoSvg: string;
  logoUrl?: string;
  logoTreatment?: LogoTreatment;
  drivers: Driver[];
  currentSeasonSummary: CurrentSeasonSummary;
  historicalStandings: SeasonStanding[];
  nextSeasonOutlook: NextSeasonOutlook;
}
