export type AttributeKey = "strength" | "agility" | "wit";

export type OriginId = "vanguard" | "wayfarer" | "archivist";

export type EquipmentSlot = "weapon" | "armor" | "relic";

export type ItemCategory = "weapon" | "armor" | "relic" | "consumable" | "quest";

export type Direction = "north" | "south" | "east" | "west" | "up" | "down";

export type RegionId =
  | "crossroads"
  | "causeway"
  | "bellfoundry"
  | "crypts"
  | "spire";

export type ThemeMode = "light" | "dark";
export type FontSizeMode = "sm" | "md" | "lg";

export interface ItemBonus {
  strength?: number;
  agility?: number;
  wit?: number;
  armor?: number;
}

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  slot?: EquipmentSlot;
  bonuses?: ItemBonus;
  healHp?: number;
  restoreStamina?: number;
  cureEffectId?: string;
  grantEffect?: Omit<StatusEffect, "turnsRemaining"> & { duration: number };
  value: number;
  usableInCombat?: boolean;
  usableOutOfCombat?: boolean;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export interface StatusEffect {
  id: string;
  name: string;
  kind: "buff" | "debuff";
  description: string;
  turnsRemaining: number;
  hpPerTurn?: number;
  statMod?: Partial<Record<AttributeKey, number>>;
  armorMod?: number;
}

export interface CharacterState {
  name: string;
  origin: OriginId;
  level: number;
  xp: number;
  xpToNext: number;
  unspentPoints: number;
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  gold: number;
  baseStats: Record<AttributeKey, number>;
  equipment: Record<EquipmentSlot, string | null>;
  inventory: InventoryEntry[];
  statusEffects: StatusEffect[];
}

export interface EnemyTemplate {
  id: string;
  name: string;
  title: string;
  description: string;
  maxHp: number;
  attack: number;
  armor: number;
  dodgeDc: number;
  xpReward: number;
  goldReward: number;
  lootItemId?: string;
  weaknessItemId?: string;
  weaknessNote?: string;
  victoryFlag: string;
  victoryNodeId?: string;
  victoryText: string;
}

export interface ActiveCombat {
  enemyId: string;
  enemyName: string;
  enemyHp: number;
  enemyMaxHp: number;
  enemyArmor: number;
  enemyAttack: number;
  enemyDodgeDc: number;
  enemyIntent: string;
  enemyStaggered: boolean;
  round: number;
  weaknessTriggered: boolean;
}

export interface RequirementCondition {
  hasFlags?: string[];
  lacksFlags?: string[];
  hasItem?: string;
  minStat?: { stat: AttributeKey; value: number };
  minLevel?: number;
  minGold?: number;
}

export interface OutcomeEffect {
  nextNodeId?: string;
  addFlags?: string[];
  removeFlags?: string[];
  giveItems?: { itemId: string; quantity?: number }[];
  removeItems?: { itemId: string; quantity?: number }[];
  hpDelta?: number;
  staminaDelta?: number;
  goldDelta?: number;
  xpGain?: number;
  addStatus?: Omit<StatusEffect, "turnsRemaining"> & { duration: number };
  cureStatusId?: string;
  startCombatEnemyId?: string;
  unlockLoreId?: string;
  triggerEndingId?: string;
}

export interface SkillCheck {
  stat: AttributeKey;
  dc: number;
  label: string;
}

export interface Choice {
  id: string;
  label: string;
  subtitle?: string;
  visibleIf?: RequirementCondition;
  enabledIf?: RequirementCondition;
  lockedReason?: string;
  skillCheck?: SkillCheck;
  staminaCost?: number;
  onSuccess: {
    narration: string;
    dialogue?: { speaker: string; text: string };
    effects?: OutcomeEffect;
  };
  onFailure?: {
    narration: string;
    dialogue?: { speaker: string; text: string };
    effects?: OutcomeEffect;
  };
}

export interface SceneItemPickup {
  itemId: string;
  flagGiven: string;
  description: string;
}

export interface StoryNode {
  id: string;
  title: string;
  region: RegionId;
  chapter: string;
  mapCoords: { x: number; y: number };
  isSafeRest?: boolean;
  description: string;
  revisitDescription?: string;
  dialogueOnEnter?: { speaker: string; text: string; onlyIfLacksFlag?: string };
  exits: Partial<Record<Direction, string>>;
  groundItems?: SceneItemPickup[];
  inspectables?: Record<string, string>;
  choices: Choice[];
  unlockLoreOnEnter?: string;
}

export type LogEntryKind =
  | "scene"
  | "narration"
  | "dialogue"
  | "dice"
  | "combat"
  | "system"
  | "command"
  | "ending";

export interface DiceRollDetail {
  statLabel: string;
  d20: number;
  modifier: number;
  total: number;
  dc: number;
  success: boolean;
  critical?: "crit_success" | "crit_fail";
}

export interface LogEntry {
  id: string;
  kind: LogEntryKind;
  title?: string;
  speaker?: string;
  text: string;
  dice?: DiceRollDetail;
  timestamp: number;
}

export interface QuestObjective {
  id: string;
  text: string;
  completedWhenFlag: string;
}

export interface QuestDefinition {
  id: string;
  title: string;
  giver: string;
  summary: string;
  startFlag: string;
  completeFlag: string;
  objectives: QuestObjective[];
}

export interface LoreEntry {
  id: string;
  title: string;
  category: "NPC" | "Location" | "Relic";
  summary: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export interface EndingDef {
  id: string;
  title: string;
  epilogue: string;
}

export interface GameState {
  phase: "TITLE" | "PLAYING" | "ENDED" | "DEFEAT";
  turn: number;
  currentNodeId: string;
  visitedNodes: string[];
  flags: string[];
  unlockedLore: string[];
  player: CharacterState;
  combat: ActiveCombat | null;
  log: LogEntry[];
  activeEndingId: string | null;
}

export interface SaveSlotData {
  slotId: string;
  label: string;
  savedAt: number;
  locationTitle: string;
  playerName: string;
  level: number;
  turn: number;
  state: GameState;
}

export interface MetaProgress {
  discoveredEndings: string[];
  unlockedAchievements: string[];
}
