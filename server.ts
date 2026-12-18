import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

interface GmRequestBody {
  action: string;
  sceneTitle: string;
  sceneDescription: string;
  region: string;
  playerName: string;
  playerOrigin: string;
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  stats: {
    strength: number;
    agility: number;
    wit: number;
  };
  inventoryNames: string[];
  activeFlags: string[];
  inCombatWith?: string | null;
}

const GM_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    narration: {
      type: "string",
      description:
        "Atmospheric 2-4 sentence second-person narrative outcome responding directly to the player's improvised action within the current scene.",
    },
    dialogueSpeaker: {
      type: "string",
      description:
        "Optional NPC name if an NPC speaks in response, or empty string if none.",
    },
    dialogueLine: {
      type: "string",
      description:
        "Optional spoken dialogue line from the NPC, or empty string if none.",
    },
    checkedAttribute: {
      type: "string",
      description:
        "One of: none, strength, agility, wit. Pick the attribute tested by the improvised action, or none for pure observation.",
    },
    difficulty: {
      type: "integer",
      description: "Difficulty class (DC) between 8 and 18 when checkedAttribute is not none, otherwise 0.",
    },
    hpDeltaSuccess: {
      type: "integer",
      description: "Bounded HP change on success (-4 to +4).",
    },
    hpDeltaFailure: {
      type: "integer",
      description: "Bounded HP change on failure (-5 to 0).",
    },
    staminaCost: {
      type: "integer",
      description: "Stamina spent attempting the action (0 to 3).",
    },
    xpReward: {
      type: "integer",
      description: "XP awarded for clever improvisation (0 to 15).",
    },
    clueNote: {
      type: "string",
      description:
        "Optional brief 1-sentence lore or tactical hint discovered, or empty string.",
    },
  },
  required: [
    "narration",
    "dialogueSpeaker",
    "dialogueLine",
    "checkedAttribute",
    "difficulty",
    "hpDeltaSuccess",
    "hpDeltaFailure",
    "staminaCost",
    "xpReward",
    "clueNote",
  ],
};

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== "" &&
        process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
    );
    res.json({ ok: true, aiAvailable: hasKey });
  });

  app.post("/api/gm", async (req, res) => {
    const body = req.body as Partial<GmRequestBody> | undefined;
    if (!body || typeof body.action !== "string" || body.action.trim().length === 0) {
      res.status(400).json({ error: "Action text is required." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          "AI Game Master is not configured. Add GEMINI_API_KEY in Settings > Secrets, or use standard commands and choice cards.",
      });
      return;
    }

    const sanitizedAction = body.action.trim().slice(0, 300);
    const contextPrompt = [
      `Location: ${body.sceneTitle ?? "Unknown"} (${body.region ?? "Ashenvale"})`,
      `Scene Context: ${body.sceneDescription ?? ""}`,
      `Player: ${body.playerName ?? "Traveler"} the ${body.playerOrigin ?? "Wayfarer"}`,
      `Vitals: HP ${body.hp ?? 20}/${body.maxHp ?? 20}, Stamina ${body.stamina ?? 10}/${body.maxStamina ?? 10}`,
      `Attributes: STR ${body.stats?.strength ?? 2}, AGI ${body.stats?.agility ?? 2}, WIT ${body.stats?.wit ?? 2}`,
      `Inventory: ${(body.inventoryNames ?? []).join(", ") || "Empty"}`,
      `Known Flags: ${(body.activeFlags ?? []).slice(0, 15).join(", ") || "None"}`,
      body.inCombatWith ? `Currently in combat with: ${body.inCombatWith}` : "Out of combat.",
      `Player's improvised action: "${sanitizedAction}"`,
    ].join("\n");

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are the literary Game Master of Ashenvale Chronicles, a grounded dark-fantasy text RPG. " +
          "Respond to improvised player actions with vivid, concise prose (2-4 sentences, second person 'you'). " +
          "Never invent key quest items or alter major plot progression—keep HP/stamina/XP adjustments modest and realistic. " +
          "If the action involves physical risk, stealth, or deduction, assign an appropriate checkedAttribute (strength, agility, or wit) and DC (10-16). " +
          "If it is purely observational or conversational, set checkedAttribute to 'none' and difficulty to 0.",
        input: contextPrompt,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: GM_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "Game Master returned an empty response." });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to consult the AI Game Master.";
      const status =
        message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")
          ? 403
          : message.includes("RESOURCE_EXHAUSTED")
          ? 429
          : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ashenvale Chronicles running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
