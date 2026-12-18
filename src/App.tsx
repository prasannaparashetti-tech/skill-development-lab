import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Compass,
  Feather,
  Loader2,
  Moon,
  Send,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { soundscape } from "./audio/soundscape";
import {
  EndingsModal,
  GuideModal,
  NewGameModal,
  SavesModal,
} from "./components/ModalsAndPanels";
import { HudTab, SidebarHud } from "./components/SidebarHud";
import { StoryLogView } from "./components/StoryLogView";
import { ITEMS } from "./data/items";
import { REGION_IMAGES, REGION_LABELS, STORY_NODES } from "./data/world";
import {
  AiGmProposal,
  allocateAttributePoint,
  applyAiProposal,
  checkCondition,
  CombatActionType,
  createNewGame,
  evaluateMetaProgress,
  executeChoice,
  executeCombatAction,
  getVisibleChoices,
  nextLogId,
  parseClassicCommand,
  quickTravelToNode,
  unequipSlot,
  useInventoryItem,
} from "./engine/rpgEngine";
import {
  AttributeKey,
  EquipmentSlot,
  FontSizeMode,
  GameState,
  MetaProgress,
  OriginId,
  SaveSlotData,
  ThemeMode,
} from "./types/game";

const AUTO_KEY = "ashenvale_auto_checkpoint_v1";
const SLOTS_KEY = "ashenvale_manual_slots_v1";
const META_KEY = "ashenvale_meta_v1";
const PREFS_KEY = "ashenvale_prefs_v1";

interface UserPrefs {
  theme: ThemeMode;
  fontSize: FontSizeMode;
  typewriter: boolean;
  sfx: boolean;
  ambient: boolean;
  aiGm: boolean;
}

const DEFAULT_PREFS: UserPrefs = {
  theme: "light",
  fontSize: "md",
  typewriter: true,
  sfx: true,
  ambient: false,
  aiGm: true,
};

function loadInitialState(): GameState {
  try {
    const raw = localStorage.getItem(AUTO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      if (parsed && parsed.currentNodeId && STORY_NODES[parsed.currentNodeId]) {
        return parsed;
      }
    }
  } catch {
    // ignore storage parse failure
  }
  return createNewGame("Rowan", "wayfarer");
}

function loadSlots(): (SaveSlotData | null)[] {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 3) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return [null, null, null];
}

function loadMeta(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MetaProgress;
      if (parsed && Array.isArray(parsed.discoveredEndings)) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return { discoveredEndings: [], unlockedAchievements: [] };
}

function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_PREFS;
}

