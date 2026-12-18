import { ITEMS } from "../data/items";
import { ACHIEVEMENTS, ENDINGS, LORE_ENTRIES } from "../data/questsAndLore";
import { ENEMIES, ORIGINS, STORY_NODES } from "../data/world";
import {
  ActiveCombat,
  AttributeKey,
  Choice,
  DiceRollDetail,
  Direction,
  EquipmentSlot,
  GameState,
  LogEntry,
  MetaProgress,
  OriginId,
  OutcomeEffect,
  RequirementCondition,
  StatusEffect,
} from "../types/game";

let logCounter = 1;
export function nextLogId(): string {
  logCounter += 1;
  return `log_${Date.now()}_${logCounter}`;
}

export function createNewGame(playerName: string, originId: OriginId): GameState {
  const preset = ORIGINS[originId];
  const cleanName = playerName.trim() || "Rowan";
  const startNode = STORY_NODES.crossroads;

  const initialLog: LogEntry[] = [
    {
      id: nextLogId(),
      kind: "system",
      text: `Chronicle begun as ${cleanName}, ${preset.name}.`,
      timestamp: Date.now(),
    },
    {
      id: nextLogId(),
      kind: "scene",
      title: startNode.title,
      text: startNode.description,
      timestamp: Date.now(),
    },
  ];

  return {
    phase: "PLAYING",
    turn: 1,
    currentNodeId: "crossroads",
    visitedNodes: ["crossroads"],
    flags: ["started_journey"],
    unlockedLore: startNode.unlockLoreOnEnter ? [startNode.unlockLoreOnEnter] : [],
    player: {
      name: cleanName,
      origin: originId,
      level: 1,
      xp: 0,
      xpToNext: 60,
      unspentPoints: 0,
      hp: preset.maxHp,
      maxHp: preset.maxHp,
      stamina: preset.maxStamina,
      maxStamina: preset.maxStamina,
      gold: preset.startingGold,
      baseStats: { ...preset.baseStats },
      equipment: { ...preset.startingEquipment },
      inventory: preset.startingInventory.map((e) => ({ ...e })),
      statusEffects: [],
    },
    combat: null,
    log: initialLog,
    activeEndingId: null,
  };
}

export function getEffectiveStats(state: GameState): Record<AttributeKey, number> & { armor: number } {
  const { baseStats, equipment, statusEffects } = state.player;
  const totals = {
    strength: baseStats.strength,
    agility: baseStats.agility,
    wit: baseStats.wit,
    armor: 0,
  };

  (Object.keys(equipment) as EquipmentSlot[]).forEach((slot) => {
    const itemId = equipment[slot];
    if (!itemId) return;
    const item = ITEMS[itemId];
    if (!item?.bonuses) return;
    totals.strength += item.bonuses.strength ?? 0;
    totals.agility += item.bonuses.agility ?? 0;
    totals.wit += item.bonuses.wit ?? 0;
    totals.armor += item.bonuses.armor ?? 0;
  });

  for (const eff of statusEffects) {
    if (eff.statMod) {
      totals.strength += eff.statMod.strength ?? 0;
      totals.agility += eff.statMod.agility ?? 0;
      totals.wit += eff.statMod.wit ?? 0;
    }
    if (eff.armorMod) {
      totals.armor += eff.armorMod;
    }
  }

  return totals;
}

export function hasItemInPossession(state: GameState, itemId: string): boolean {
  const inBag = state.player.inventory.some((e) => e.itemId === itemId && e.quantity > 0);
  const equipped = Object.values(state.player.equipment).includes(itemId);
  return inBag || equipped;
}

export function checkCondition(state: GameState, cond?: RequirementCondition): boolean {
  if (!cond) return true;
  if (cond.hasFlags) {
    for (const f of cond.hasFlags) {
      if (!state.flags.includes(f)) return false;
    }
  }
  if (cond.lacksFlags) {
    for (const f of cond.lacksFlags) {
      if (state.flags.includes(f)) return false;
    }
  }
  if (cond.hasItem && !hasItemInPossession(state, cond.hasItem)) {
    return false;
  }
  if (cond.minStat) {
    const eff = getEffectiveStats(state);
    if (eff[cond.minStat.stat] < cond.minStat.value) return false;
  }
  if (cond.minLevel !== undefined && state.player.level < cond.minLevel) {
    return false;
  }
  if (cond.minGold !== undefined && state.player.gold < cond.minGold) {
    return false;
  }
  return true;
}

export function getVisibleChoices(state: GameState): Choice[] {
  const node = STORY_NODES[state.currentNodeId];
  if (!node) return [];
  return node.choices.filter((c) => checkCondition(state, c.visibleIf));
}

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function performSkillCheck(
  state: GameState,
  stat: AttributeKey,
  dc: number,
  label: string
): DiceRollDetail {
  const eff = getEffectiveStats(state);
  const modifier = eff[stat];
  const d20 = rollD20();
  const total = d20 + modifier;
  const critical = d20 === 20 ? "crit_success" : d20 === 1 ? "crit_fail" : undefined;
  const success = d20 === 20 ? true : d20 === 1 ? false : total >= dc;
  return {
    statLabel: `${label} (${stat.slice(0, 3).toUpperCase()})`,
    d20,
    modifier,
    total,
    dc,
    success,
    critical,
  };
}

