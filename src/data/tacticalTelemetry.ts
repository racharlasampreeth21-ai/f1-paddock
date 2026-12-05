import type { Driver, ProjectedTrajectory, Team } from '../types/f1';

export type TrackStatusId = 'green' | 'yellow' | 'wet' | 'night';

export interface TrackStatusPreset {
  id: TrackStatusId;
  label: string;
  accentHex: string;
  ambientRgba: string;
  gridLineRgba: string;
  gridMajorRgba: string;
  surfaceNote: string;
}

export const TRACK_STATUS_PRESETS: TrackStatusPreset[] = [
  {
    id: 'green',
    label: 'GREEN FLAG',
    accentHex: '#22C55E',
    ambientRgba: 'rgba(34, 197, 94, 0.07)',
    gridLineRgba: 'rgba(255, 255, 255, 0.032)',
    gridMajorRgba: 'rgba(255, 255, 255, 0.056)',
    surfaceNote: 'Track Clear · Optimal Grip',
  },
  {
    id: 'yellow',
    label: 'YELLOW SECTOR',
    accentHex: '#EAB308',
    ambientRgba: 'rgba(234, 179, 8, 0.11)',
    gridLineRgba: 'rgba(234, 179, 8, 0.048)',
    gridMajorRgba: 'rgba(234, 179, 8, 0.085)',
    surfaceNote: 'Sector 2 Caution · Delta Positive',
  },
  {
    id: 'wet',
    label: 'WET TRACK',
    accentHex: '#38BDF8',
    ambientRgba: 'rgba(56, 189, 248, 0.11)',
    gridLineRgba: 'rgba(56, 189, 248, 0.046)',
    gridMajorRgba: 'rgba(56, 189, 248, 0.085)',
    surfaceNote: 'Intermediates Active · Crossover Watch',
  },
  {
    id: 'night',
    label: 'NIGHT RACE',
    accentHex: '#A78BFA',
    ambientRgba: 'rgba(99, 102, 241, 0.10)',
    gridLineRgba: 'rgba(148, 163, 184, 0.025)',
    gridMajorRgba: 'rgba(226, 232, 240, 0.068)',
    surfaceNote: 'Floodlit Track · Falling Asphalt Temp',
  },
];

export type RadarMetricKey =
  | 'qualifyingPace'
  | 'raceConsistency'
  | 'tireManagement'
  | 'pitStopEfficiency'
  | 'nextSeasonProjection';

export interface RadarAxisMetric {
  key: RadarMetricKey;
  label: string;
  shortLabel: string;
  score: number; // 0-100 percentile
  threshold: number; // Championship threshold reference (0-100)
  context: string;
}

export interface TeamTacticalProfile {
  radar: RadarAxisMetric[];
  radioMessages: string[];
}

export const CHAMPIONSHIP_THRESHOLD: Record<RadarMetricKey, number> = {
  qualifyingPace: 88,
  raceConsistency: 90,
  tireManagement: 87,
  pitStopEfficiency: 88,
  nextSeasonProjection: 89,
};