export function App() {
  const [gameState, setGameState] = useState<GameState>(loadInitialState);
  const [slots, setSlots] = useState<(SaveSlotData | null)[]>(loadSlots);
  const [meta, setMeta] = useState<MetaProgress>(loadMeta);
  const [prefs, setPrefs] = useState<UserPrefs>(loadPrefs);

  const [hudTab, setHudTab] = useState<HudTab>("character");
  const [mobileHudOpen, setMobileHudOpen] = useState(false);
  const [newGameOpen, setNewGameOpen] = useState(false);
  const [savesOpen, setSavesOpen] = useState(false);
  const [endingsOpen, setEndingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const [commandInput, setCommandInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const storyContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    soundscape.setSfxEnabled(prefs.sfx);
  }, [prefs.sfx]);

  useEffect(() => {
    soundscape.toggleAmbient(prefs.ambient);
  }, [prefs.ambient]);

  // Check server AI readiness
  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => setAiAvailable(Boolean(data?.aiAvailable)))
      .catch(() => setAiAvailable(false));
  }, []);

  // Auto-checkpoint & achievements check on state change
  useEffect(() => {
    try {
      localStorage.setItem(AUTO_KEY, JSON.stringify(gameState));
    } catch {
      // ignore quota errors
    }

    const { meta: updatedMeta, newlyUnlocked } = evaluateMetaProgress(gameState, meta);
    if (newlyUnlocked.length > 0 || updatedMeta.discoveredEndings.length !== meta.discoveredEndings.length) {
      setMeta(updatedMeta);
      localStorage.setItem(META_KEY, JSON.stringify(updatedMeta));
      if (newlyUnlocked.length > 0) {
        setToastMsg(`Achievement Unlocked: ${newlyUnlocked[0]}`);
      }
    }
  }, [gameState]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const currentNode = STORY_NODES[gameState.currentNodeId] ?? STORY_NODES.crossroads;
  const regionImage = REGION_IMAGES[currentNode.region];
  const visibleChoices = useMemo(() => getVisibleChoices(gameState), [gameState]);

  useEffect(() => {
    setImgFailed(false);
  }, [regionImage]);

  const playOutcomeAudio = (prev: GameState, next: GameState) => {
    if (next.phase === "ENDED") {
      soundscape.playSfx("victory");
    } else if (next.player.hp < prev.player.hp || (next.combat && prev.combat && next.combat.enemyHp < prev.combat.enemyHp)) {
      soundscape.playSfx("hit");
    } else if (next.player.hp > prev.player.hp) {
      soundscape.playSfx("heal");
    } else if (next.log.some((l) => l.kind === "dice" && !prev.log.some((p) => p.id === l.id))) {
      soundscape.playSfx("dice");
    } else {
      soundscape.playSfx("choice");
    }
  };

  const handleChoice = (choiceId: string) => {
    setAiError(null);
    const next = executeChoice(gameState, choiceId);
    playOutcomeAudio(gameState, next);
    setGameState(next);
  };

  const handleCombatAction = (action: CombatActionType) => {
    setAiError(null);
    const next = executeCombatAction(gameState, action);
    playOutcomeAudio(gameState, next);
    setGameState(next);
  };

  const handleUseItem = (itemId: string) => {
    const next = useInventoryItem(gameState, itemId);
    playOutcomeAudio(gameState, next);
    setGameState(next);
  };

  const handleUnequip = (slot: EquipmentSlot) => {
    const next = unequipSlot(gameState, slot);
    soundscape.playSfx("choice");
    setGameState(next);
  };

  const handleAllocateStat = (stat: AttributeKey) => {
    const next = allocateAttributePoint(gameState, stat);
    soundscape.playSfx("heal");
    setGameState(next);
  };

  const handleQuickTravel = (nodeId: string) => {
    const next = quickTravelToNode(gameState, nodeId);
    if (next !== gameState) {
      soundscape.playSfx("choice");
      setGameState(next);
      setMobileHudOpen(false);
    }
  };

  // Keyboard shortcuts 1-4 for visible choices
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (newGameOpen || savesOpen || endingsOpen || guideOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (gameState.phase !== "PLAYING" || gameState.combat) return;
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const choice = visibleChoices[idx];
        if (choice && checkCondition(gameState, choice.enabledIf)) {
          e.preventDefault();
          handleChoice(choice.id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gameState, visibleChoices, newGameOpen, savesOpen, endingsOpen, guideOpen]);

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = commandInput.trim();
    if (!raw || aiLoading) return;
    setAiError(null);

    const parsed = parseClassicCommand(gameState, raw);
    if (parsed.handled) {
      setCommandInput("");
      if (parsed.nextState) {
        playOutcomeAudio(gameState, parsed.nextState);
        setGameState(parsed.nextState);
      }
      return;
    }

    if (parsed.needsAi) {
      if (!prefs.aiGm) {
        setGameState((prev) => ({
          ...prev,
          log: [
            ...prev.log,
            {
              id: nextLogId(),
              kind: "command",
              text: `> ${raw}`,
              timestamp: Date.now(),
            },
            {
              id: nextLogId(),
              kind: "system",
              text: "Unrecognized command. Type 'help' for parser commands or enable AI GM for open-ended actions.",
              timestamp: Date.now(),
            },
          ],
        }));
        setCommandInput("");
        return;
      }

      setAiLoading(true);
      try {
        const response = await fetch("/api/gm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: parsed.aiAction,
            sceneTitle: currentNode.title,
            sceneDescription: currentNode.description,
            region: REGION_LABELS[currentNode.region],
            playerName: gameState.player.name,
            playerOrigin: gameState.player.origin,
            hp: gameState.player.hp,
            maxHp: gameState.player.maxHp,
            stamina: gameState.player.stamina,
            maxStamina: gameState.player.maxStamina,
            stats: gameState.player.baseStats,
            inventoryNames: gameState.player.inventory.map(
              (item) => ITEMS[item.itemId]?.name ?? item.itemId
            ),
            activeFlags: gameState.flags,
            inCombatWith: gameState.combat?.enemyName ?? null,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || "AI Game Master request failed.");
        }

        const next = applyAiProposal(gameState, raw, data as AiGmProposal);
        playOutcomeAudio(gameState, next);
        setGameState(next);
        setCommandInput("");
      } catch (err: unknown) {
        setAiError(
          err instanceof Error ? err.message : "Could not reach AI Game Master."
        );
      } finally {
        setAiLoading(false);
      }
    }
  };

  const handleStartNewGame = (name: string, origin: OriginId) => {
    const fresh = createNewGame(name, origin);
    setGameState(fresh);
    setNewGameOpen(false);
    setAiError(null);
    soundscape.playSfx("choice");
  };

  const handleSaveSlot = (index: number) => {
    const nextSlots = [...slots];
    nextSlots[index] = {
      slotId: `slot_${index + 1}`,
      label: `Slot ${index + 1}`,
      savedAt: Date.now(),
      locationTitle: currentNode.title,
      playerName: gameState.player.name,
      level: gameState.player.level,
      turn: gameState.turn,
      state: gameState,
    };
    setSlots(nextSlots);
    localStorage.setItem(SLOTS_KEY, JSON.stringify(nextSlots));
    setToastMsg(`Saved to Manual Slot ${index + 1}`);
  };

  const handleLoadSlot = (index: number) => {
    const slot = slots[index];
    if (!slot) return;
    setGameState(slot.state);
    setToastMsg(`Loaded ${slot.playerName} (${slot.locationTitle})`);
    soundscape.playSfx("choice");
  };

  const handleDeleteSlot = (index: number) => {
    const nextSlots = [...slots];
    nextSlots[index] = null;
    setSlots(nextSlots);
    localStorage.setItem(SLOTS_KEY, JSON.stringify(nextSlots));
  };

  const consumablesInBag = gameState.player.inventory.filter((e) => {
    const item = ITEMS[e.itemId];
    return item && item.category === "consumable" && item.usableInCombat;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 transition-colors">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-stone-200 dark:border-zinc-800 bg-[#FAF7F2]/95 dark:bg-zinc-950/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#story-top"
            className="font-display text-lg font-semibold tracking-tight text-stone-900 dark:text-zinc-100 whitespace-nowrap shrink-0"
          >
            Ashenvale Chronicles
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => storyContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
              className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Story
            </button>
            <button
              type="button"
              onClick={() => setSavesOpen(true)}
              className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Saves
            </button>
            <button
              type="button"
              onClick={() => setEndingsOpen(true)}
              className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Endings
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              Guide
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNewGameOpen(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-700 hover:bg-amber-800 text-white whitespace-nowrap shrink-0 transition-colors"
            >
              New Game
            </button>
          </div>
        </div>
      </header>

      {/* Compact Workspace Toolbar */}
      <div className="border-b border-stone-200/80 dark:border-zinc-800/80 bg-stone-100/60 dark:bg-zinc-900/40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-zinc-400 min-w-0">
            <span className="font-medium text-stone-800 dark:text-zinc-200 truncate">
              {currentNode.title}
            </span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline truncate">{currentNode.chapter}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="font-mono-tabular whitespace-nowrap">Turn {gameState.turn}</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Mobile HUD Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileHudOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-stone-800 dark:text-zinc-200 whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="font-mono-tabular">
                HP {gameState.player.hp}/{gameState.player.maxHp}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSavesOpen(true)}
              className="md:hidden px-2.5 py-1.5 rounded-md border border-stone-300 dark:border-zinc-700 text-xs font-medium"
            >
              Saves
            </button>

            {/* Font size selector */}
            <div
              className="hidden sm:flex items-center rounded-md border border-stone-300 dark:border-zinc-700 overflow-hidden"
              role="group"
              aria-label="Reading font size"
            >
              {(["sm", "md", "lg"] as FontSizeMode[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, fontSize: sz }))}
                  className={`px-2 py-1 text-[11px] font-medium uppercase transition-colors ${
                    prefs.fontSize === sz
                      ? "bg-stone-800 dark:bg-zinc-200 text-white dark:text-zinc-900"
                      : "text-stone-600 dark:text-zinc-400 hover:bg-stone-200/70 dark:hover:bg-zinc-800"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {/* Typewriter toggle */}
            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, typewriter: !p.typewriter }))}
              title="Toggle typewriter text animation"
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium whitespace-nowrap transition-colors ${
                prefs.typewriter
                  ? "border-stone-400 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-100"
                  : "border-stone-200 dark:border-zinc-800 text-stone-500 dark:text-zinc-400"
              }`}
            >
              <Feather className="w-3 h-3" />
              <span>Typewriter</span>
            </button>

            {/* Audio toggle */}
            <button
              type="button"
              onClick={() =>
                setPrefs((p) => {
                  const nextOn = !(p.sfx || p.ambient);
                  return { ...p, sfx: nextOn, ambient: nextOn };
                })
              }
              aria-label={prefs.sfx || prefs.ambient ? "Mute audio" : "Enable ambient audio"}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-[11px] font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors"
            >
              {prefs.sfx || prefs.ambient ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {prefs.sfx || prefs.ambient ? "Audio On" : "Audio Off"}
              </span>
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={() =>
                setPrefs((p) => ({
                  ...p,
                  theme: p.theme === "light" ? "dark" : "light",
                }))
              }
              aria-label="Toggle light or dark theme"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-300 dark:border-zinc-700 text-[11px] font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors"
            >
              {prefs.theme === "light" ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Reading Workspace */}
      <main id="story-top" className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex gap-8 items-start">
        {/* Reading-First Story Column */}
        <div ref={storyContainerRef} className="flex-1 min-w-0">
          <div className="max-w-[68ch] mx-auto space-y-6">
            {/* Illustrated Regional Scene Banner */}
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-stone-200 dark:border-zinc-800 bg-stone-900">
              {!imgFailed ? (
                <img
                  src={regionImage}
                  alt={`${currentNode.title} in ${REGION_LABELS[currentNode.region]}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-stone-800 via-stone-900 to-zinc-950 flex flex-col items-center justify-center text-stone-300 p-6">
                  <Compass className="w-8 h-8 mb-2 opacity-60" />
                  <span className="font-display text-lg">{currentNode.title}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-5">
                <div className="text-xs text-stone-300">
                  {REGION_LABELS[currentNode.region]} · {currentNode.chapter}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-0.5 text-balance">
                  {currentNode.title}
                </h1>
              </div>
            </div>

            {/* Auto-scrolling Chronicle Log */}
            <StoryLogView
              entries={gameState.log}
              typewriterEnabled={prefs.typewriter}
              fontSize={prefs.fontSize}
            />

            {/* Decision / Combat / End-State Zone */}
            <div className="border-t border-stone-200 dark:border-zinc-800 pt-5 space-y-4">
              {gameState.phase !== "PLAYING" ? (
                <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100">
                      {gameState.phase === "ENDED"
                        ? "Chronicle Complete"
                        : "Your Journey Has Ended"}
                    </h2>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5">
                      Start a fresh chronicle to explore another path or load a saved slot.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSavesOpen(true)}
                      className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 hover:bg-stone-100 dark:hover:bg-zinc-800"
                    >
                      Load Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewGameOpen(true)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-700 hover:bg-amber-800 text-white"
                    >
                      Play Again
                    </button>
                  </div>
                </div>
              ) : gameState.combat ? (
                <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/70 bg-white dark:bg-zinc-900 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-400">
                        <Swords className="w-4 h-4" />
                        <span>Combat · Round {gameState.combat.round}</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-stone-900 dark:text-zinc-100 mt-0.5">
                        {gameState.combat.enemyName}
                      </h2>
                      <p className="text-xs text-stone-600 dark:text-zinc-400 mt-0.5">
                        Intent: {gameState.combat.enemyIntent}
                      </p>
                    </div>
                    <div className="text-right font-mono-tabular">
                      <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        HP {gameState.combat.enemyHp}/{gameState.combat.enemyMaxHp}
                      </div>
                      <div className="text-xs text-stone-500 dark:text-zinc-400">
                        Armor {gameState.combat.enemyArmor} · DC {gameState.combat.enemyDodgeDc}
                      </div>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-stone-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-rose-600 dark:bg-rose-500 transition-all duration-200"
                      style={{
                        width: `${Math.round(
                          (gameState.combat.enemyHp / gameState.combat.enemyMaxHp) * 100
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleCombatAction("strike")}
                      className="text-left p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 hover:border-amber-600 bg-stone-50 dark:bg-zinc-950/60 transition-colors"
                    >
                      <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        Heavy Strike
                      </div>
                      <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                        Strength Check · 0 Stamina
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCombatAction("feint")}
                      className="text-left p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 hover:border-amber-600 bg-stone-50 dark:bg-zinc-950/60 transition-colors"
                    >
                      <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        Feint & Riposte
                      </div>
                      <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                        Agility Check · 2 Stamina · May stagger
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCombatAction("spark")}
                      className="text-left p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 hover:border-amber-600 bg-stone-50 dark:bg-zinc-950/60 transition-colors"
                    >
                      <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        Exploit Weakness
                      </div>
                      <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                        Wit Check · 3 Stamina · Ignores armor
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCombatAction("flee")}
                      className="text-left p-3.5 rounded-xl border border-stone-200 dark:border-zinc-800 hover:border-stone-400 bg-stone-50 dark:bg-zinc-950/60 transition-colors"
                    >
                      <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                        Disengage
                      </div>
                      <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                        Agility Check · Escape battle
                      </div>
                    </button>
                  </div>

                  {consumablesInBag.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200 dark:border-zinc-800">
                      <span className="text-xs text-stone-500 dark:text-zinc-400">
                        Quick Use:
                      </span>
                      {consumablesInBag.map((entry) => {
                        const item = ITEMS[entry.itemId];
                        if (!item) return null;
                        return (
                          <button
                            key={entry.itemId}
                            type="button"
                            onClick={() => handleUseItem(entry.itemId)}
                            className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 text-xs font-medium hover:bg-stone-100 dark:hover:bg-zinc-800"
                          >
                            {item.name} ({entry.quantity})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                    Choose Your Action
                  </div>
                  <div className="grid gap-2.5">
                    {visibleChoices.map((choice, idx) => {
                      const enabled = checkCondition(gameState, choice.enabledIf);
                      const lacksStamina = Boolean(
                        choice.staminaCost && gameState.player.stamina < choice.staminaCost
                      );
                      const disabled = !enabled || lacksStamina;

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => handleChoice(choice.id)}
                          className={`group w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-start gap-3.5 min-h-[56px] ${
                            disabled
                              ? "border-stone-200 dark:border-zinc-800 bg-stone-100/60 dark:bg-zinc-900/40 opacity-60 cursor-not-allowed"
                              : "border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:border-amber-600 dark:hover:border-amber-500 hover:shadow-xs"
                          }`}
                        >
                          <span className="font-mono-tabular text-xs font-semibold w-6 h-6 rounded-md border border-stone-300 dark:border-zinc-700 flex items-center justify-center shrink-0 mt-0.5 text-stone-600 dark:text-zinc-300 group-hover:border-amber-600 group-hover:text-amber-700 dark:group-hover:text-amber-400">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-stone-900 dark:text-zinc-100 leading-snug">
                              {choice.label}
                            </div>
                            <div className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                              {!enabled && choice.lockedReason
                                ? choice.lockedReason
                                : lacksStamina
                                ? `Requires ${choice.staminaCost} Stamina`
                                : choice.subtitle ?? "Story action"}
                              {choice.staminaCost && enabled && !lacksStamina
                                ? ` · ${choice.staminaCost} Stamina`
                                : ""}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Classic Text Parser & AI Game Master Bar */}
              {gameState.phase === "PLAYING" && (
                <div className="pt-2 space-y-2">
                  <form onSubmit={handleCommandSubmit} className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={commandInput}
                        onChange={(e) => setCommandInput(e.target.value)}
                        placeholder={
                          prefs.aiGm
                            ? "Type command (look, go east, take key) or any freeform action..."
                            : "Type command (look, go east, inspect chest, rest, help)..."
                        }
                        aria-label="Text command or action input"
                        className="w-full rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-600"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, aiGm: !p.aiGm }))}
                      title={
                        aiAvailable === false
                          ? "AI Game Master requires GEMINI_API_KEY in Secrets"
                          : "Toggle AI Game Master for open-ended actions"
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        prefs.aiGm
                          ? "border-amber-600/70 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300"
                          : "border-stone-300 dark:border-zinc-700 text-stone-500 dark:text-zinc-400"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI GM</span>
                    </button>

                    <button
                      type="submit"
                      disabled={aiLoading || !commandInput.trim()}
                      aria-label="Send command"
                      className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-stone-800 dark:hover:bg-zinc-200 disabled:opacity-40 transition-colors shrink-0"
                    >
                      {aiLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  </form>

                  {aiError && (
                    <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2 text-xs text-rose-800 dark:text-rose-200">
                      {aiError}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Non-Intrusive Desktop Right Sidebar HUD */}
        <aside className="hidden lg:block w-[360px] xl:w-[380px] shrink-0 sticky top-20 h-[calc(100vh-6.5rem)] rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white/75 dark:bg-zinc-900/60 p-5">
          <SidebarHud
            state={gameState}
            activeTab={hudTab}
            onTabChange={setHudTab}
            onUseItem={handleUseItem}
            onUnequip={handleUnequip}
            onAllocateStat={handleAllocateStat}
            onQuickTravel={handleQuickTravel}
          />
        </aside>
      </main>

      {/* Mobile Collapsible HUD Drawer */}
      {mobileHudOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/60">
          <div className="w-full max-w-sm h-full bg-[#FAF7F2] dark:bg-zinc-950 border-l border-stone-200 dark:border-zinc-800 p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-zinc-100">
                <Shield className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <span>Adventurer Folio</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileHudOpen(false)}
                aria-label="Close adventurer drawer"
                className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidebarHud
                state={gameState}
                activeTab={hudTab}
                onTabChange={setHudTab}
                onUseItem={handleUseItem}
                onUnequip={handleUnequip}
                onAllocateStat={handleAllocateStat}
                onQuickTravel={handleQuickTravel}
              />
            </div>
          </div>
        </div>
      )}

      {/* Achievement / Save Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-40 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-zinc-900 px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs font-medium text-stone-900 dark:text-zinc-100">
          <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Modals */}
      <NewGameModal
        open={newGameOpen}
        onClose={() => setNewGameOpen(false)}
        onStart={handleStartNewGame}
      />
      <SavesModal
        open={savesOpen}
        onClose={() => setSavesOpen(false)}
        slots={slots}
        onSaveSlot={handleSaveSlot}
        onLoadSlot={handleLoadSlot}
        onDeleteSlot={handleDeleteSlot}
      />
      <EndingsModal
        open={endingsOpen}
        onClose={() => setEndingsOpen(false)}
        meta={meta}
      />
      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}

export default App;