function addItemToPlayer(state: GameState, itemId: string, quantity = 1): void {
  const existing = state.player.inventory.find((i) => i.itemId === itemId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    state.player.inventory.push({ itemId, quantity });
  }
}

function removeItemFromPlayer(state: GameState, itemId: string, quantity = 1): void {
  const idx = state.player.inventory.findIndex((i) => i.itemId === itemId);
  if (idx >= 0) {
    state.player.inventory[idx].quantity -= quantity;
    if (state.player.inventory[idx].quantity <= 0) {
      state.player.inventory.splice(idx, 1);
    }
  }
}

function grantXp(state: GameState, amount: number, logs: LogEntry[]): void {
  if (amount <= 0) return;
  state.player.xp += amount;
  while (state.player.xp >= state.player.xpToNext) {
    state.player.xp -= state.player.xpToNext;
    state.player.level += 1;
    state.player.xpToNext = Math.round(state.player.xpToNext * 1.45);
    state.player.maxHp += 4;
    state.player.maxStamina += 2;
    state.player.hp = state.player.maxHp;
    state.player.stamina = state.player.maxStamina;
    state.player.unspentPoints += 1;
    if (!state.flags.includes("leveled_up_once")) {
      state.flags.push("leveled_up_once");
    }
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `Level Up! You reached Level ${state.player.level} (+4 Max HP, +2 Max Stamina, +1 Attribute Point).`,
      timestamp: Date.now(),
    });
  }
}

function tickStatusEffects(state: GameState, logs: LogEntry[]): void {
  const remaining: StatusEffect[] = [];
  for (const eff of state.player.statusEffects) {
    if (eff.hpPerTurn && eff.hpPerTurn !== 0) {
      state.player.hp = Math.max(0, Math.min(state.player.maxHp, state.player.hp + eff.hpPerTurn));
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: `${eff.name}: ${eff.hpPerTurn > 0 ? `+${eff.hpPerTurn}` : eff.hpPerTurn} HP.`,
        timestamp: Date.now(),
      });
    }
    const nextTurns = eff.turnsRemaining - 1;
    if (nextTurns > 0) {
      remaining.push({ ...eff, turnsRemaining: nextTurns });
    } else {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: `${eff.name} has faded.`,
        timestamp: Date.now(),
      });
    }
  }
  state.player.statusEffects = remaining;
}

function enterNode(state: GameState, nodeId: string, logs: LogEntry[]): void {
  const node = STORY_NODES[nodeId];
  if (!node) return;
  const firstVisit = !state.visitedNodes.includes(nodeId);
  if (firstVisit) {
    state.visitedNodes.push(nodeId);
  }
  state.currentNodeId = nodeId;

  if (node.unlockLoreOnEnter && !state.unlockedLore.includes(node.unlockLoreOnEnter)) {
    state.unlockedLore.push(node.unlockLoreOnEnter);
  }

  logs.push({
    id: nextLogId(),
    kind: "scene",
    title: node.title,
    text: firstVisit || !node.revisitDescription ? node.description : node.revisitDescription,
    timestamp: Date.now(),
  });

  if (
    node.dialogueOnEnter &&
    (!node.dialogueOnEnter.onlyIfLacksFlag ||
      !state.flags.includes(node.dialogueOnEnter.onlyIfLacksFlag))
  ) {
    logs.push({
      id: nextLogId(),
      kind: "dialogue",
      speaker: node.dialogueOnEnter.speaker,
      text: node.dialogueOnEnter.text,
      timestamp: Date.now(),
    });
  }
}

function startCombat(state: GameState, enemyId: string, logs: LogEntry[]): void {
  const template = ENEMIES[enemyId];
  if (!template) return;

  const hasWeakness = Boolean(
    template.weaknessItemId && hasItemInPossession(state, template.weaknessItemId)
  );
  const effectiveArmor = Math.max(0, template.armor - (hasWeakness ? 1 : 0));

  const combat: ActiveCombat = {
    enemyId: template.id,
    enemyName: template.name,
    enemyHp: template.maxHp,
    enemyMaxHp: template.maxHp,
    enemyArmor: effectiveArmor,
    enemyAttack: template.attack,
    enemyDodgeDc: template.dodgeDc,
    enemyIntent: `Preparing strike (${template.attack} dmg)`,
    enemyStaggered: false,
    round: 1,
    weaknessTriggered: hasWeakness,
  };

  state.combat = combat;
  logs.push({
    id: nextLogId(),
    kind: "combat",
    title: `Combat · ${template.name}`,
    text:
      template.description +
      (hasWeakness && template.weaknessNote ? ` (${template.weaknessNote})` : ""),
    timestamp: Date.now(),
  });
}