export const TEAM_TACTICAL_PROFILES: Record<string, TeamTacticalProfile> = {
  mercedes: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 94,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: '10 pole positions powered by class-leading M17 Q3 electrical deployment.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 96,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '21 podiums and highest points-per-round rate (26.2) across 24 Grands Prix.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 92,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Low rear-axle thermal degradation enabled aggressive one-stop conversions.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 91,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: '2.18s median stationary time with clean double-stack execution in Qatar.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 95,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Defending title favorite with mature Brixworth PU and stable Russell–Antonelli duo.',
      },
    ],
    radioMessages: [
      'BOX BOX // STRAT MODE 4',
      'MGU-K HARVEST OPTIMAL // ZERO CLIP',
      'X-MODE ENABLED // PUSH NOW',
      'TYRE TEMPS OPTIMAL // TARGET PLUS 2',
    ],
  },
  ferrari: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 93,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: '7 poles led by Leclerc’s unmatched rotation through slow-speed complexes.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 91,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '19 podiums and 7 victories kept the Constructors fight alive until Round 23.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 94,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'SF-26 traction control preserved Medium & Hard stints in high ambient heat.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 93,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Top-two pit crew reliability under Fred Vasseur with 2.11s peak stops.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 94,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Winter inverter upgrade targets the final 34-point margin to Mercedes.',
      },
    ],
    radioMessages: [
      'PLAN A PLUS ONE // BOX THIS LAP',
      'TYRE TEMPS OPTIMAL // PUSH SECTOR 2',
      'DRS ENABLED // OVERTAKE AVAILABLE',
      'BATTERY SOC 92% // MODE K1',
    ],
  },
  mclaren: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 90,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Post-Silverstone upgrade vaulted MCL40 onto the front row across high-speed tracks.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 93,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: 'Zero mechanical DNFs across 48 race starts with both drivers top-5 in WDC.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 91,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Class-leading 5.26 G high-speed balance prevented front-left graining.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 95,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Benchmark 2.04s pit-lane turnaround led the 2026 fastest-stop standings.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 93,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Fastest second-half development trajectory puts Woking firmly in 2027 title contention.',
      },
    ],
    radioMessages: [
      'SCENARIO 7 // FULL DEPLOYMENT',
      'DRS ENABLED // PUSH NOW',
      'UNDERCUT WINDOW OPEN // BOX BOX',
      'HIGH-SPEED BALANCE NOMINAL // KEEP PUSHING',
    ],
  },
  'red-bull': {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 86,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Verstappen extracted front-row pace at high-downforce venues despite debut PU deficit.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 84,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '428 points and 3 wins in debut season of in-house Red Bull Ford Powertrains.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 85,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Sharp front-end rotation excelled in cool European & wet Interlagos conditions.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 96,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Still the gold standard of F1 pit operations with sub-2.0s peak stops.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 88,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'DM01 Version 2 harvesting update targets return to regular victory contention.',
      },
    ],
    radioMessages: [
      'FAIL 84 OFF // TORQUE MAP 6',
      'BOX BOX // SOFT TYRE COVER',
      'OVERTAKE MODE READY // STRAIGHT 3',
      'FRONT WING PLUS TWO CLICKS // CONFIRMED',
    ],
  },
  'aston-martin': {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 80,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Monaco pole position showcased AMR26 mechanical agility and Honda low-end torque.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 79,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: 'Clear P5 constructor finish (+70 pts over Williams) with three Alonso podiums.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 81,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Predictable kerb riding kept rear surface temperatures stable on street circuits.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 82,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Clean midfield pit execution averaged 2.38s stationary time across 24 rounds.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 87,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Full wind-tunnel cycle plus works Honda RA627H step targets top-four breakthrough.',
      },
    ],
    radioMessages: [
      'HONDA MODE 3 // EXIT TRACTION MAX',
      'TYRE TEMPS OPTIMAL // EXTEND FIVE LAPS',
      'DRS ENABLED // PUSH NOW',
      'SILVERSTONE CALL // COVER UNDERCUT',
    ],
  },
  williams: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 76,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Grid-leading 345.4 km/h speed traps dominated power circuits like Monza and Baku.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 78,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '148 points and Baku podium marked Grove’s strongest season since 2017.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 74,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Low-drag trim occasionally worked front tires hard in long-radius medium corners.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 80,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Upgraded Grove pit hardware eliminated prior-year wheel-nut delays.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 81,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Sainz–Albon continuity paired with added FW49 downforce targets P5 duel.',
      },
    ],
    radioMessages: [
      'X-MODE LOW DRAG // MAX VMAX',
      'BOX BOX // PROTECT TRACK POSITION',
      'SLIPSTREAM DELTA +9 KM/H // SEND IT',
      'SMOOTH OPERATION // MANAGE FRONTS',
    ],
  },
  alpine: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 72,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Mercedes customer PU unlocked 17 Q3 appearances after years of horsepower deficit.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 73,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '104 points more than doubled Enstone’s 2025 total with steady Gasly scoring.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 71,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Balanced medium-speed stints offset slight traction slip exiting tight hairpins.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 77,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: '2.49s median pit stops with clean wet-weather crossover calls.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 76,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Tighter 2027 cooling packaging around Mercedes PU unlocks aero headroom.',
      },
    ],
    radioMessages: [
      'STRAT MODE 5 // STRAIGHT DEPLOY',
      'DRS ENABLED // PUSH NOW',
      'BOX BOX // SWITCH TO HARDS',
      'REAR TYRE TEMPS STABLE // HOLD GAP',
    ],
  },
  haas: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 70,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Bearman’s single-lap speed delivered regular Q2/Q3 breakthroughs on Ferrari power.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 71,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '78 points marked Banbury’s highest championship tally since 2018.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 75,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Strong Sunday tyre conservation underpinned 11 top-eight race finishes.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 74,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Disciplined operational calls under Ayao Komatsu cut pit-lane errors.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 74,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Expanded Toyota Gazoo Racing CFD support accelerates VF-27 upgrade cadence.',
      },
    ],
    radioMessages: [
      'LONG STINT TARGET // PROTECT REARS',
      'BOX BOX // CLEAR AIR EXIT',
      'TYRE TEMPS OPTIMAL // STAY OUT',
      'OVERTAKE READY // DEPLOY TURN 1',
    ],
  },
  'racing-bulls': {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 68,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: '9 Q3 starts highlighted VCARB 03 agility on tight street-circuit layouts.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 67,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '64 points marked Faenza’s third consecutive year-over-year scoring gain.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 66,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Occasional cold-track warm-up lag balanced by crisp medium-stint control.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 79,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Sharp 2.41s pit-crew execution inherited Red Bull group training standards.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 72,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'DM01 Version 2 power gains and Lindblad sophomore growth point upward.',
      },
    ],
    radioMessages: [
      'STREET SPEC MAP // BRAKE MIGRATION +1',
      'BOX BOX // UNDERCUT HAAS',
      'DRS ENABLED // PUSH NOW',
      'HARVEST COMPLETE // FULL DEPLOY',
    ],
  },
  audi: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 60,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'First-year AFR26 hybrid unit trailed front-runners on straight-line Q3 peak.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 63,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '38 points and 87.5% finish rate established a solid Neuburg works baseline.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 64,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Hülkenberg’s racecraft maximized long hard-tyre stints for points in Bahrain & Austria.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 76,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Jonathan Wheatley overhauled Hinwil pit-wall cadence and wheel-gun hardware.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 70,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Spec-2 Neuburg hybrid and Bicester aero outpost aim squarely at midfield climb.',
      },
    ],
    radioMessages: [
      'AFR26 DATA CAPTURE // MAP CHARLIE',
      'BOX BOX // PIT CREW READY',
      'TYRE TEMPS OPTIMAL // HOLD DELTA',
      'REGEN TARGET +2% // TURN 4 BRAKING',
    ],
  },
  cadillac: {
    radar: [
      {
        key: 'qualifyingPace',
        label: 'Qualifying Pace',
        shortLabel: 'Qualifying',
        score: 56,
        threshold: CHAMPIONSHIP_THRESHOLD.qualifyingPace,
        context: 'Conservative debut chassis mass limited single-lap peak, yet logged 11 Q2 slots.',
      },
      {
        key: 'raceConsistency',
        label: 'Race Consistency',
        shortLabel: 'Consistency',
        score: 62,
        threshold: CHAMPIONSHIP_THRESHOLD.raceConsistency,
        context: '94% classification reliability and 14 debut points outperformed expansion forecasts.',
      },
      {
        key: 'tireManagement',
        label: 'Tire Management',
        shortLabel: 'Tire Mgmt',
        score: 65,
        threshold: CHAMPIONSHIP_THRESHOLD.tireManagement,
        context: 'Pérez and Bottas extracted clean stint longevity to capitalize on attrition.',
      },
      {
        key: 'pitStopEfficiency',
        label: 'Pit Stop Efficiency',
        shortLabel: 'Pit Stops',
        score: 72,
        threshold: CHAMPIONSHIP_THRESHOLD.pitStopEfficiency,
        context: 'Veteran crew operations delivered mistake-free stops from Round 1 onward.',
      },
      {
        key: 'nextSeasonProjection',
        label: 'Next-Season Projection',
        shortLabel: '2027 Outlook',
        score: 66,
        threshold: CHAMPIONSHIP_THRESHOLD.nextSeasonProjection,
        context: 'Trimming 4.5 kg on the clean-sheet MAC-27 unlocks meaningful lap-time jump.',
      },
    ],
    radioMessages: [
      'GM TELEMETRY NOMINAL // KEEP CLEAN',
      'BOX BOX // TYRE CHANGE CONFIRMED',
      'TYRE TEMPS OPTIMAL // STAY ON DELTA',
      'DRS ENABLED // ATTACK AUDI AHEAD',
    ],
  },
};

