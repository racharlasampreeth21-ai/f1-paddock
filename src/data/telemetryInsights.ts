export interface KpiXRayItem {
  label: string;
  value: string;
  detail: string;
}

export interface TeamTelemetryInsights {
  heroCallsign: string;
  heroXRayTitle: string;
  heroXRayDetail: string;
  heroXRayMetric: string;
  kpiXRay: [KpiXRayItem, KpiXRayItem, KpiXRayItem, KpiXRayItem];
  outlookXRayTag: string;
}

export interface DriverTelemetryInsight {
  radioTag: string;
  stintDelta: string;
  aeroNote: string;
  energyNote: string;
}

export const TEAM_TELEMETRY_INSIGHTS: Record<string, TeamTelemetryInsights> = {
  mercedes: {
    heroCallsign: 'BRACKLEY PIT WALL · STRAT MODE 4',
    heroXRayTitle: 'W17 MGU-K Harvest Benchmark: 94.8%',
    heroXRayDetail: 'Zero late-straight electrical clipping across power circuits · Brixworth thermal delta -4.2°C',
    heroXRayMetric: '+0.21s / lap',
    kpiXRay: [
      { label: 'Title Margin', value: '+34 pts', detail: 'Clinched Round 23 Qatar GP' },
      { label: 'Points / Round', value: '26.2', detail: 'Highest 2026 scoring rate' },
      { label: 'Win Conversion', value: '37.5%', detail: '9 victories across 24 starts' },
      { label: 'Double Podiums', value: '6', detail: '87.5% podium weekend hit rate' },
    ],
    outlookXRayTag: '2027 W18 Aero Weight Target: -2.4 kg',
  },
  ferrari: {
    heroCallsign: 'MARANELLO TELEMETRY · PLAN A+1',
    heroXRayTitle: 'SF-26 Mechanical Traction Peak: 5.24 G',
    heroXRayDetail: 'Fastest slow-corner exit acceleration on grid · Low-drag X-mode delta -0.09s at Monza',
    heroXRayMetric: '+0.14s / S2',
    kpiXRay: [
      { label: 'Gap to Lead', value: '-34 pts', detail: 'Title fight decided Round 23' },
      { label: 'Points / Round', value: '24.8', detail: '+136 pts vs 2025 campaign' },
      { label: 'Win Conversion', value: '29.2%', detail: '7 wins incl. Monza triumph' },
      { label: 'Double Podiums', value: '5', detail: '19 top-three finishes overall' },
    ],
    outlookXRayTag: '2027 Inverter Upgrade Target: +1.4% ERS',
  },
  mclaren: {
    heroCallsign: 'WOKING MISSION CONTROL · PAPAYA PACE',
    heroXRayTitle: 'MCL40 High-Speed Aero Load: 5.26 G',
    heroXRayDetail: 'Grid-best medium & high-speed cornering stability · Zero mechanical DNFs in 48 starts',
    heroXRayMetric: '100% Reliab.',
    kpiXRay: [
      { label: '2nd-Half Rank', value: 'P1 Pace', detail: 'Outscored grid post-Silverstone' },
      { label: 'Points / Round', value: '23.4', detail: 'Both cars top-5 in WDC' },
      { label: 'Late-Year Wins', value: '4 of 10', detail: 'Surged after Round 12 floor' },
      { label: 'Double Podiums', value: '5', detail: '75.0% podium weekend rate' },
    ],
    outlookXRayTag: '2027 MCL41 Wind-Tunnel Baseline Locked',
  },
  'red-bull': {
    heroCallsign: 'MILTON KEYNES OPS · DM01 WORKS FEED',
    heroXRayTitle: 'RB22 Front-End Bite Index: 5.25 G',
    heroXRayDetail: 'Debut Red Bull Ford hybrid logged 3 Grand Prix wins · High-altitude aero balance intact',
    heroXRayMetric: '-1.8% ERS Gap',
    kpiXRay: [
      { label: 'Works PU Debut', value: 'Top 4', detail: 'Clean first-year Ford synergy' },
      { label: 'Points / Round', value: '17.8', detail: '+16 pts over 2025 transition' },
      { label: 'Track Mastery', value: '3 Wins', detail: 'Suzuka · Zandvoort · Brazil' },
      { label: 'Rookie Podiums', value: '2', detail: 'Hadjar Austria & Mexico top-3' },
    ],
    outlookXRayTag: '2027 DM01-V2 Dyno Calibration Active',
  },
  'aston-martin': {
    heroCallsign: 'SILVERSTONE CAMPUS · HONDA WORKS LINK',
    heroXRayTitle: 'AMR26 Low-Speed Turn-In: Monaco Pole',
    heroXRayDetail: 'Honda RA626H drivability unlocked crisp kerb compliance · +130 pts YoY constructor surge',
    heroXRayMetric: '+130 pts YoY',
    kpiXRay: [
      { label: 'Midfield Lead', value: '+70 pts', detail: 'Clear P5 ahead of Williams' },
      { label: 'Points / Round', value: '9.1', detail: '2.48x 2025 points tally' },
      { label: 'Pole Positions', value: '1 Pole', detail: 'Alonso Monaco street masterclass' },
      { label: 'Podium Return', value: '3', detail: 'First podiums since 2023' },
    ],
    outlookXRayTag: '2027 RA627H Target: 343+ km/h Vmax',
  },
  williams: {
    heroCallsign: 'GROVE RACE SUPPORT · LOW-DRAG X-MODE',
    heroXRayTitle: 'FW48 Speed Trap Leader: 345.4 km/h',
    heroXRayDetail: 'Slipperiest straight-line aero profile on the 2026 grid · Best constructors finish since 2017',
    heroXRayMetric: '#1 Vmax Grid',
    kpiXRay: [
      { label: 'Top-6 Lock', value: '+44 pts', detail: 'Comfortable margin over Alpine' },
      { label: 'Points / Round', value: '6.2', detail: '+26 pts YoY trajectory gain' },
      { label: 'Fastest Laps', value: '1 FL', detail: 'Albon Monza race-pace record' },
      { label: 'Street Podium', value: 'P3 Baku', detail: 'Sainz dry-weather breakthrough' },
    ],
    outlookXRayTag: '2027 FW49 Medium-Speed Load Program',
  },
  alpine: {
    heroCallsign: 'ENSTONE PIT WALL · MERCEDES PU LINK',
    heroXRayTitle: 'A526 Straight-Line Gain: +6.8 km/h',
    heroXRayDetail: 'Customer Mercedes power erased Viry deficit · Surged back above 100 constructor points',
    heroXRayMetric: '+60 pts YoY',
    kpiXRay: [
      { label: 'YoY Climb', value: '+1 Pos', detail: 'P8 (2025) to P7 (2026)' },
      { label: 'Points / Round', value: '4.3', detail: '2.36x prior season output' },
      { label: 'Best Result', value: 'P5 x2', detail: 'Colapinto Austin & Sao Paulo' },
      { label: 'Q3 Entries', value: '17', detail: 'High-efficiency track strength' },
    ],
    outlookXRayTag: '2027 Tight Sidepod Thermal Packaging',
  },
  haas: {
    heroCallsign: 'BANBURY WALL · TGR CORRELATION FEED',
    heroXRayTitle: 'VF-26 Tyre Deg Control: Top-6 Stint Pace',
    heroXRayDetail: 'Toyota Gazoo Racing simulator cadence accelerated mid-season floor iterations',
    heroXRayMetric: '+12 pts YoY',
    kpiXRay: [
      { label: 'vs Racing Bulls', value: '+14 pts', detail: 'Secured P8 in tight midfield' },
      { label: 'Points / Round', value: '3.3', detail: 'Best tally since 2018 season' },
      { label: 'Quali Duel', value: '13-11', detail: 'Bearman edged Ocon on Saturdays' },
      { label: 'Top-8 Finishes', value: '11', detail: 'Consistent Sunday execution' },
    ],
    outlookXRayTag: '2027 Dirty-Air Active Aero Focus',
  },
  'racing-bulls': {
    heroCallsign: 'FAENZA TELEMETRY · DM01 DATA NODE',
    heroXRayTitle: 'VCARB 03 Street Agility: 4.97 G Peak',
    heroXRayDetail: 'High-mileage Red Bull Ford validation paired with standout 18-year-old rookie scoring',
    heroXRayMetric: '+12 pts YoY',
    kpiXRay: [
      { label: 'Gap to Haas', value: '-14 pts', detail: 'Within striking range for P8' },
      { label: 'Points / Round', value: '2.7', detail: '3rd consecutive YoY points rise' },
      { label: 'Best Finish', value: 'P6 CAN', detail: 'Lindblad wet-dry strategy drive' },
      { label: 'Q3 Starts', value: '9', detail: 'Lawson led street-circuit pace' },
    ],
    outlookXRayTag: '2027 Milton Keynes Aero Synergy Step',
  },
  audi: {
    heroCallsign: 'NEUBURG / HINWIL · AFR26 WORKS FEED',
    heroXRayTitle: 'R26 Works Debut: 89.9% ERS Baseline',
    heroXRayDetail: 'First-year factory hybrid reliability climbed 18% from Bahrain to Abu Dhabi',
    heroXRayMetric: '+16 pts YoY',
    kpiXRay: [
      { label: 'Ahead of Debut', value: '+24 pts', detail: 'Clear of Cadillac in P10' },
      { label: 'Points / Round', value: '1.6', detail: '9.5x 2024 Sauber baseline' },
      { label: 'Best Finish', value: 'P7 AUT', detail: 'Hülkenberg Spielberg breakthrough' },
      { label: 'Finish Rate', value: '87.5%', detail: 'Strong works PU durability' },
    ],
    outlookXRayTag: '2027 AFR27 Spec-2 Hybrid Arrival',
  },
  cadillac: {
    heroCallsign: 'FISHERS / SILVERSTONE · GM TELEMETRY',
    heroXRayTitle: 'MAC-26 Debut Reliability: 94% Finishes',
    heroXRayDetail: 'Cleanest expansion-team debut in modern era · Historic maiden points at Miami GP',
    heroXRayMetric: '94% Finish',
    kpiXRay: [
      { label: 'Inaugural Year', value: '11th', detail: 'Zero DNFs in opening 7 rounds' },
      { label: 'Points Scored', value: '14 pts', detail: 'Both veteran seats in points' },
      { label: 'Best Result', value: 'P8 MIA', detail: 'Pérez home-continent highlight' },
      { label: 'Q2 Appearances', value: '11', detail: 'Closed within 0.25s of Audi' },
    ],
    outlookXRayTag: '2027 MAC-27 Chassis Target: -4.5 kg',
  },
};