function applyEffects(
  state: GameState,
  effects: OutcomeEffect | undefined,
  logs: LogEntry[]
): void {
  if (!effects) return;

  if (effects.addFlags) {
    for (const f of effects.addFlags) {
      if (!state.flags.includes(f)) state.flags.push(f);
    }
  }
  if (effects.removeFlags) {
    state.flags = state.flags.filter((f) => !effects.removeFlags?.includes(f));
  }
  if (effects.giveItems) {
    for (const g of effects.giveItems) {
      const qty = g.quantity ?? 1;
      addItemToPlayer(state, g.itemId, qty);
      const item = ITEMS[g.itemId];
      if (item) {
        logs.push({
          id: nextLogId(),
          kind: "system",
          text: `Acquired: ${item.name}${qty > 1 ? ` ×${qty}` : ""}.`,
          timestamp: Date.now(),
        });
      }
    }
  }
  if (effects.removeItems) {
    for (const r of effects.removeItems) {
      removeItemFromPlayer(state, r.itemId, r.quantity ?? 1);
    }
  }
  if (effects.hpDelta) {
    state.player.hp = Math.max(
      0,
      Math.min(state.player.maxHp, state.player.hp + effects.hpDelta)
    );
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `${effects.hpDelta > 0 ? `+${effects.hpDelta}` : effects.hpDelta} HP (${state.player.hp}/${state.player.maxHp}).`,
      timestamp: Date.now(),
    });
  }
  if (effects.staminaDelta) {
    state.player.stamina = Math.max(
      0,
      Math.min(state.player.maxStamina, state.player.stamina + effects.staminaDelta)
    );
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `${effects.staminaDelta > 0 ? `+${effects.staminaDelta}` : effects.staminaDelta} Stamina (${state.player.stamina}/${state.player.maxStamina}).`,
      timestamp: Date.now(),
    });
  }
  if (effects.goldDelta) {
    state.player.gold = Math.max(0, state.player.gold + effects.goldDelta);
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `${effects.goldDelta > 0 ? `+${effects.goldDelta}` : effects.goldDelta} Gold.`,
      timestamp: Date.now(),
    });
  }
  if (effects.addStatus) {
    const existing = state.player.statusEffects.findIndex(
      (s) => s.id === effects.addStatus?.id
    );
    const nextEff: StatusEffect = {
      id: effects.addStatus.id,
      name: effects.addStatus.name,
      kind: effects.addStatus.kind,
      description: effects.addStatus.description,
      turnsRemaining: effects.addStatus.duration,
      hpPerTurn: effects.addStatus.hpPerTurn,
      statMod: effects.addStatus.statMod,
      armorMod: effects.addStatus.armorMod,
    };
    if (existing >= 0) {
      state.player.statusEffects[existing] = nextEff;
    } else {
      state.player.statusEffects.push(nextEff);
    }
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `Status applied: ${nextEff.name} (${nextEff.turnsRemaining} turns).`,
      timestamp: Date.now(),
    });
  }
  if (effects.cureStatusId) {
    const had = state.player.statusEffects.some((s) => s.id === effects.cureStatusId);
    if (had) {
      state.player.statusEffects = state.player.statusEffects.filter(
        (s) => s.id !== effects.cureStatusId
      );
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: "Negative status cleared.",
        timestamp: Date.now(),
      });
    }
  }
  if (effects.unlockLoreId && !state.unlockedLore.includes(effects.unlockLoreId)) {
    state.unlockedLore.push(effects.unlockLoreId);
    const lore = LORE_ENTRIES[effects.unlockLoreId];
    if (lore) {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: `Codex unlocked: ${lore.title}.`,
        timestamp: Date.now(),
      });
    }
  }
  if (effects.xpGain) {
    grantXp(state, effects.xpGain, logs);
  }
  if (effects.nextNodeId) {
    enterNode(state, effects.nextNodeId, logs);
  }
  if (effects.startCombatEnemyId && state.player.hp > 0) {
    startCombat(state, effects.startCombatEnemyId, logs);
  }
  if (effects.triggerEndingId) {
    const ending = ENDINGS[effects.triggerEndingId];
    if (ending) {
      state.phase = "ENDED";
      state.activeEndingId = ending.id;
      logs.push({
        id: nextLogId(),
        kind: "ending",
        title: ending.title,
        text: ending.epilogue,
        timestamp: Date.now(),
      });
    }
  }

  if (state.player.hp <= 0 && state.phase === "PLAYING") {
    state.phase = "DEFEAT";
    state.combat = null;
    logs.push({
      id: nextLogId(),
      kind: "ending",
      title: "Fallen in the Mist",
      text: "Your strength fails beneath the twilight of Ashenvale. Load a saved chronicle or begin anew.",
      timestamp: Date.now(),
    });
  }
}