const TRAJECTORY_BASE_PROJECTION: Record<ProjectedTrajectory, number> = {
  'title-contender': 93,
  'podium-chaser': 86,
  'midfield-push': 75,
  rebuild: 66,
};

export interface DriverBattleMetrics {
  qualifyingPace: number;
  currentSeasonPoints: number;
  raceWins: number;
  nextSeasonProjection: number;
}

export function computeDriverBattleMetrics(driver: Driver, team: Team): DriverBattleMetrics {
  const teamProfile = TEAM_TACTICAL_PROFILES[team.id] ?? TEAM_TACTICAL_PROFILES.mercedes;
  const teamQuali = teamProfile.radar.find((r) => r.key === 'qualifyingPace')?.score ?? 75;

  // Deterministic tactical qualifying index (0-100) blending team aero, driver poles, cornering G & top speed
  const poleBonus = Math.min(7, driver.poles * 1.4);
  const telemetryBonus =
    (driver.telemetryAverages.corneringG - 5.0) * 14 +
    (driver.telemetryAverages.topSpeedKmh - 341) * 0.65;
  const roleOffset = driver.role === 'primary' ? 0 : -8;
  const qualifyingPace = Math.round(
    Math.min(99, Math.max(52, teamQuali + poleBonus + telemetryBonus + roleOffset)),
  );

  // Next-season projection index (0-100) blending 2027 constructor trajectory & driver 2026 momentum
  const baseProj = TRAJECTORY_BASE_PROJECTION[team.nextSeasonOutlook.projectedTrajectory];
  const formBonus = Math.min(6, driver.points / 65) + Math.min(3, driver.podiums * 0.35);
  const reservePenalty = driver.role === 'primary' ? 0 : -11;
  const nextSeasonProjection = Math.round(
    Math.min(98, Math.max(50, baseProj + formBonus + reservePenalty - 2)),
  );

  return {
    qualifyingPace,
    currentSeasonPoints: driver.points,
    raceWins: driver.wins,
    nextSeasonProjection,
  };
}

