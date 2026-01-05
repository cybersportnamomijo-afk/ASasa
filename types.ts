export interface FighterStats {
  strength: number; // 1-100, determines damage
  speed: number;    // 1-100, determines attack frequency/dodge
  defense: number;  // 1-100, damage reduction
  ki: number;       // 1-100, special move frequency
}

export interface Fighter {
  id: string;
  name: string;
  epithet: string;
  style: string; // e.g., "Thunder Breathing", "Shadow Step"
  specialMove: string;
  description: string;
  color: string; // Hex code for aura/stickman
  stats: FighterStats;
  currentHp: number;
  maxHp: number;
}

export enum BattlePhase {
  SETUP = 'SETUP',
  FIGHTING = 'FIGHTING',
  VICTORY = 'VICTORY'
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface HitText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
  scale: number;
}