export function executeChoice(prevState: GameState, choiceId: string): GameState {
  if (prevState.phase !== "PLAYING" || prevState.combat) return prevState;

  const choices = getVisibleChoices(prevState);
  const choice = choices.find((c) => c.id === choiceId);
  if (!choice || !checkCondition(prevState, choice.enabledIf)) return prevState;

  const state: GameState = structuredClone(prevState);
  const newLogs: LogEntry[] = [];

  if (choice.staminaCost && state.player.stamina < choice.staminaCost) {
    newLogs.push({
      id: nextLogId(),
      kind: "system",
      text: `Not enough Stamina (requires ${choice.staminaCost}). Rest or drink a tonic.`,
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...newLogs];
    return state;
  }

  state.turn += 1;
  if (choice.staminaCost) {
    state.player.stamina = Math.max(0, state.player.stamina - choice.staminaCost);
  }

  tickStatusEffects(state, newLogs);
  if (state.player.hp <= 0) {
    state.phase = "DEFEAT";
    newLogs.push({
      id: nextLogId(),
      kind: "ending",
      title: "Fallen in the Mist",
      text: "Venom and exhaustion claim the last of your strength.",
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...newLogs];
    return state;
  }

  let succeeded = true;
  if (choice.skillCheck) {
    const roll = performSkillCheck(
      state,
      choice.skillCheck.stat,
      choice.skillCheck.dc,
      choice.skillCheck.label
    );
    succeeded = roll.success;
    if (roll.critical === "crit_success" && !state.flags.includes("rolled_nat_20")) {
      state.flags.push("rolled_nat_20");
    }
    newLogs.push({
      id: nextLogId(),
      kind: "dice",
      text: `${roll.statLabel}: d20 (${roll.d20}) + ${roll.modifier} = ${roll.total} vs DC ${roll.dc} · ${
        roll.critical === "crit_success"
          ? "Critical Success!"
          : roll.critical === "crit_fail"
          ? "Critical Fumble!"
          : roll.success
          ? "Success"
          : "Failure"
      }`,
      dice: roll,
      timestamp: Date.now(),
    });
  }

  const branch = succeeded ? choice.onSuccess : choice.onFailure ?? choice.onSuccess;
  newLogs.push({
    id: nextLogId(),
    kind: "narration",
    text: branch.narration,
    timestamp: Date.now(),
  });
  if (branch.dialogue) {
    newLogs.push({
      id: nextLogId(),
      kind: "dialogue",
      speaker: branch.dialogue.speaker,
      text: branch.dialogue.text,
      timestamp: Date.now(),
    });
  }

  applyEffects(state, branch.effects, newLogs);
  state.log = [...state.log, ...newLogs];
  return state;
}

export type CombatActionType = "strike" | "feint" | "spark" | "flee";

export function executeCombatAction(
  prevState: GameState,
  action: CombatActionType
): GameState {
  if (prevState.phase !== "PLAYING" || !prevState.combat) return prevState;
  const state: GameState = structuredClone(prevState);
  const combat = state.combat!;
  const template = ENEMIES[combat.enemyId];
  const eff = getEffectiveStats(state);
  const logs: LogEntry[] = [];

  state.turn += 1;
  tickStatusEffects(state, logs);
  if (state.player.hp <= 0) {
    state.phase = "DEFEAT";
    state.combat = null;
    state.log = [...state.log, ...logs];
    return state;
  }

  if (action === "flee") {
    const roll = performSkillCheck(state, "agility", combat.enemyDodgeDc, "Disengage");
    if (roll.critical === "crit_success" && !state.flags.includes("rolled_nat_20")) {
      state.flags.push("rolled_nat_20");
    }
    logs.push({
      id: nextLogId(),
      kind: "dice",
      text: `${roll.statLabel}: d20 (${roll.d20}) + ${roll.modifier} = ${roll.total} vs DC ${roll.dc} · ${
        roll.success ? "Escaped!" : "Blocked!"
      }`,
      dice: roll,
      timestamp: Date.now(),
    });
    if (roll.success) {
      state.combat = null;
      logs.push({
        id: nextLogId(),
        kind: "combat",
        text: `You slip clear of ${combat.enemyName} and regain breathing room.`,
        timestamp: Date.now(),
      });
      state.log = [...state.log, ...logs];
      return state;
    }
  } else {
    let stat: AttributeKey = "strength";
    let label = "Heavy Strike";
    let staminaCost = 0;
    let bonusDmg = 0;
    let canStagger = false;

    if (action === "feint") {
      stat = "agility";
      label = "Feint & Riposte";
      staminaCost = 2;
      bonusDmg = 2;
      canStagger = true;
    } else if (action === "spark") {
      stat = "wit";
      label = "Exploit Weakness";
      staminaCost = 3;
      bonusDmg = 3;
      canStagger = true;
    }

    if (staminaCost > 0 && state.player.stamina < staminaCost) {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: `Need ${staminaCost} Stamina for ${label}. Use Strike or a Tonic instead.`,
        timestamp: Date.now(),
      });
      state.log = [...state.log, ...logs];
      return state;
    }
    state.player.stamina = Math.max(0, state.player.stamina - staminaCost);

    const roll = performSkillCheck(state, stat, combat.enemyDodgeDc, label);
    if (roll.critical === "crit_success" && !state.flags.includes("rolled_nat_20")) {
      state.flags.push("rolled_nat_20");
    }
    logs.push({
      id: nextLogId(),
      kind: "dice",
      text: `${roll.statLabel}: d20 (${roll.d20}) + ${roll.modifier} = ${roll.total} vs DC ${roll.dc} · ${
        roll.critical === "crit_success"
          ? "Critical Hit!"
          : roll.success
          ? "Hit!"
          : "Glancing Miss"
      }`,
      dice: roll,
      timestamp: Date.now(),
    });

    if (roll.success) {
      const baseDmg = 4 + eff[stat] + bonusDmg + (roll.critical === "crit_success" ? 5 : 0);
      const armorMit = action === "spark" ? 0 : combat.enemyArmor;
      const finalDmg = Math.max(2, baseDmg - armorMit);
      combat.enemyHp = Math.max(0, combat.enemyHp - finalDmg);
      if (canStagger && (roll.total >= combat.enemyDodgeDc + 3 || roll.critical === "crit_success")) {
        combat.enemyStaggered = true;
      }
      logs.push({
        id: nextLogId(),
        kind: "combat",
        text: `You deal ${finalDmg} damage to ${combat.enemyName}${
          combat.enemyStaggered ? " and stagger its stance!" : "."
        }`,
        timestamp: Date.now(),
      });
    } else {
      logs.push({
        id: nextLogId(),
        kind: "combat",
        text: `${combat.enemyName} deflects your ${label.toLowerCase()}.`,
        timestamp: Date.now(),
      });
    }
  }

  // Victory check
  if (combat.enemyHp <= 0) {
    state.combat = null;
    if (!state.flags.includes("won_combat_once")) {
      state.flags.push("won_combat_once");
    }
    logs.push({
      id: nextLogId(),
      kind: "combat",
      title: `Victory · ${template.name}`,
      text: template.victoryText,
      timestamp: Date.now(),
    });
    applyEffects(
      state,
      {
        addFlags: [template.victoryFlag],
        goldDelta: template.goldReward,
        xpGain: template.xpReward,
        giveItems: template.lootItemId ? [{ itemId: template.lootItemId, quantity: 1 }] : undefined,
      },
      logs
    );
    state.log = [...state.log, ...logs];
    return state;
  }

  // Enemy turn
  if (combat.enemyStaggered) {
    combat.enemyStaggered = false;
    logs.push({
      id: nextLogId(),
      kind: "combat",
      text: `${combat.enemyName} is staggered and loses its attack this round!`,
      timestamp: Date.now(),
    });
  } else {
    const incoming = Math.max(1, combat.enemyAttack - eff.armor);
    state.player.hp = Math.max(0, state.player.hp - incoming);
    logs.push({
      id: nextLogId(),
      kind: "combat",
      text: `${combat.enemyName} strikes you for ${incoming} damage${
        eff.armor > 0 ? ` (${eff.armor} blocked by armor)` : ""
      }.`,
      timestamp: Date.now(),
    });
  }

  if (state.player.hp <= 0) {
    state.phase = "DEFEAT";
    state.combat = null;
    logs.push({
      id: nextLogId(),
      kind: "ending",
      title: "Fallen in Battle",
      text: `${combat.enemyName} overwhelms your guard. The mist closes over Ashenvale.`,
      timestamp: Date.now(),
    });
  } else {
    combat.round += 1;
    const nextPower =
      combat.round % 3 === 0 ? combat.enemyAttack + 2 : combat.enemyAttack;
    combat.enemyAttack = nextPower;
    combat.enemyIntent =
      combat.round % 3 === 0
        ? `Winding up heavy blow (${nextPower} dmg)`
        : `Ready to strike (${nextPower} dmg)`;
  }

  state.log = [...state.log, ...logs];
  return state;
}

