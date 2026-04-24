export interface Vector2 {
  x: number;
  y: number;
}

export interface PlayerStats {
  health: number;
  hunger: number;
  thirst: number;
  temperature: number;
  energy: number;
  level: number;
  xp: number;
}

export interface SkillTree {
  survival: number;
  combat: number;
  crafting: number;
  exploration: number;
}

export interface InventoryItem {
  id: string;
  count: number;
}

export interface PlayerData {
  uid: string;
  name: string;
  position: Vector2 & { rotation: number };
  stats: PlayerStats;
  skills: SkillTree;
  inventory: InventoryItem[];
  lastUpdate: number;
  status: 'online' | 'offline';
  currentAction: string;
}

export type WorldObjectType = 'tree' | 'rock' | 'bush' | 'berry' | 'branch' | 'stone' | 'animal_passive' | 'animal_aggressive' | 'wildfire';

export interface WorldObject {
  id: string;
  type: WorldObjectType;
  position: Vector2;
  resources: number;
  health?: number;
  behavior?: 'wander' | 'flee' | 'attack';
}

export type StructureType = 'shelter_small' | 'shelter_large' | 'campfire' | 'storage' | 'wall';

export interface Structure {
  id: string;
  type: StructureType;
  position: Vector2 & { rotation: number };
  ownerId: string;
  health: number;
  maxHealth: number;
  createdAt: number;
}

export type WeatherType = 'sunny' | 'rainy' | 'stormy' | 'foggy' | 'snowy' | 'earthquake';

export interface WorldState {
  timeOfDay: number;
  weather: WeatherType;
  dayCount: number;
  disasterIntensity: number;
}

export interface CraftingRecipe {
  id: string;
  name: string;
  nameTh: string;
  ingredients: { [itemId: string]: number };
  output: string;
  outputCount: number;
  category: 'tool' | 'building' | 'food' | 'survival' | 'combat';
}

export interface ItemDef {
  id: string;
  name: string;
  nameTh: string;
  icon: string;
  description: string;
  descriptionTh: string;
}
