export type CameraShot =
  | 'deep_space'
  | 'planetary_orbit'
  | 'motherboard_aerial'
  | 'street_tracking'
  | 'first_person'
  | 'actor_follow'
  | 'full_body'
  | 'medium'
  | 'close_up'
  | 'over_shoulder'
  | 'workplace'
  | 'stargate';

export interface CinematicKeyframe {
  timeSeconds: number;
  worldId: string;
  actorId: string | null;
  shot: CameraShot;
  position: [number, number, number];
  target: [number, number, number];
  fieldOfView: number;
  interpolation: 'linear' | 'smooth';
}

export interface CinematicSequence {
  id: string;
  title: string;
  durationSeconds: number;
  resolution: '1920x1080';
  frameRate: 30;
  narration: string;
  keyframes: CinematicKeyframe[];
  voiceStatus: 'UNAVAILABLE';
  exportStatus: 'NOT_EXECUTED';
}

export const LW01_YOUR_WORLD_SEQUENCE: CinematicSequence = {
  id: 'LW01',
  title: 'Your World Begins Here',
  durationSeconds: 10,
  resolution: '1920x1080',
  frameRate: 30,
  narration:
    'You are more than your occupation. Your ideas, your talent, your journey deserve a digital world designed around you.',
  voiceStatus: 'UNAVAILABLE',
  exportStatus: 'NOT_EXECUTED',
  keyframes: [
    {
      timeSeconds: 0,
      worldId: 'motherboard-district',
      actorId: null,
      shot: 'deep_space',
      position: [0, 75, 118],
      target: [0, 0, 0],
      fieldOfView: 46,
      interpolation: 'smooth',
    },
    {
      timeSeconds: 3,
      worldId: 'motherboard-district',
      actorId: null,
      shot: 'motherboard_aerial',
      position: [38, 30, 38],
      target: [0, 2, 0],
      fieldOfView: 46,
      interpolation: 'smooth',
    },
    {
      timeSeconds: 6,
      worldId: 'motherboard-district',
      actorId: 'auto-agent-lee-motherboard-district',
      shot: 'medium',
      position: [0, 9, 12],
      target: [0, 4.8, 0],
      fieldOfView: 42,
      interpolation: 'smooth',
    },
  ],
};

export const CINEMA_PROJECT_IDS = [
  { id: 'LW01', title: 'Your World Begins Here', type: '30-second Journey chapter' },
  { id: 'LW02', title: 'Your Digital Companion', type: '30-second Journey chapter' },
  { id: 'LW03', title: 'From Imagination to Reality', type: '30-second Journey chapter' },
  { id: 'LW04', title: 'Your Talent. Your Opportunity.', type: '30-second Journey chapter' },
  { id: 'LW05', title: 'The Constellation of One', type: '30-second Journey chapter' },
  { id: 'LW06', title: 'A World in Worlds', type: '30-second Journey chapter' },
  { id: 'LW07', title: 'Watch-Win-Sale', type: '3D advertisement surface' },
  { id: 'LW08', title: 'Build Your World', type: '3D advertisement surface' },
] as const;