export function useInventoryItem(prevState: GameState, itemId: string): GameState {
  if (prevState.phase !== "PLAYING") return prevState;
  const item = ITEMS[itemId];
  if (!item) return prevState;
  const entry = prevState.player.inventory.find((e) => e.itemId === itemId);
  if (!entry || entry.quantity <= 0) return prevState;

  const state: GameState = structuredClone(prevState);
  const logs: LogEntry[] = [];

  if (item.slot) {
    // Equip item
    const prevEquipped = state.player.equipment[item.slot];
    removeItemFromPlayer(state, itemId, 1);
    if (prevEquipped) {
      addItemToPlayer(state, prevEquipped, 1);
    }
    state.player.equipment[item.slot] = itemId;
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `Equipped ${item.name} in ${item.slot} slot.`,
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...logs];
    return state;
  }

  if (item.category === "consumable") {
    if (state.combat && !item.usableInCombat) {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: `${item.name} cannot be used during combat.`,
        timestamp: Date.now(),
      });
      state.log = [...state.log, ...logs];
      return state;
    }

    removeItemFromPlayer(state, itemId, 1);
    logs.push({
      id: nextLogId(),
      kind: "narration",
      text: `You use ${item.name}.`,
      timestamp: Date.now(),
    });

    applyEffects(
      state,
      {
        hpDelta: item.healHp,
        staminaDelta: item.restoreStamina,
        cureStatusId: item.cureEffectId,
        addStatus: item.grantEffect,
      },
      logs
    );

    state.log = [...state.log, ...logs];
    return state;
  }

  return prevState;
}

