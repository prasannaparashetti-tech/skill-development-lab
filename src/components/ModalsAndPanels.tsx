import React, { useState } from "react";
import { Award, CheckCircle2, Save, Trash2, X } from "lucide-react";
import { ACHIEVEMENTS, ENDINGS } from "../data/questsAndLore";
import { ORIGINS } from "../data/world";
import { MetaProgress, OriginId, SaveSlotData } from "../types/game";

interface NewGameModalProps {
  open: boolean;
  onClose: () => void;
  onStart: (name: string, origin: OriginId) => void;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({ open, onClose, onStart }) => {
  const [name, setName] = useState("Rowan");
  const [origin, setOrigin] = useState<OriginId>("wayfarer");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF7F2] dark:bg-zinc-950 p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-100">
            Begin a New Chronicle
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="hero-name"
            className="block text-xs font-semibold text-stone-700 dark:text-zinc-300"
          >
            Traveler Name
          </label>
          <input
            id="hero-name"
            type="text"
            maxLength={28}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
            Select Origin
          </div>
          <div className="grid gap-3">
            {(Object.keys(ORIGINS) as OriginId[]).map((key) => {
              const preset = ORIGINS[key];
              const selected = origin === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOrigin(key)}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    selected
                      ? "border-amber-600 bg-amber-50/70 dark:bg-amber-950/30"
                      : "border-stone-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 hover:border-stone-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                      {preset.name}
                    </span>
                    <span className="font-mono-tabular text-xs text-stone-600 dark:text-zinc-400">
                      HP {preset.maxHp} · STR {preset.baseStats.strength} · AGI{" "}
                      {preset.baseStats.agility} · WIT {preset.baseStats.wit}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                    {preset.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onStart(name, origin)}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-amber-700 hover:bg-amber-800 text-white transition-colors"
          >
            Start Adventure
          </button>
        </div>
      </div>
    </div>
  );
};

interface SavesModalProps {
  open: boolean;
  onClose: () => void;
  slots: (SaveSlotData | null)[];
  onSaveSlot: (index: number) => void;
  onLoadSlot: (index: number) => void;
  onDeleteSlot: (index: number) => void;
}

export const SavesModal: React.FC<SavesModalProps> = ({
  open,
  onClose,
  slots,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF7F2] dark:bg-zinc-950 p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-100">
            Save & Load Chronicles
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saves"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
          Your current progress is automatically checkpointed after every turn. Use manual
          slots below before major branching decisions.
        </p>

        <div className="space-y-3">
          {slots.map((slot, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/70 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                  Manual Slot {idx + 1}
                </div>
                {slot ? (
                  <>
                    <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100 truncate">
                      {slot.playerName} · {slot.locationTitle}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">
                      Lv {slot.level} · Turn {slot.turn} ·{" "}
                      {new Date(slot.savedAt).toLocaleString()}
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-stone-400 dark:text-zinc-500 mt-0.5">
                    Empty Slot
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSaveSlot(idx)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-stone-800 dark:hover:bg-zinc-200 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                {slot && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadSlot(idx);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSlot(idx)}
                      aria-label={`Delete slot ${idx + 1}`}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface EndingsModalProps {
  open: boolean;
  onClose: () => void;
  meta: MetaProgress;
}

export const EndingsModal: React.FC<EndingsModalProps> = ({ open, onClose, meta }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF7F2] dark:bg-zinc-950 p-6 shadow-xl space-y-6 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-100">
            Endings & Achievements
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-zinc-300">
            <span>Discovered Endings</span>
            <span className="font-mono-tabular">
              {meta.discoveredEndings.length}/{Object.keys(ENDINGS).length}
            </span>
          </div>
          <div className="grid gap-3">
            {Object.values(ENDINGS).map((end) => {
              const unlocked = meta.discoveredEndings.includes(end.id);
              return (
                <div
                  key={end.id}
                  className={`p-4 rounded-xl border ${
                    unlocked
                      ? "border-amber-300 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20"
                      : "border-stone-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/40 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold text-stone-900 dark:text-zinc-100">
                      {unlocked ? end.title : "Undiscovered Ending"}
                    </span>
                    {unlocked && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {unlocked
                      ? end.epilogue
                      : "Reach the Crown Altar at the summit of the Astral Spire to uncover this fate."}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-stone-200 dark:border-zinc-800 pt-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-zinc-300">
            <span>Achievements</span>
            <span className="font-mono-tabular">
              {meta.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = meta.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                    unlocked
                      ? "border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                      : "border-stone-200 dark:border-zinc-800/70 opacity-60"
                  }`}
                >
                  <Award
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      unlocked
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-stone-400 dark:text-zinc-600"
                    }`}
                  />
                  <div>
                    <div className="text-xs font-semibold text-stone-900 dark:text-zinc-100">
                      {ach.title}
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-zinc-400 mt-0.5">
                      {ach.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 dark:border-zinc-800 bg-[#FAF7F2] dark:bg-zinc-950 p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-100">
            Traveler's Guide
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed">
          <p>
            <strong>Choices & Shortcuts:</strong> Click any choice card or press keys{" "}
            <kbd className="px-1.5 py-0.5 text-xs rounded border border-stone-300 dark:border-zinc-700 font-mono-tabular">
              1
            </kbd>
            –
            <kbd className="px-1.5 py-0.5 text-xs rounded border border-stone-300 dark:border-zinc-700 font-mono-tabular">
              4
            </kbd>{" "}
            to act. Press{" "}
            <kbd className="px-1.5 py-0.5 text-xs rounded border border-stone-300 dark:border-zinc-700 font-mono-tabular">
              Space
            </kbd>{" "}
            to finish animated text immediately.
          </p>
          <p>
            <strong>Skill Checks & Combat:</strong> Skill tests roll{" "}
            <span className="font-mono-tabular">1d20 + Attribute</span> against a target DC.
            Equipping weapons, armor, and relics shifts your modifiers and mitigation.
          </p>
          <p>
            <strong>Classic Text Parser:</strong> Type commands like{" "}
            <span className="font-mono-tabular text-xs">
              look, go east, inspect chest, take key, use salve, rest, stats, inv
            </span>
            .
          </p>
          <p>
            <strong>AI Game Master:</strong> With AI GM enabled, any freeform action (such as{" "}
            <em>"listen at the bronze door for footsteps"</em>) is narrated by the server-side
            Game Master while keeping HP, stamina, and items bound to RPG rules.
          </p>
        </div>
      </div>
    </div>
  );
};
