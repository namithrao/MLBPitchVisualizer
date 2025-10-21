export interface Team {
  id: number;
  teamId: number;
  name: string;
  abbreviation?: string;
}

export interface Player {
  id: number;
  playerId: number;
  fullName: string;
  teamId?: number;
  position?: string;
}

export interface Game {
  id: number;
  gamePk: number;
  gameDate: string;
  homeTeam?: Team;
  awayTeam?: Team;
  status?: string;
  abstractGameCode?: string;
}

export interface PitchCoordinates {
  pX: number | null;
  pZ: number | null;
  pfxX: number | null;
  pfxZ: number | null;
}

export interface PitchVelocity {
  startSpeed: number | null;
  endSpeed: number | null;
}

export interface PitchSpin {
  rate: number | null;
  direction: number | null;
}

export interface PitchBreak {
  angle: number | null;
  length: number | null;
}

export interface PitchAcceleration {
  aX: number | null;
  aY: number | null;
  aZ: number | null;
}

export interface HitData {
  launchSpeed: number | null;
  launchAngle: number | null;
}

export interface PitchResult {
  description: string | null;
  type: string | null;
  eventType: string | null;
}

export interface Count {
  balls: number;
  strikes: number;
}

export interface Pitch {
  id: number;
  gamePk: number;
  playId: string;
  pitcher: Player | null;
  batter: Player | null;
  pitchType: string;
  pitchNumber: number;
  inning: number;
  coordinates: PitchCoordinates;
  velocity: PitchVelocity;
  spin: PitchSpin;
  break: PitchBreak;
  acceleration: PitchAcceleration;
  hitData: HitData;
  result: PitchResult;
  count: Count;
}

export interface PitchStats {
  totalPitches: number;
  velocity: {
    avg: number;
    max: number;
    min: number;
  };
  spin: {
    avg: number;
    max: number;
    min: number;
  };
  pitchTypes: Record<string, number>;
}

export interface PitchFilters {
  gamePk?: number;
  pitcherId?: number;
  batterId?: number;
  pitchType?: string;
  minSpeed?: number;
  maxSpeed?: number;
  inning?: number;
  limit?: number;
}

export interface ScheduleGame {
  gamePk: number;
  gameDate: string;
  status: string;
  teams: {
    home: { id: number; name: string };
    away: { id: number; name: string };
  };
}

// Pitch type colors for visualization
export const PITCH_TYPE_COLORS: Record<string, string> = {
  'FF': '#ff0000',  // Four-seam Fastball - Red
  'SI': '#ff6b6b',  // Sinker - Light Red
  'FC': '#ff9999',  // Cutter - Pink
  'SL': '#ffff00',  // Slider - Yellow
  'CU': '#00ff00',  // Curveball - Green
  'CH': '#00ffff',  // Changeup - Cyan
  'FS': '#0099ff',  // Splitter - Light Blue
  'KC': '#9900ff',  // Knuckle Curve - Purple
  'EP': '#ff00ff',  // Eephus - Magenta
  'KN': '#ff8800',  // Knuckleball - Orange
};

// Strike zone dimensions (in feet)
export const STRIKE_ZONE = {
  width: 17 / 12,  // 17 inches in feet
  top: 3.5,
  bottom: 1.5,
};