export function unequipSlot(prevState: GameState, slot: EquipmentSlot): GameState {
  if (prevState.phase !== "PLAYING") return prevState;
  const itemId = prevState.player.equipment[slot];
  if (!itemId) return prevState;
  const state: GameState = structuredClone(prevState);
  state.player.equipment[slot] = null;
  addItemToPlayer(state, itemId, 1);
  const item = ITEMS[itemId];
  state.log = [
    ...state.log,
    {
      id: nextLogId(),
      kind: "system",
      text: `Unequipped ${item?.name ?? itemId}.`,
      timestamp: Date.now(),
    },
  ];
  return state;
}

export function allocateAttributePoint(prevState: GameState, stat: AttributeKey): GameState {
  if (prevState.player.unspentPoints <= 0) return prevState;
  const state: GameState = structuredClone(prevState);
  state.player.baseStats[stat] += 1;
  state.player.unspentPoints -= 1;
  state.log = [
    ...state.log,
    {
      id: nextLogId(),
      kind: "system",
      text: `Increased base ${stat.toUpperCase()} to ${state.player.baseStats[stat]}.`,
      timestamp: Date.now(),
    },
  ];
  return state;
}

export function quickTravelToNode(prevState: GameState, targetNodeId: string): GameState {
  if (prevState.phase !== "PLAYING" || prevState.combat) return prevState;
  const current = STORY_NODES[prevState.currentNodeId];
  const target = STORY_NODES[targetNodeId];
  if (!current || !target || targetNodeId === prevState.currentNodeId) return prevState;

  // Allow travel if adjacent via exits OR already visited safe travel
  const isAdjacent = Object.values(current.exits).includes(targetNodeId);
  const bothVisitedSafe =
    prevState.visitedNodes.includes(targetNodeId) &&
    !["causeway_approach", "ossuary_gate", "spire_stair"].some(
      (dangerId) =>
        dangerId === prevState.currentNodeId &&
        !prevState.flags.includes(
          dangerId === "causeway_approach"
            ? "causeway_cleared"
            : dangerId === "ossuary_gate"
            ? "crypt_pacified"
            : "seraph_defeated"
        )
    );

  if (!isAdjacent && !bothVisitedSafe) return prevState;

  const state: GameState = structuredClone(prevState);
  const logs: LogEntry[] = [];
  state.turn += 1;
  enterNode(state, targetNodeId, logs);
  state.log = [...state.log, ...logs];
  return state;
}

export interface ParsedCommandResult {
  handled: boolean;
  nextState?: GameState;
  needsAi?: boolean;
  aiAction?: string;
}

const DIR_ALIASES: Record<string, Direction> = {
  n: "north",
  north: "north",
  s: "south",
  south: "south",
  e: "east",
  east: "east",
  w: "west",
  west: "west",
  u: "up",
  up: "up",
  d: "down",
  down: "down",
};

