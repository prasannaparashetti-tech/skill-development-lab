import React from "react";
import { Compass, MapPin } from "lucide-react";
import { REGION_LABELS, STORY_NODES } from "../data/world";
import { GameState } from "../types/game";

interface WorldMapPanelProps {
  state: GameState;
  onQuickTravel: (nodeId: string) => void;
}

const MAP_EDGES: [string, string][] = [
  ["crossroads", "watchtower"],
  ["crossroads", "causeway_approach"],
  ["causeway_approach", "herbalist_hollow"],
  ["causeway_approach", "bellfoundry_square"],
  ["bellfoundry_square", "bellfoundry_forge"],
  ["bellfoundry_square", "scholar_study"],
  ["bellfoundry_square", "ossuary_gate"],
  ["ossuary_gate", "submerged_vault"],
  ["submerged_vault", "spire_stair"],
  ["spire_stair", "crown_altar"],
];

export const WorldMapPanel: React.FC<WorldMapPanelProps> = ({ state, onQuickTravel }) => {
  const currentNode = STORY_NODES[state.currentNodeId];
  const adjacentIds = new Set(Object.values(currentNode?.exits ?? {}));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-medium text-stone-700 dark:text-zinc-200">
          <Compass className="w-3.5 h-3.5" />
          Ashenvale Cartography
        </span>
        <span className="font-mono-tabular">
          {state.visitedNodes.length}/{Object.keys(STORY_NODES).length} charted
        </span>
      </div>

      <div className="relative rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-100/80 dark:bg-zinc-900/80 p-3">
        <svg viewBox="0 0 100 94" className="w-full h-64 overflow-visible" role="img" aria-label="World node map of Ashenvale">
          {MAP_EDGES.map(([aId, bId]) => {
            const a = STORY_NODES[aId];
            const b = STORY_NODES[bId];
            if (!a || !b) return null;
            const aVisited = state.visitedNodes.includes(aId);
            const bVisited = state.visitedNodes.includes(bId);
            const visible = aVisited || bVisited;
            if (!visible) return null;
            const bothVisited = aVisited && bVisited;
            return (
              <line
                key={`${aId}-${bId}`}
                x1={a.mapCoords.x}
                y1={a.mapCoords.y}
                x2={b.mapCoords.x}
                y2={b.mapCoords.y}
                stroke="currentColor"
                strokeWidth={bothVisited ? 1.1 : 0.7}
                strokeDasharray={bothVisited ? undefined : "2 2"}
                className={
                  bothVisited
                    ? "text-stone-400 dark:text-zinc-600"
                    : "text-stone-300 dark:text-zinc-700"
                }
              />
            );
          })}

          {Object.values(STORY_NODES).map((node) => {
            const isCurrent = node.id === state.currentNodeId;
            const isVisited = state.visitedNodes.includes(node.id);
            const isAdjacent = adjacentIds.has(node.id);
            if (!isVisited && !isAdjacent) return null;

            const canFastTravel = !state.combat && !isCurrent && isVisited;

            return (
              <g
                key={node.id}
                transform={`translate(${node.mapCoords.x}, ${node.mapCoords.y})`}
                onClick={() => {
                  if (canFastTravel) onQuickTravel(node.id);
                }}
                className={canFastTravel ? "cursor-pointer" : "cursor-default"}
              >
                <circle
                  r={isCurrent ? 4.2 : 3.1}
                  className={
                    isCurrent
                      ? "fill-amber-600 dark:fill-amber-500 stroke-white dark:stroke-zinc-950"
                      : isVisited
                      ? "fill-stone-700 dark:fill-zinc-300 stroke-stone-100 dark:stroke-zinc-900 hover:fill-amber-600"
                      : "fill-stone-300 dark:fill-zinc-700 stroke-stone-100 dark:stroke-zinc-900"
                  }
                  strokeWidth={1.2}
                />
                <text
                  y={node.mapCoords.y < 22 ? 8.5 : -6}
                  textAnchor="middle"
                  className={`text-[3.4px] font-medium select-none ${
                    isCurrent
                      ? "fill-amber-800 dark:fill-amber-300 font-semibold"
                      : isVisited
                      ? "fill-stone-700 dark:fill-zinc-300"
                      : "fill-stone-400 dark:fill-zinc-500"
                  }`}
                >
                  {isVisited ? node.title : "Uncharted"}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-2 text-xs text-stone-600 dark:text-zinc-400">
        <div className="flex items-center gap-1.5 font-medium text-stone-800 dark:text-zinc-200">
          <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>{currentNode?.title}</span>
          <span aria-hidden="true">·</span>
          <span className="text-stone-500 dark:text-zinc-400">
            {currentNode ? REGION_LABELS[currentNode.region] : ""}
          </span>
        </div>
        <p className="leading-relaxed">
          Click any previously charted node on the map to fast-travel when outside danger.
        </p>
      </div>

      <div className="border-t border-stone-200 dark:border-zinc-800 pt-3 space-y-1.5">
        <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
          Discovered Locations
        </div>
        <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
          {state.visitedNodes.map((id) => {
            const node = STORY_NODES[id];
            if (!node) return null;
            const isCurrent = id === state.currentNodeId;
            return (
              <button
                key={id}
                type="button"
                disabled={isCurrent || Boolean(state.combat)}
                onClick={() => onQuickTravel(id)}
                className={`w-full flex items-center justify-between text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${
                  isCurrent
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-medium"
                    : "hover:bg-stone-100 dark:hover:bg-zinc-800/70 text-stone-700 dark:text-zinc-300 disabled:opacity-50"
                }`}
              >
                <span className="truncate">{node.title}</span>
                <span className="text-[11px] text-stone-500 dark:text-zinc-400 shrink-0 ml-2">
                  {isCurrent ? "Here" : "Travel"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
