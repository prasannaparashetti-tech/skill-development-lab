import React, { useState } from "react";
import {
  Backpack,
  BookOpen,
  Check,
  Map,
  Plus,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { ITEMS } from "../data/items";
import { LORE_ENTRIES, QUESTS } from "../data/questsAndLore";
import { ORIGINS } from "../data/world";
import { getEffectiveStats } from "../engine/rpgEngine";
import { AttributeKey, EquipmentSlot, GameState } from "../types/game";
import { WorldMapPanel } from "./WorldMapPanel";

export type HudTab = "character" | "inventory" | "journal" | "map";

interface SidebarHudProps {
  state: GameState;
  activeTab: HudTab;
  onTabChange: (tab: HudTab) => void;
  onUseItem: (itemId: string) => void;
  onUnequip: (slot: EquipmentSlot) => void;
  onAllocateStat: (stat: AttributeKey) => void;
  onQuickTravel: (nodeId: string) => void;
}

export const SidebarHud: React.FC<SidebarHudProps> = ({
  state,
  activeTab,
  onTabChange,
  onUseItem,
  onUnequip,
  onAllocateStat,
  onQuickTravel,
}) => {
  const [journalSub, setJournalSub] = useState<"quests" | "codex">("quests");
  const { player } = state;
  const eff = getEffectiveStats(state);
  const origin = ORIGINS[player.origin];

  const hpPct = Math.round((player.hp / Math.max(1, player.maxHp)) * 100);
  const stamPct = Math.round((player.stamina / Math.max(1, player.maxStamina)) * 100);
  const xpPct = Math.round((player.xp / Math.max(1, player.xpToNext)) * 100);

  const hpStatusText =
    hpPct > 65 ? "Healthy" : hpPct > 30 ? "Wounded" : "Critical";

  const activeQuests = QUESTS.filter(
    (q) => state.flags.includes(q.startFlag) && !state.flags.includes(q.completeFlag)
  );
  const completedQuests = QUESTS.filter((q) => state.flags.includes(q.completeFlag));

  const tabs: { id: HudTab; label: string; icon: React.ReactNode }[] = [
    { id: "character", label: "Hero", icon: <User className="w-3.5 h-3.5" /> },
    { id: "inventory", label: "Gear", icon: <Backpack className="w-3.5 h-3.5" /> },
    { id: "journal", label: "Journal", icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: "map", label: "Map", icon: <Map className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex flex-col h-full">
      <div
        className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-stone-200/70 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 mb-5"
        role="tablist"
        aria-label="Character HUD sections"
      >
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(t.id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                active
                  ? "bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs"
                  : "text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto pr-0.5 space-y-5">
        {activeTab === "character" && (
          <div className="space-y-5">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
                  {player.name}
                </h2>
                <span className="font-mono-tabular text-xs font-medium text-amber-700 dark:text-amber-400">
                  Lv {player.level}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                {origin.name} · {player.gold} Gold
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-stone-700 dark:text-zinc-300">
                    Health · {hpStatusText}
                  </span>
                  <span className="font-mono-tabular text-stone-700 dark:text-zinc-200">
                    {player.hp}/{player.maxHp}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      hpPct > 65
                        ? "bg-emerald-600 dark:bg-emerald-500"
                        : hpPct > 30
                        ? "bg-amber-600 dark:bg-amber-500"
                        : "bg-rose-600 dark:bg-rose-500"
                    }`}
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-stone-700 dark:text-zinc-300">
                    Stamina
                  </span>
                  <span className="font-mono-tabular text-stone-700 dark:text-zinc-200">
                    {player.stamina}/{player.maxStamina}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-sky-600 dark:bg-sky-500 transition-all duration-200"
                    style={{ width: `${stamPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-stone-500 dark:text-zinc-400">Experience</span>
                  <span className="font-mono-tabular text-stone-500 dark:text-zinc-400">
                    {player.xp}/{player.xpToNext} XP
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-600 dark:bg-amber-500 transition-all duration-200"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-stone-200 dark:border-zinc-800 pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  Attributes
                </span>
                {player.unspentPoints > 0 && (
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    {player.unspentPoints} point available
                  </span>
                )}
              </div>

              {(["strength", "agility", "wit"] as AttributeKey[]).map((stat) => {
                const base = player.baseStats[stat];
                const total = eff[stat];
                const bonus = total - base;
                const label =
                  stat === "strength"
                    ? "Strength"
                    : stat === "agility"
                    ? "Agility"
                    : "Wit";

                return (
                  <div
                    key={stat}
                    className="flex items-center justify-between py-2 px-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60"
                  >
                    <div>
                      <div className="text-sm font-medium text-stone-800 dark:text-zinc-200">
                        {label}
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                        Base {base}
                        {bonus !== 0
                          ? ` ${bonus > 0 ? `+ ${bonus}` : `- ${Math.abs(bonus)}`} gear/status`
                          : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        +{total}
                      </span>
                      {player.unspentPoints > 0 && (
                        <button
                          type="button"
                          onClick={() => onAllocateStat(stat)}
                          aria-label={`Increase ${label}`}
                          className="p-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="flex items-center justify-between py-2 px-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60">
                <div className="flex items-center gap-2 text-sm font-medium text-stone-800 dark:text-zinc-200">
                  <Shield className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400" />
                  <span>Armor Mitigation</span>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-stone-900 dark:text-zinc-100">
                  {eff.armor}
                </span>
              </div>
            </div>

            <div className="border-t border-stone-200 dark:border-zinc-800 pt-4 space-y-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Active Conditions
              </div>
              {player.statusEffects.length === 0 ? (
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  No active buffs or ailments.
                </p>
              ) : (
                <div className="space-y-2">
                  {player.statusEffects.map((effItem) => (
                    <div
                      key={effItem.id}
                      className="p-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60"
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span
                          className={
                            effItem.kind === "buff"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-rose-700 dark:text-rose-400"
                          }
                        >
                          {effItem.kind === "buff" ? "Buff" : "Ailment"} · {effItem.name}
                        </span>
                        <span className="font-mono-tabular text-stone-500 dark:text-zinc-400">
                          {effItem.turnsRemaining}t
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 dark:text-zinc-400 mt-1">
                        {effItem.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "inventory" && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Equipped Gear
              </div>
              {(["weapon", "armor", "relic"] as EquipmentSlot[]).map((slot) => {
                const itemId = player.equipment[slot];
                const item = itemId ? ITEMS[itemId] : null;
                return (
                  <div
                    key={slot}
                    className="p-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-stone-500 dark:text-zinc-400 capitalize">
                        {slot}
                      </div>
                      <div className="text-sm font-medium text-stone-900 dark:text-zinc-100 truncate">
                        {item ? item.name : "Empty slot"}
                      </div>
                      {item && (
                        <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5 leading-snug">
                          {item.description}
                        </p>
                      )}
                    </div>
                    {item && (
                      <button
                        type="button"
                        onClick={() => onUnequip(slot)}
                        className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-stone-200 dark:border-zinc-800 pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700 dark:text-zinc-300">
                  Pack & Relics
                </span>
                <span className="font-mono-tabular text-stone-500 dark:text-zinc-400">
                  {player.gold} Gold
                </span>
              </div>
              {player.inventory.length === 0 ? (
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  Your pack is empty.
                </p>
              ) : (
                <div className="space-y-2">
                  {player.inventory.map((entry) => {
                    const item = ITEMS[entry.itemId];
                    if (!item) return null;
                    const canAct = Boolean(item.slot) || item.category === "consumable";
                    const actionLabel = item.slot ? "Equip" : "Use";

                    return (
                      <div
                        key={entry.itemId}
                        className="p-3 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-stone-900 dark:text-zinc-100">
                            <span className="truncate">{item.name}</span>
                            {entry.quantity > 1 && (
                              <span className="font-mono-tabular text-xs text-stone-500 dark:text-zinc-400">
                                ×{entry.quantity}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-stone-500 dark:text-zinc-400 capitalize mt-0.5">
                            {item.category}
                          </div>
                          <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1 leading-snug">
                            {item.description}
                          </p>
                        </div>
                        {canAct && (
                          <button
                            type="button"
                            onClick={() => onUseItem(item.id)}
                            className="px-3 py-1.5 text-xs font-medium rounded-md bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-stone-800 dark:hover:bg-zinc-200 whitespace-nowrap shrink-0 transition-colors"
                          >
                            {actionLabel}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "journal" && (
          <div className="space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-200/60 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setJournalSub("quests")}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                  journalSub === "quests"
                    ? "bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs"
                    : "text-stone-600 dark:text-zinc-400"
                }`}
              >
                Quests ({activeQuests.length})
              </button>
              <button
                type="button"
                onClick={() => setJournalSub("codex")}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                  journalSub === "codex"
                    ? "bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100 shadow-xs"
                    : "text-stone-600 dark:text-zinc-400"
                }`}
              >
                Lore ({state.unlockedLore.length})
              </button>
            </div>

            {journalSub === "quests" ? (
              <div className="space-y-4">
                {activeQuests.length === 0 && completedQuests.length === 0 && (
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    No active leads yet.
                  </p>
                )}
                {activeQuests.map((q) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 space-y-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        {q.title}
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                        {q.giver} · Active
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                      {q.summary}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {q.objectives.map((obj) => {
                        const done = state.flags.includes(obj.completedWhenFlag);
                        return (
                          <li
                            key={obj.id}
                            className={`flex items-start gap-2 text-xs ${
                              done
                                ? "text-stone-400 dark:text-zinc-500 line-through"
                                : "text-stone-700 dark:text-zinc-300"
                            }`}
                          >
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                done
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-stone-300 dark:text-zinc-700"
                              }`}
                            />
                            <span>{obj.text}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}

                {completedQuests.length > 0 && (
                  <div className="border-t border-stone-200 dark:border-zinc-800 pt-3 space-y-2">
                    <div className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                      Completed
                    </div>
                    {completedQuests.map((q) => (
                      <div
                        key={q.id}
                        className="p-3 rounded-lg border border-stone-200 dark:border-zinc-800/70 opacity-80"
                      >
                        <div className="text-xs font-medium text-stone-800 dark:text-zinc-200">
                          {q.title} · Completed
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {state.unlockedLore.length === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-zinc-400">
                    Explore landmarks and speak with locals to record lore.
                  </p>
                ) : (
                  state.unlockedLore.map((id) => {
                    const entry = LORE_ENTRIES[id];
                    if (!entry) return null;
                    return (
                      <div
                        key={id}
                        className="p-3.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                            {entry.title}
                          </span>
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-zinc-400">
                          {entry.category}
                        </div>
                        <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed pt-1">
                          {entry.summary}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "map" && (
          <WorldMapPanel state={state} onQuickTravel={onQuickTravel} />
        )}
      </div>
    </div>
  );
};