export function parseClassicCommand(
  prevState: GameState,
  rawInput: string
): ParsedCommandResult {
  const input = rawInput.trim();
  if (!input) return { handled: true };

  const lower = input.toLowerCase();
  const state: GameState = structuredClone(prevState);
  const node = STORY_NODES[state.currentNodeId];
  const logs: LogEntry[] = [
    {
      id: nextLogId(),
      kind: "command",
      text: `> ${input}`,
      timestamp: Date.now(),
    },
  ];

  // Number shortcut 1-4
  if (/^[1-4]$/.test(lower) && !state.combat) {
    const idx = Number(lower) - 1;
    const choices = getVisibleChoices(prevState);
    if (choices[idx]) {
      return { handled: true, nextState: executeChoice(prevState, choices[idx].id) };
    }
  }

  if (lower === "help" || lower === "?") {
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: "Commands: look · go <north|south|east|west|up|down> · inspect <object> · take <item> · use <item> · equip <item> · rest · stats · inv · attack · flee · or type any freeform action for the AI Game Master.",
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...logs];
    return { handled: true, nextState: state };
  }

  if (lower === "look" || lower === "l") {
    const exitsText = Object.entries(node.exits)
      .map(([dir, id]) => `${dir} (${STORY_NODES[id!]?.title ?? id})`)
      .join(", ");
    logs.push({
      id: nextLogId(),
      kind: "narration",
      text: `${node.description}${exitsText ? ` Exits: ${exitsText}.` : ""}`,
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...logs];
    return { handled: true, nextState: state };
  }

  if (lower === "stats" || lower === "status") {
    const eff = getEffectiveStats(state);
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `${state.player.name} (Lv ${state.player.level}) · HP ${state.player.hp}/${state.player.maxHp} · Stamina ${state.player.stamina}/${state.player.maxStamina} · STR ${eff.strength}, AGI ${eff.agility}, WIT ${eff.wit}, ARM ${eff.armor} · Gold ${state.player.gold}`,
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...logs];
    return { handled: true, nextState: state };
  }

  if (lower === "inv" || lower === "inventory") {
    const list =
      state.player.inventory
        .map((e) => `${ITEMS[e.itemId]?.name ?? e.itemId} ×${e.quantity}`)
        .join(", ") || "Empty";
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `Inventory: ${list}.`,
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...logs];
    return { handled: true, nextState: state };
  }

  if (state.combat) {
    if (lower === "attack" || lower === "strike" || lower === "hit") {
      return { handled: true, nextState: executeCombatAction(prevState, "strike") };
    }
    if (lower === "feint" || lower === "riposte") {
      return { handled: true, nextState: executeCombatAction(prevState, "feint") };
    }
    if (lower === "flee" || lower === "run") {
      return { handled: true, nextState: executeCombatAction(prevState, "flee") };
    }
  }

  // Movement
  const dirWord = lower.startsWith("go ") ? lower.slice(3).trim() : lower;
  const dir = DIR_ALIASES[dirWord];
  if (dir) {
    if (state.combat) {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: "You cannot travel while engaged in combat! Defeat your foe or flee.",
        timestamp: Date.now(),
      });
      state.log = [...state.log, ...logs];
      return { handled: true, nextState: state };
    }
    const targetId = node.exits[dir];
    if (!targetId) {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: `There is no path leading ${dir} from ${node.title}.`,
        timestamp: Date.now(),
      });
      state.log = [...state.log, ...logs];
      return { handled: true, nextState: state };
    }

    // Check if an undefeated enemy blocks forward movement
    const matchingChoice = getVisibleChoices(prevState).find(
      (c) => c.onSuccess.effects?.nextNodeId === targetId
    );
    if (matchingChoice) {
      return { handled: true, nextState: executeChoice(prevState, matchingChoice.id) };
    }
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: "Something bars that passage right now—check your available scene actions.",
      timestamp: Date.now(),
    });
    state.log = [...state.log, ...logs];
    return { handled: true, nextState: state };
  }

  if (lower.startsWith("inspect ") || lower.startsWith("examine ")) {
    const query = lower.replace(/^(inspect|examine)\s+/, "").trim();
    if (node.inspectables) {
      const matchKey = Object.keys(node.inspectables).find((k) =>
        query.includes(k.toLowerCase())
      );
      if (matchKey) {
        logs.push({
          id: nextLogId(),
          kind: "narration",
          text: node.inspectables[matchKey],
          timestamp: Date.now(),
        });
        state.log = [...state.log, ...logs];
        return { handled: true, nextState: state };
      }
    }
  }

  if (lower.startsWith("take ") || lower.startsWith("get ")) {
    const query = lower.replace(/^(take|get)\s+/, "").trim();
    const takeChoice = getVisibleChoices(prevState).find(
      (c) =>
        c.label.toLowerCase().includes(query) &&
        (c.id.includes("take") || c.id.includes("claim"))
    );
    if (takeChoice) {
      return { handled: true, nextState: executeChoice(prevState, takeChoice.id) };
    }
  }

  if (lower.startsWith("use ") || lower.startsWith("equip ")) {
    const query = lower.replace(/^(use|equip)\s+/, "").trim();
    const entry = state.player.inventory.find((e) =>
      ITEMS[e.itemId]?.name.toLowerCase().includes(query)
    );
    if (entry) {
      return { handled: true, nextState: useInventoryItem(prevState, entry.itemId) };
    }
  }

  if (lower === "rest" || lower === "camp") {
    if (state.combat) {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: "You cannot rest during combat.",
        timestamp: Date.now(),
      });
      state.log = [...state.log, ...logs];
      return { handled: true, nextState: state };
    }
    if (node.isSafeRest) {
      state.turn += 1;
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 6);
      state.player.stamina = Math.min(state.player.maxStamina, state.player.stamina + 6);
      logs.push({
        id: nextLogId(),
        kind: "narration",
        text: "You take a quiet moment in the shelter of this place, catching your breath and tending minor scrapes (+6 HP, +6 Stamina).",
        timestamp: Date.now(),
      });
    } else {
      logs.push({
        id: nextLogId(),
        kind: "system",
        text: "This exposed ground is unsafe for resting. Seek a sheltered haven like the Crossroads, Hollow, or Market.",
        timestamp: Date.now(),
      });
    }
    state.log = [...state.log, ...logs];
    return { handled: true, nextState: state };
  }

  // Otherwise hand off to AI Game Master if enabled
  return { handled: false, needsAi: true, aiAction: input };
}