export function computeDriverRadarProfile(driver: Driver, team: Team): RadarAxisMetric[] {
  const teamProfile = TEAM_TACTICAL_PROFILES[team.id] ?? TEAM_TACTICAL_PROFILES.mercedes;
  const battle = computeDriverBattleMetrics(driver, team);

  return teamProfile.radar.map((axis) => {
    if (axis.key === 'qualifyingPace') {
      return {
        ...axis,
        score: battle.qualifyingPace,
        context: `${driver.name} (${driver.poles} poles, ${driver.telemetryAverages.topSpeedKmh.toFixed(1)} km/h avg peak).`,
      };
    }
    if (axis.key === 'raceConsistency') {
      const delta = driver.role === 'primary' ? Math.round((driver.points / Math.max(1, team.currentSeasonSummary.points) - 0.5) * 12) : -10;
      const score = Math.min(98, Math.max(50, axis.score + delta));
      return {
        ...axis,
        score,
        context: `${driver.points} pts · ${driver.wins} wins · ${driver.podiums} podiums across 2026 campaign.`,
      };
    }
    if (axis.key === 'tireManagement') {
      const ersBonus = Math.round((driver.telemetryAverages.ersEfficiencyPct - 92) * 1.4);
      const score = Math.min(98, Math.max(52, axis.score + ersBonus));
      return {
        ...axis,
        score,
        context: `${driver.telemetryAverages.ersEfficiencyPct.toFixed(1)}% ERS efficiency & ${driver.telemetryAverages.corneringG.toFixed(2)} G load balance.`,
      };
    }
    if (axis.key === 'nextSeasonProjection') {
      return {
        ...axis,
        score: battle.nextSeasonProjection,
        context: `2027 ${team.shortName} projection factoring ${driver.name}'s current regulation curve.`,
      };
    }
    return axis;
  });
}
