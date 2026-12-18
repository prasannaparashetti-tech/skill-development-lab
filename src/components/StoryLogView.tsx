import React, { useEffect, useRef, useState } from "react";
import { Dices, ShieldAlert, Sparkles, Terminal } from "lucide-react";
import { FontSizeMode, LogEntry } from "../types/game";

interface StoryLogViewProps {
  entries: LogEntry[];
  typewriterEnabled: boolean;
  fontSize: FontSizeMode;
  onTypingDone?: () => void;
}

export const StoryLogView: React.FC<StoryLogViewProps> = ({
  entries,
  typewriterEnabled,
  fontSize,
}) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastEntry = entries[entries.length - 1];
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [animatedId, setAnimatedId] = useState<string>("");

  const shouldAnimateLast =
    typewriterEnabled &&
    lastEntry &&
    (lastEntry.kind === "narration" ||
      lastEntry.kind === "scene" ||
      lastEntry.kind === "ending");

  useEffect(() => {
    if (!lastEntry) return;
    if (!shouldAnimateLast) {
      setAnimatedId(lastEntry.id);
      setRevealedCount(lastEntry.text.length);
      return;
    }

    setAnimatedId(lastEntry.id);
    setRevealedCount(0);

    const fullLen = lastEntry.text.length;
    const interval = window.setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(interval);
          return fullLen;
        }
        return Math.min(fullLen, prev + 4);
      });
    }, 16);

    return () => window.clearInterval(interval);
  }, [lastEntry?.id, shouldAnimateLast]);

  useEffect(() => {
    const handleSkip = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if ((e.code === "Space" || e.key === "Enter") && lastEntry && revealedCount < lastEntry.text.length) {
        e.preventDefault();
        setRevealedCount(lastEntry.text.length);
      }
    };
    window.addEventListener("keydown", handleSkip);
    return () => window.removeEventListener("keydown", handleSkip);
  }, [lastEntry, revealedCount]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries.length, revealedCount > 0]);

  const proseSizeClass =
    fontSize === "sm"
      ? "text-[15px] leading-[1.68]"
      : fontSize === "lg"
      ? "text-[19px] leading-[1.75]"
      : "text-[17px] leading-[1.72]";

  const isTyping =
    shouldAnimateLast &&
    lastEntry &&
    animatedId === lastEntry.id &&
    revealedCount < lastEntry.text.length;

  return (
    <div className="space-y-5">
      {entries.map((entry, idx) => {
        const isLast = idx === entries.length - 1;
        const displayText =
          isLast && isTyping ? entry.text.slice(0, revealedCount) : entry.text;

        if (entry.kind === "scene") {
          return (
            <section key={entry.id} className="pt-3 pb-1 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-stone-300/80 dark:bg-zinc-800" />
                <h3 className="font-display text-lg font-semibold text-stone-900 dark:text-zinc-100 text-center">
                  {entry.title}
                </h3>
                <div className="h-px flex-1 bg-stone-300/80 dark:bg-zinc-800" />
              </div>
              <p
                className={`font-prose text-stone-800 dark:text-zinc-200 ${proseSizeClass}`}
              >
                {displayText}
              </p>
            </section>
          );
        }

        if (entry.kind === "narration") {
          return (
            <p
              key={entry.id}
              className={`font-prose text-stone-800 dark:text-zinc-200 ${proseSizeClass}`}
            >
              {displayText}
            </p>
          );
        }

        if (entry.kind === "dialogue") {
          return (
            <div
              key={entry.id}
              className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-100/70 dark:bg-zinc-900/60 px-5 py-3.5 space-y-1"
            >
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                {entry.speaker}
              </div>
              <p
                className={`font-prose italic text-stone-800 dark:text-zinc-200 ${proseSizeClass}`}
              >
                “{entry.text}”
              </p>
            </div>
          );
        }

        if (entry.kind === "dice" && entry.dice) {
          const ok = entry.dice.success;
          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs ${
                ok
                  ? "border-emerald-300/80 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200"
                  : "border-rose-300/80 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Dices className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{entry.dice.statLabel}</span>
              </div>
              <div className="font-mono-tabular font-medium shrink-0">
                d20 ({entry.dice.d20}) + {entry.dice.modifier} = {entry.dice.total} vs DC{" "}
                {entry.dice.dc} ·{" "}
                {entry.dice.critical === "crit_success"
                  ? "Critical"
                  : entry.dice.critical === "crit_fail"
                  ? "Fumble"
                  : ok
                  ? "Success"
                  : "Failed"}
              </div>
            </div>
          );
        }

        if (entry.kind === "combat") {
          return (
            <div
              key={entry.id}
              className="rounded-lg border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 px-4 py-3 space-y-1"
            >
              {entry.title && (
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>{entry.title}</span>
                </div>
              )}
              <p className="text-sm text-stone-800 dark:text-zinc-200 leading-relaxed">
                {entry.text}
              </p>
            </div>
          );
        }

        if (entry.kind === "command") {
          return (
            <div
              key={entry.id}
              className="flex items-center gap-2 text-xs font-mono-tabular text-stone-500 dark:text-zinc-400 pt-1"
            >
              <Terminal className="w-3.5 h-3.5 shrink-0" />
              <span>{entry.text.replace(/^>\s*/, "")}</span>
            </div>
          );
        }

        if (entry.kind === "ending") {
          return (
            <div
              key={entry.id}
              className="rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50/80 dark:bg-amber-950/30 p-6 space-y-3 my-4"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>Chronicle Conclusion</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-stone-900 dark:text-zinc-100">
                {entry.title}
              </h3>
              <p
                className={`font-prose text-stone-800 dark:text-zinc-200 ${proseSizeClass}`}
              >
                {displayText}
              </p>
            </div>
          );
        }

        return (
          <div
            key={entry.id}
            className="text-xs text-stone-500 dark:text-zinc-400 py-0.5"
          >
            {entry.text}
          </div>
        );
      })}

      {isTyping && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => lastEntry && setRevealedCount(lastEntry.text.length)}
            className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline"
          >
            Skip text animation (Space)
          </button>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