export const DRIVER_TELEMETRY_INSIGHTS: Record<string, DriverTelemetryInsight> = {
  'george-russell': {
    radioTag: 'PIT WALL CH-63 · STRAT 4',
    stintDelta: 'Race Pace Delta: -0.16s vs Grid Median',
    aeroNote: 'Active X-Mode Trigger: 98.4% optimal zone',
    energyNote: 'MGU-K Braking Regen: +1.3% over teammate',
  },
  'kimi-antonelli': {
    radioTag: 'PIT WALL CH-12 · MODE PUSH',
    stintDelta: 'Quali Peak Delta: +0.08s S1 Sector King',
    aeroNote: 'High-Speed Apex Min: +3.1 km/h at Imola',
    energyNote: 'Overtake Override Usage: 93.9% clean deploy',
  },
  'frederik-vesti': {
    radioTag: 'SIM LAB CH-42 · CORRELATION',
    stintDelta: 'Overnight Sim Gain: -0.14s setup unlock',
    aeroNote: 'FP1 Aero Rake Validation: 100% pass',
    energyNote: 'Harvest Map Baseline: 92.4% verified',
  },
  'charles-leclerc': {
    radioTag: 'SCUDERIA CH-16 · PLAN B',
    stintDelta: 'Single-Lap Edge: -0.19s Q3 Sector 2',
    aeroNote: 'Trail-Braking G-Peak: 5.24 G class top-3',
    energyNote: 'Battery SOC Floor: 14% optimal reserve',
  },
  'lewis-hamilton': {
    radioTag: 'SCUDERIA CH-44 · TYRE SAVE',
    stintDelta: 'Late-Stint Deg: -0.05s/lap thermal edge',
    aeroNote: 'Monza Low-Drag Trim: 342.4 km/h clean',
    energyNote: 'ERS Efficiency: 94.1% (Team Best)',
  },
  'antonio-giovinazzi': {
    radioTag: 'MARANELLO SIM CH-99 · DIL',
    stintDelta: 'Setup Correlation: 97.6% track match',
    aeroNote: 'Wet-Tyre Crossover Model Lead',
    energyNote: 'Brake-by-Wire Regen Calibration: 91.8%',
  },
  'lando-norris': {
    radioTag: 'WOKING CH-04 · SCENARIO 7',
    stintDelta: 'High-Speed Sweepers: 5.26 G Grid #1',
    aeroNote: 'Silverstone Floor Delta: -0.24s/lap',
    energyNote: 'Deployment Linearity: 94.2% efficiency',
  },
  'oscar-piastri': {
    radioTag: 'WOKING CH-81 · CLEAN AIR',
    stintDelta: 'Tyre Warm-Up: 1.2 laps faster on Hard',
    aeroNote: 'Medium-Speed Stability: 5.22 G peak',
    energyNote: 'Zero Electrical Derate Violations',
  },
  'pato-oward': {
    radioTag: 'WOKING CH-28 · FP1 PROG',
    stintDelta: 'Mexico FP1 Pace: +0.28s to Race Spec',
    aeroNote: 'High-Altitude Cooling Test Complete',
    energyNote: 'ERS Map Compliance: 92.0%',
  },
  'max-verstappen': {
    radioTag: 'RBR CH-03 · FAIL 84 OFF',
    stintDelta: 'Over-Performance Delta: -0.31s vs Teammate',
    aeroNote: 'Front-Axle Rotation Peak: 5.25 G',
    energyNote: 'Manual Harvest Override: 92.6% max pull',
  },
  'isack-hadjar': {
    radioTag: 'RBR CH-06 · TARGET PLUS 2',
    stintDelta: '2nd-Half Quali Step: -0.22s improvement',
    aeroNote: 'Medium-Corner Commitment: 5.14 G',
    energyNote: 'DM01 Harvest Adaptation: 91.5%',
  },
  'ayumu-iwasa': {
    radioTag: 'RBR SIM CH-40 · DYNO CORR',
    stintDelta: 'Suzuka FP1 Baseline: 339.4 km/h',
    aeroNote: 'Active Wing Stall Correlation Verified',
    energyNote: 'DM01 Low-Fuel Deploy: 90.4%',
  },
  'fernando-alonso': {
    radioTag: 'AMR CH-14 · MAGIC MODE',
    stintDelta: 'Monaco Q3 S2: Fastest Sector of Weekend',
    aeroNote: 'Low-Speed Kerb Compliance: 5.16 G',
    energyNote: 'Honda RA626H Harvest Craft: 92.9%',
  },
  'lance-stroll': {
    radioTag: 'AMR CH-18 · WET PACE',
    stintDelta: 'Lap-1 Overtake Gain: +1.4 positions avg',
    aeroNote: 'Straight-Line Drag Delta: 339.8 km/h',
    energyNote: 'Race-Stint SOC Stability: 91.2%',
  },
  'felipe-drugovich': {
    radioTag: 'AMR SIM CH-34 · WIND TUNNEL',
    stintDelta: 'Campus Sim Correlation: 98.1% index',
    aeroNote: 'Front-Flap Actuator Test Driver',
    energyNote: 'Honda Regen Profile: 90.5%',
  },
  'carlos-sainz': {
    radioTag: 'GROVE CH-55 · SMOOTH OPS',
    stintDelta: 'Baku Speed Trap: 345.4 km/h Grid #1',
    aeroNote: 'X-Mode Straight Efficiency: Benchmark',
    energyNote: 'Strategy-Led ERS Saving: 93.5%',
  },
  'alex-albon': {
    radioTag: 'GROVE CH-23 · LOW DRAG',
    stintDelta: 'Monza Race Fastest Lap: 1:19.412',
    aeroNote: 'Slipstream Efficiency: 345.1 km/h avg',
    energyNote: 'Defensive Override Deploy: 93.1%',
  },
  'luke-browning': {
    radioTag: 'GROVE CH-46 · ACADEMY FP1',
    stintDelta: 'Silverstone FP1 Delta: -0.11s to Target',
    aeroNote: 'FW48 Floor Rake Mapping Verified',
    energyNote: 'Mercedes PU Sim Profile: 91.6%',
  },
  'pierre-gasly': {
    radioTag: 'ENSTONE CH-10 · MODE 5',
    stintDelta: 'Points Finish Rate: 58.3% (14 of 24)',
    aeroNote: 'Mercedes PU Top Speed: +6.9 km/h YoY',
    energyNote: 'Clean Harvest Window: 92.8%',
  },
  'franco-colapinto': {
    radioTag: 'ENSTONE CH-43 · PUSH NOW',
    stintDelta: 'Americas Swing: P5 Austin · P5 Brazil',
    aeroNote: 'Late-Braking Entry Confidence: 4.95 G',
    energyNote: 'Overtake Override Efficiency: 92.1%',
  },
  'paul-aron': {
    radioTag: 'ENSTONE CH-61 · RESERVE',
    stintDelta: 'Simulator Race-Trim Delta: -0.09s',
    aeroNote: 'A526 Rear-Wing Drag Calibration',
    energyNote: 'Harvest Recovery Mapping: 91.0%',
  },
  'esteban-ocon': {
    radioTag: 'HAAS CH-31 · LONG STINT',
    stintDelta: 'Tyre Life Extension: +4 laps on Medium',
    aeroNote: 'Dirty-Air Stability: 4.96 G',
    energyNote: 'Ferrari 067/6 Regen: 92.0%',
  },
  'oliver-bearman': {
    radioTag: 'HAAS CH-87 · QUALI TRIM',
    stintDelta: 'Quali Head-to-Head: 13-11 Ahead',
    aeroNote: 'Jeddah High-Speed Load: 4.98 G',
    energyNote: 'Peak Q3 Battery Deploy: 91.7%',
  },
  'ryo-hirakawa': {
    radioTag: 'HAAS CH-50 · TGR LINK',
    stintDelta: 'Suzuka FP1 Programme: 29 clean laps',
    aeroNote: 'Toyota CFD Correlation Benchmark',
    energyNote: 'Harvest Calibration: 90.6%',
  },
  'liam-lawson': {
    radioTag: 'VCARB CH-30 · STREET SPEC',
    stintDelta: 'Street-Circuit Quali: 6 Q3 Starts',
    aeroNote: 'Chicane Direction Change: 4.97 G',
    energyNote: 'DM01 Deployment Control: 91.2%',
  },
  'arvid-lindblad': {
    radioTag: 'VCARB CH-41 · ROOKIE DATA',
    stintDelta: 'Breakthrough Canada P6: Zero Mistakes',
    aeroNote: 'Straight-Line Speed: 340.6 km/h',
    energyNote: 'Energy Management Curve: 90.8%',
  },
  'nico-hulkenberg': {
    radioTag: 'AUDI CH-27 · WORKS LEAD',
    stintDelta: 'Maiden Audi Points: Bahrain & Spielberg',
    aeroNote: 'Consistent Quali Extraction: 4.91 G',
    energyNote: 'AFR26 Regen Feedback Lead: 89.6%',
  },
  'gabriel-bortoleto': {
    radioTag: 'AUDI CH-05 · FUTURE SPEC',
    stintDelta: '2nd-Half Quali Gap: -0.06s to Veteran',
    aeroNote: 'High-Speed Balance: 4.93 G',
    energyNote: 'AFR26 Efficiency Best: 89.9%',
  },
  'sergio-perez': {
    radioTag: 'CADILLAC CH-11 · GM FIRST',
    stintDelta: 'Historic Points: P8 Miami · P9 Mexico',
    aeroNote: 'Tyre Management Benchmark: 4.86 G',
    energyNote: 'Customer Ferrari Regen: 90.4%',
  },
  'valtteri-bottas': {
    radioTag: 'CADILLAC CH-77 · DEV FEED',
    stintDelta: '95.8% Race Classification Rate',
    aeroNote: 'Silverstone-Charlotte Correlation: 4.88 G',
    energyNote: 'Clean Harvest Consistency: 90.8%',
  },
  'colton-herta': {
    radioTag: 'CADILLAC CH-26 · FP1 TEST',
    stintDelta: 'COTA FP1 Run: 337.9 km/h clean',
    aeroNote: 'MAC-27 Baseline Aero Evaluation',
    energyNote: 'ERS Override Trial: 89.7%',
  },
};