export interface AiGmProposal {
  narration: string;
  dialogueSpeaker?: string;
  dialogueLine?: string;
  checkedAttribute: "none" | AttributeKey;
  difficulty: number;
  hpDeltaSuccess: number;
  hpDeltaFailure: number;
  staminaCost: number;
  xpReward: number;
  clueNote?: string;
}

export function applyAiProposal(
  prevState: GameState,
  rawAction: string,
  proposal: AiGmProposal
): GameState {
  const state: GameState = structuredClone(prevState);
  const logs: LogEntry[] = [
    {
      id: nextLogId(),
      kind: "command",
      text: `> ${rawAction}`,
      timestamp: Date.now(),
    },
  ];

  state.turn += 1;

  // Clamp deterministic bounds strictly
  const boundedStaminaCost = Math.max(0, Math.min(3, Math.round(proposal.staminaCost || 0)));
  if (boundedStaminaCost > 0) {
    state.player.stamina = Math.max(0, state.player.stamina - boundedStaminaCost);
  }

  let success = true;
  if (
    proposal.checkedAttribute === "strength" ||
    proposal.checkedAttribute === "agility" ||
    proposal.checkedAttribute === "wit"
  ) {
    const dc = Math.max(8, Math.min(18, Math.round(proposal.difficulty || 12)));
    const roll = performSkillCheck(state, proposal.checkedAttribute, dc, "Improvised Action");
    success = roll.success;
    if (roll.critical === "crit_success" && !state.flags.includes("rolled_nat_20")) {
      state.flags.push("rolled_nat_20");
    }
    logs.push({
      id: nextLogId(),
      kind: "dice",
      text: `${roll.statLabel}: d20 (${roll.d20}) + ${roll.modifier} = ${roll.total} vs DC ${roll.dc} · ${
        roll.success ? "Success" : "Complication"
      }`,
      dice: roll,
      timestamp: Date.now(),
    });
  }

  logs.push({
    id: nextLogId(),
    kind: "narration",
    text: proposal.narration,
    timestamp: Date.now(),
  });

  if (proposal.dialogueSpeaker && proposal.dialogueLine) {
    logs.push({
      id: nextLogId(),
      kind: "dialogue",
      speaker: proposal.dialogueSpeaker,
      text: proposal.dialogueLine,
      timestamp: Date.now(),
    });
  }

  const hpDelta = success
    ? Math.max(-4, Math.min(4, Math.round(proposal.hpDeltaSuccess || 0)))
    : Math.max(-5, Math.min(0, Math.round(proposal.hpDeltaFailure || 0)));

  const xp = success ? Math.max(0, Math.min(15, Math.round(proposal.xpReward || 0))) : 0;

  applyEffects(state, { hpDelta, xpGain: xp }, logs);

  if (proposal.clueNote && proposal.clueNote.trim().length > 0) {
    logs.push({
      id: nextLogId(),
      kind: "system",
      text: `Note: ${proposal.clueNote.trim()}`,
      timestamp: Date.now(),
    });
  }

  state.log = [...state.log, ...logs];
  return state;
}

export function evaluateMetaProgress(
  state: GameState,
  prevMeta: MetaProgress
): { meta: MetaProgress; newlyUnlocked: string[] } {
  const discoveredEndings = new Set(prevMeta.discoveredEndings);
  const unlockedAchievements = new Set(prevMeta.unlockedAchievements);
  const newlyUnlocked: string[] = [];

  if (state.activeEndingId) {
    discoveredEndings.add(state.activeEndingId);
  }

  const checkAch = (id: string, condition: boolean) => {
    if (condition && !unlockedAchievements.has(id)) {
      unlockedAchievements.add(id);
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) newlyUnlocked.push(def.title);
    }
  };

  checkAch("ach_first_step", state.flags.includes("ach_first_step_flag"));
  checkAch("ach_critical", state.flags.includes("rolled_nat_20"));
  checkAch("ach_victor", state.flags.includes("won_combat_once"));
  checkAch("ach_pacifist_crypt", state.flags.includes("pacifist_crypt_flag"));
  checkAch("ach_cartographer", state.visitedNodes.length >= 10);
  checkAch("ach_master_smith", state.flags.includes("vael_quest_done"));
  checkAch("ach_level_up", state.player.level >= 2);
  checkAch("ach_ending", Boolean(state.activeEndingId));

  return {
    meta: {
      discoveredEndings: Array.from(discoveredEndings),
      unlockedAchievements: Array.from(unlockedAchievements),
    },
    newlyUnlocked,
  };
}
