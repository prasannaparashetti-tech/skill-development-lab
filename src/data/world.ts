import { EnemyTemplate, OriginId, RegionId, StoryNode } from "../types/game";

export const REGION_IMAGES: Record<RegionId, string> = {
  crossroads: "/src/assets/images/scene_mist_crossroads_1797577096637.jpg",
  causeway: "/src/assets/images/scene_moss_causeway_1797577096856.jpg",
  bellfoundry: "/src/assets/images/scene_bellfoundry_market_1797577097485.jpg",
  crypts: "/src/assets/images/scene_hollow_crypts_1797577096804.jpg",
  spire: "/src/assets/images/scene_astral_spire_1797577097464.jpg",
};

export const REGION_LABELS: Record<RegionId, string> = {
  crossroads: "Threshold of Mist",
  causeway: "Mossgrown Causeway",
  bellfoundry: "Bellfoundry Market",
  crypts: "Hollow Crypts",
  spire: "Astral Spire",
};

export interface OriginPreset {
  id: OriginId;
  name: string;
  tagline: string;
  baseStats: { strength: number; agility: number; wit: number };
  maxHp: number;
  maxStamina: number;
  startingEquipment: {
    weapon: string | null;
    armor: string | null;
    relic: string | null;
  };
  startingInventory: { itemId: string; quantity: number }[];
  startingGold: number;
}

export const ORIGINS: Record<OriginId, OriginPreset> = {
  vanguard: {
    id: "vanguard",
    name: "Borderland Vanguard",
    tagline: "Stalwart wardens trained in heavy steel and endurance.",
    baseStats: { strength: 3, agility: 1, wit: 1 },
    maxHp: 28,
    maxStamina: 10,
    startingEquipment: {
      weapon: "traveler_blade",
      armor: "leather_jerkin",
      relic: null,
    },
    startingInventory: [{ itemId: "moonpetal_salve", quantity: 1 }],
    startingGold: 15,
  },
  wayfarer: {
    id: "wayfarer",
    name: "Marsh Wayfarer",
    tagline: "Nimble scouts who read fog, footing, and blade angles.",
    baseStats: { strength: 1, agility: 3, wit: 1 },
    maxHp: 23,
    maxStamina: 13,
    startingEquipment: {
      weapon: "traveler_blade",
      armor: null,
      relic: null,
    },
    startingInventory: [
      { itemId: "moonpetal_salve", quantity: 1 },
      { itemId: "amber_tonic", quantity: 1 },
    ],
    startingGold: 22,
  },
  archivist: {
    id: "archivist",
    name: "Meridian Archivist",
    tagline: "Scholars of star-clockwork, wards, and forgotten ciphers.",
    baseStats: { strength: 1, agility: 1, wit: 3 },
    maxHp: 20,
    maxStamina: 14,
    startingEquipment: {
      weapon: null,
      armor: null,
      relic: "archivist_satchel",
    },
    startingInventory: [
      { itemId: "amber_tonic", quantity: 2 },
      { itemId: "moonpetal_salve", quantity: 1 },
    ],
    startingGold: 20,
  },
};

export const ENEMIES: Record<string, EnemyTemplate> = {
  briar_stalker: {
    id: "briar_stalker",
    name: "Briar Stalker",
    title: "Thorn-Bound Marsh Beast",
    description:
      "A hound-sized tangle of living ironwood roots and silver thorns prowling the sunken bridge arches.",
    maxHp: 22,
    attack: 5,
    armor: 1,
    dodgeDc: 11,
    xpReward: 40,
    goldReward: 18,
    lootItemId: "briar_thorn",
    weaknessItemId: "sunstone_lantern",
    weaknessNote: "The Sunstone Lantern scorches its sap, stripping 1 armor.",
    victoryFlag: "causeway_cleared",
    victoryText:
      "With a crack of splintered bark, the Briar Stalker collapses into inert brambles, leaving the stone bridge clear.",
  },
  hollow_sentinel: {
    id: "hollow_sentinel",
    name: "Hollow Sentinel",
    title: "Bell-Bound Vault Automaton",
    description:
      "Seven feet of tarnished bronze plate driven by a chiming pendulum heart. Its halberd sweeps the crypt nave.",
    maxHp: 32,
    attack: 7,
    armor: 3,
    dodgeDc: 12,
    xpReward: 65,
    goldReward: 30,
    lootItemId: "ossary_seal",
    weaknessItemId: "silver_dagger",
    weaknessNote: "Your Silver-Edged Dagger finds the seams between its bronze plates.",
    victoryFlag: "crypt_pacified",
    victoryText:
      "Its pendulum heart shudders to a halt with one last resonant toll. The Sentinel kneels and drops its halberd.",
  },
  clockwork_seraph: {
    id: "clockwork_seraph",
    name: "Clockwork Seraph",
    title: "Fractured Spire Guardian",
    description:
      "A winged construct of gilded brass rings and crackling astral glass, sworn to bar anyone from the Crown Altar.",
    maxHp: 38,
    attack: 8,
    armor: 3,
    dodgeDc: 13,
    xpReward: 95,
    goldReward: 50,
    weaknessItemId: "sunstone_lantern",
    weaknessNote: "The Sunstone Lantern steadies your sight against its blinding arcs.",
    victoryFlag: "seraph_defeated",
    victoryText:
      "The Seraph's gilded wings fold inward like a closing pocket watch. Silence returns to the high observatory.",
  },
};

export const STORY_NODES: Record<string, StoryNode> = {
  crossroads: {
    id: "crossroads",
    title: "Crossroads of Mist",
    region: "crossroads",
    chapter: "Act I · The Borderland",
    mapCoords: { x: 18, y: 52 },
    isSafeRest: true,
    unlockLoreOnEnter: "lore_ashenvale",
    description:
      "Dusk pools along the cracked flagstones of the valley threshold. An iron lantern creaks beside a weathered signpost pointing east toward the Mossgrown Causeway and north up a bramble ridge to the ruined Watchtower. Ahead, the distant brass rings of the Astral Spire gleam faintly through the fog.",
    revisitDescription:
      "The crossroads lantern still burns steady against the valley fog. Roads branch north to the Watchtower and east toward the Mossgrown Causeway.",
    exits: {
      north: "watchtower",
      east: "causeway_approach",
    },
    inspectables: {
      signpost:
        "Carved deep into oak: 'BELLFOUNDRY MARKET — EAST. WATCHTOWER — NORTH. MIND THE BRIARS AFTER DUSK.'",
      lantern:
        "Warm whale-oil light flickers inside tarnished brass. Someone keeps this post lit even now.",
    },
    choices: [
      {
        id: "c_read_sign_wit",
        label: "Study the surveyor markings on the signpost",
        subtitle: "Wit Check · DC 11",
        visibleIf: { lacksFlags: ["studied_crossroads"] },
        skillCheck: { stat: "wit", dc: 11, label: "Surveyor's Eye" },
        onSuccess: {
          narration:
            "Beneath the weathered paint you trace fresh chalk marks left by an archivist: a warning about a briar beast on the bridge and a note that the Watchtower's iron key still hangs inside the guardroom.",
          effects: {
            addFlags: ["studied_crossroads"],
            xpGain: 15,
          },
        },
        onFailure: {
          narration:
            "The damp oak has swollen over the older carvings. You gather little beyond the direction of the market.",
          effects: { addFlags: ["studied_crossroads"] },
        },
      },
      {
        id: "c_go_watchtower",
        label: "Climb the ridge path north to the Ruined Watchtower",
        subtitle: "Explore · North",
        onSuccess: {
          narration:
            "You ascend the slick slate steps toward the skeletal silhouette of the Watchtower.",
          effects: {
            nextNodeId: "watchtower",
            addFlags: ["ach_first_step_flag"],
          },
        },
      },
      {
        id: "c_go_causeway",
        label: "Follow the cobbled road east toward the Mossgrown Causeway",
        subtitle: "Travel · East",
        onSuccess: {
          narration:
            "Mist parts around your boots as the stone road dips toward dark marsh water and weeping willows.",
          effects: {
            nextNodeId: "causeway_approach",
            addFlags: ["ach_first_step_flag"],
          },
        },
      },
    ],
  },

  watchtower: {
    id: "watchtower",
    title: "Ruined Watchtower",
    region: "crossroads",
    chapter: "Act I · The Borderland",
    mapCoords: { x: 18, y: 20 },
    description:
      "Half the watchtower's roof has fallen in, letting pale twilight spill across rusted spear-racks and a heavy ironbound chest. A narrow stone stair spirals down toward a barred postern door.",
    revisitDescription:
      "Wind whistles through the broken battlements of the Watchtower. The road back south leads to the Crossroads.",
    exits: {
      south: "crossroads",
    },
    groundItems: [
      {
        itemId: "iron_key",
        flagGiven: "took_watchtower_key",
        description: "Hanging from a bent nail beside the hearth is a heavy Watchtower Iron Key.",
      },
    ],
    inspectables: {
      chest:
        "A bolted supply chest marked with the Order of the Meridian seal. Its latch is rusted tight.",
    },
    choices: [
      {
        id: "c_take_iron_key",
        label: "Take the Watchtower Iron Key from the hearth nail",
        subtitle: "Item · Quest Key",
        visibleIf: { lacksFlags: ["took_watchtower_key"] },
        onSuccess: {
          narration:
            "You lift the cold iron key from its hook. Its twin-owl crest feels surprisingly well oiled.",
          effects: {
            addFlags: ["took_watchtower_key"],
            giveItems: [{ itemId: "iron_key", quantity: 1 }],
            xpGain: 15,
          },
        },
      },
      {
        id: "c_pry_chest",
        label: "Force the rusted supply chest open",
        subtitle: "Strength Check · DC 12",
        visibleIf: { lacksFlags: ["opened_tower_chest"] },
        skillCheck: { stat: "strength", dc: 12, label: "Pry Iron Latch" },
        staminaCost: 2,
        onSuccess: {
          narration:
            "With a sharp metallic snap the corroded hasp gives way. Inside, wrapped in oiled canvas, lie a Silver-Edged Dagger and a flask of Moonpetal Salve.",
          effects: {
            addFlags: ["opened_tower_chest"],
            giveItems: [
              { itemId: "silver_dagger", quantity: 1 },
              { itemId: "moonpetal_salve", quantity: 1 },
            ],
            xpGain: 25,
          },
        },
        onFailure: {
          narration:
            "The iron lid refuses to budge and the jagged edge scrapes your knuckles.",
          effects: {
            hpDelta: -3,
            addStatus: {
              id: "bruised",
              name: "Scraped Knuckles",
              kind: "debuff",
              description: "-1 Strength for 2 turns.",
              duration: 2,
              statMod: { strength: -1 },
            },
          },
        },
      },
      {
        id: "c_unlock_chest_key",
        label: "Unlock the supply chest using the Watchtower Iron Key",
        subtitle: "Uses: Watchtower Iron Key",
        visibleIf: {
          lacksFlags: ["opened_tower_chest"],
          hasItem: "iron_key",
        },
        onSuccess: {
          narration:
            "The Iron Key turns cleanly in the lock. Inside rest a Silver-Edged Dagger and a vial of Moonpetal Salve.",
          effects: {
            addFlags: ["opened_tower_chest"],
            giveItems: [
              { itemId: "silver_dagger", quantity: 1 },
              { itemId: "moonpetal_salve", quantity: 1 },
            ],
            xpGain: 25,
          },
        },
      },
      {
        id: "c_return_crossroads",
        label: "Descend south back to the Crossroads of Mist",
        subtitle: "Travel · South",
        onSuccess: {
          narration: "You carefully pick your way down the wet stone steps.",
          effects: { nextNodeId: "crossroads" },
        },
      },
    ],
  },

  causeway_approach: {
    id: "causeway_approach",
    title: "Mossgrown Causeway",
    region: "causeway",
    chapter: "Act I · The Sunken Marsh",
    mapCoords: { x: 42, y: 52 },
    unlockLoreOnEnter: "lore_causeway",
    description:
      "An arched stone causeway spans a mirror-still expanse of black marsh water. Fireflies drift beneath drooping willows. Halfway across the span, thick thorny vines shift with unnatural purpose—a Briar Stalker crouches behind a toppled balustrade, guarding the road to Bellfoundry Market.",
    revisitDescription:
      "The moss-covered arches of the causeway stand peaceful above the dark marsh. East lies Bellfoundry Market; south, a narrow plank trail winds toward an Herbalist's Hollow.",
    exits: {
      west: "crossroads",
      east: "bellfoundry_square",
      south: "herbalist_hollow",
    },
    choices: [
      {
        id: "c_fight_stalker",
        label: "Confront the Briar Stalker on the bridge",
        subtitle: "Combat Encounter",
        visibleIf: { lacksFlags: ["causeway_cleared"] },
        onSuccess: {
          narration:
            "You step onto the mossy arch and draw steel. The Briar Stalker uncoils with a hiss of snapping thorns!",
          effects: { startCombatEnemyId: "briar_stalker" },
        },
      },
      {
        id: "c_sneak_causeway",
        label: "Slip beneath the lower bridge arches using the willow roots",
        subtitle: "Agility Check · DC 13",
        visibleIf: { lacksFlags: ["causeway_cleared"] },
        skillCheck: { stat: "agility", dc: 13, label: "Marsh Shadow" },
        staminaCost: 2,
        onSuccess: {
          narration:
            "Balancing on half-submerged pilings, you glide silently beneath the arch while the Stalker sniffs the mist above. You emerge unscathed on the eastern bank!",
          effects: {
            addFlags: ["causeway_bypassed"],
            xpGain: 30,
            nextNodeId: "bellfoundry_square",
          },
        },
        onFailure: {
          narration:
            "A slick stone gives way! Venomous marsh thorns rake your shoulder before you scramble back onto the bank, and the Stalker lunges!",
          effects: {
            hpDelta: -4,
            addStatus: {
              id: "poisoned",
              name: "Briar Venom",
              kind: "debuff",
              description: "Lose 2 HP per turn for 3 turns.",
              duration: 3,
              hpPerTurn: -2,
            },
            startCombatEnemyId: "briar_stalker",
          },
        },
      },
      {
        id: "c_detour_hollow",
        label: "Follow the plank path south to the Herbalist's Hollow",
        subtitle: "Explore · South",
        onSuccess: {
          narration:
            "You step off the main masonry onto weathered cedar planks leading between glowing reed beds.",
          effects: { nextNodeId: "herbalist_hollow" },
        },
      },
      {
        id: "c_cross_to_market",
        label: "Cross the cleared causeway east to Bellfoundry Market",
        subtitle: "Travel · East",
        visibleIf: { hasFlags: ["causeway_cleared"] },
        onSuccess: {
          narration:
            "With the bridge safe, the warm glow of town lanterns beckons just ahead.",
          effects: { nextNodeId: "bellfoundry_square" },
        },
      },
      {
        id: "c_back_crossroads",
        label: "Return west to the Crossroads of Mist",
        subtitle: "Travel · West",
        onSuccess: {
          narration: "You retrace your steps along the damp cobbles.",
          effects: { nextNodeId: "crossroads" },
        },
      },
    ],
  },

  herbalist_hollow: {
    id: "herbalist_hollow",
    title: "Herbalist's Hollow",
    region: "causeway",
    chapter: "Act I · The Sunken Marsh",
    mapCoords: { x: 42, y: 78 },
    isSafeRest: true,
    description:
      "A dry limestone alcove sheltered by ancient willow boughs. Glass drying racks and bundles of silver moonpetal hang undisturbed beside a cold stone basin fed by a clear spring.",
    revisitDescription:
      "The spring murmurs softly in the limestone alcove. A safe place to catch your breath.",
    exits: {
      north: "causeway_approach",
    },
    choices: [
      {
        id: "c_brew_salve",
        label: "Gather moonpetal leaves and distill a healing salve",
        subtitle: "Wit Check · DC 10",
        visibleIf: { lacksFlags: ["brewed_hollow_salve"] },
        skillCheck: { stat: "wit", dc: 10, label: "Herbal Distillation" },
        onSuccess: {
          narration:
            "You bruise the silver leaves in spring water and bottle a clean dose of Moonpetal Salve plus a pocketful of amber coins left in an apothecary jar.",
          effects: {
            addFlags: ["brewed_hollow_salve"],
            giveItems: [{ itemId: "moonpetal_salve", quantity: 1 }],
            goldDelta: 12,
            xpGain: 20,
          },
        },
        onFailure: {
          narration:
            "You bruise the leaves too roughly, spoiling the extract, though the cool spring water still refreshes you.",
          effects: {
            addFlags: ["brewed_hollow_salve"],
            hpDelta: 3,
          },
        },
      },
      {
        id: "c_rest_hollow",
        label: "Rest beside the spring to mend wounds and restore stamina",
        subtitle: "Safe Camp · Full Recovery",
        onSuccess: {
          narration:
            "The quiet shelter of the willows steadies your pulse. You bandage scrapes and drink deeply from the spring.",
          effects: {
            hpDelta: 12,
            staminaDelta: 8,
            cureStatusId: "poisoned",
          },
        },
      },
      {
        id: "c_leave_hollow",
        label: "Head north back to the Mossgrown Causeway",
        subtitle: "Travel · North",
        onSuccess: {
          narration: "You walk the cedar planks back toward the stone bridge.",
          effects: { nextNodeId: "causeway_approach" },
        },
      },
    ],
  },

  bellfoundry_square: {
    id: "bellfoundry_square",
    title: "Bellfoundry Market",
    region: "bellfoundry",
    chapter: "Act II · The Lantern Town",
    mapCoords: { x: 64, y: 52 },
    isSafeRest: true,
    description:
      "Rain-slick cobblestones catch the warm amber spill of hanging brass lanterns. Though most shutters are barred against the twilight, the great archway of the Bellfoundry glows like an ember. Near the town well, a cloaked scholar pores over star-charts.",
    revisitDescription:
      "Amber lanterns sway gently over Bellfoundry Square. Roads lead west to the Causeway, north into the Bellfoundry Hearth, south to the Scholar's Study, and east toward the Hollow Crypts.",
    exits: {
      west: "causeway_approach",
      north: "bellfoundry_forge",
      south: "scholar_study",
      east: "ossuary_gate",
    },
    dialogueOnEnter: {
      speaker: "Lyric the Archivist",
      text: "Hold—a traveler from beyond the mist! If you have a lantern or steady wits, step over to my study south of the square. The Spire's rings won't hold another moon.",
      onlyIfLacksFlag: "visited_bellfoundry",
    },
    choices: [
      {
        id: "c_enter_forge",
        label: "Step north into Vael's Bellfoundry Hearth",
        subtitle: "NPC · Smith & Merchant",
        onSuccess: {
          narration:
            "Heat and the smell of molten bronze greet you beneath the stone archway.",
          effects: {
            nextNodeId: "bellfoundry_forge",
            addFlags: ["visited_bellfoundry"],
          },
        },
      },
      {
        id: "c_enter_study",
        label: "Join Lyric the Archivist in the Lantern Study south of the square",
        subtitle: "NPC · Lore & Main Quest",
        onSuccess: {
          narration:
            "You duck beneath a cedar awning into a room lined with brass astrolabes and damp vellum.",
          effects: {
            nextNodeId: "scholar_study",
            addFlags: ["visited_bellfoundry"],
          },
        },
      },
      {
        id: "c_buy_tonic",
        label: "Purchase a Spiced Amber Tonic from the night stall (15 Gold)",
        subtitle: "Merchant · 15 Gold",
        enabledIf: { minGold: 15 },
        lockedReason: "Requires 15 Gold",
        onSuccess: {
          narration:
            "An elderly apothecary slides a warm stoppered flask across the shuttered counter in exchange for coin.",
          effects: {
            goldDelta: -15,
            giveItems: [{ itemId: "amber_tonic", quantity: 1 }],
            addFlags: ["visited_bellfoundry"],
          },
        },
      },
      {
        id: "c_east_crypts",
        label: "Take the sunken stair east toward the Hollow Crypts",
        subtitle: "Travel · East",
        onSuccess: {
          narration:
            "Cold subterranean air rises from a moss-rimmed archway beyond the market gate.",
          effects: {
            nextNodeId: "ossuary_gate",
            addFlags: ["visited_bellfoundry", "entered_crypts"],
          },
        },
      },
    ],
  },

  bellfoundry_forge: {
    id: "bellfoundry_forge",
    title: "Vael's Bellfoundry Hearth",
    region: "bellfoundry",
    chapter: "Act II · The Lantern Town",
    mapCoords: { x: 64, y: 24 },
    isSafeRest: true,
    unlockLoreOnEnter: "lore_vael",
    description:
      "A cavernous stone smithy dominated by a roaring crucible and three suspended bronze bells. Vael—broad-shouldered, soot-streaked, and sharp-eyed—turns a glowing clapper on the anvil.",
    dialogueOnEnter: {
      speaker: "Vael the Bellfounder",
      text: "So you crossed the causeway alive. Good. That thorny beast out there has scared off half my charcoal runners.",
      onlyIfLacksFlag: "met_vael",
    },
    exits: {
      south: "bellfoundry_square",
    },
    choices: [
      {
        id: "c_vael_reward",
        label: "Show Vael proof that the Briar Stalker is defeated",
        subtitle: "Quest Complete · Masterwork Gear",
        visibleIf: {
          hasFlags: ["causeway_cleared"],
          lacksFlags: ["vael_quest_done"],
        },
        onSuccess: {
          narration:
            "Vael examines the Heartwood Briar Spine and breaks into a rare grin. He unlocks an oak rack behind his anvil and presses a resonant hauberk and bronze clapper into your hands.",
          dialogue: {
            speaker: "Vael the Bellfounder",
            text: "You've earned Bellmetal Hauberk—and take this Resonant Bell Clapper. If you wake the Sentinel down in the Crypts, chime that bronze instead of wasting your blood.",
          },
          effects: {
            addFlags: ["met_vael", "vael_quest_done"],
            giveItems: [
              { itemId: "foundry_mail", quantity: 1 },
              { itemId: "ossary_seal", quantity: 1 },
            ],
            xpGain: 45,
          },
        },
      },
      {
        id: "c_vael_buy_halberd",
        label: "Commission Vael's Sunforged Blade (40 Gold)",
        subtitle: "Equipment · +3 STR, +1 WIT",
        visibleIf: { lacksFlags: ["bought_sunforged"] },
        enabledIf: { minGold: 40 },
        lockedReason: "Requires 40 Gold",
        onSuccess: {
          narration:
            "Vael quenches a gleaming bronze-inlaid blade in oil and hands it over hilt-first.",
          effects: {
            addFlags: ["met_vael", "bought_sunforged"],
            goldDelta: -40,
            giveItems: [{ itemId: "sunforged_halberd", quantity: 1 }],
            xpGain: 20,
          },
        },
      },
      {
        id: "c_vael_lantern_wit",
        label: "Help Vael tune the harmonic ward bell",
        subtitle: "Wit Check · DC 12",
        visibleIf: { lacksFlags: ["tuned_vael_bell"] },
        skillCheck: { stat: "wit", dc: 12, label: "Harmonic Tuning" },
        onSuccess: {
          narration:
            "You strike the rim at exact quarter-intervals while Vael files the lip. The resulting chord rings pure and clear—he rewards your ear with a Sunstone Lantern!",
          effects: {
            addFlags: ["met_vael", "tuned_vael_bell"],
            giveItems: [{ itemId: "sunstone_lantern", quantity: 1 }],
            xpGain: 30,
          },
        },
        onFailure: {
          narration:
            "The overtone wobbles slightly, though Vael nods in appreciation for the extra hands and slides you 10 gold for your trouble.",
          effects: {
            addFlags: ["met_vael", "tuned_vael_bell"],
            goldDelta: 10,
          },
        },
      },
      {
        id: "c_leave_forge",
        label: "Return south to Bellfoundry Market Square",
        subtitle: "Travel · South",
        onSuccess: {
          narration: "You step back out into the cool lantern-lit square.",
          effects: { nextNodeId: "bellfoundry_square", addFlags: ["met_vael"] },
        },
      },
    ],
  },

  scholar_study: {
    id: "scholar_study",
    title: "Lyric's Lantern Study",
    region: "bellfoundry",
    chapter: "Act II · The Lantern Town",
    mapCoords: { x: 64, y: 78 },
    isSafeRest: true,
    unlockLoreOnEnter: "lore_lyric",
    description:
      "Stacks of tide-tables and brass celestial spheres crowd a cedar table. Lyric adjusts silver spectacles and unrolls a blueprint of the Astral Spire.",
    dialogueOnEnter: {
      speaker: "Lyric the Archivist",
      text: "Listen closely: the Clockwork Sigil lies beneath the Hollow Crypts to the east. Without it, nobody can reset—or harmonize—the Spire's Crown Altar.",
      onlyIfLacksFlag: "met_lyric",
    },
    exits: {
      north: "bellfoundry_square",
    },
    choices: [
      {
        id: "c_lyric_cipher",
        label: "Decode Lyric's star-harmonic cipher for the Crown Altar",
        subtitle: "Wit Check · DC 13",
        visibleIf: { lacksFlags: ["learned_star_cipher"] },
        skillCheck: { stat: "wit", dc: 13, label: "Star-Harmonic Cipher" },
        onSuccess: {
          narration:
            "Through patience and geometric precision, you trace the hidden third setting on Lyric's blueprint—a harmonic resonance that calms the Spire without locking the sky!",
          dialogue: {
            speaker: "Lyric the Archivist",
            text: "Remarkable! Keep that alignment in mind when you reach the Crown Altar. It could save both the town and the valley.",
          },
          effects: {
            addFlags: ["met_lyric", "learned_star_cipher"],
            xpGain: 35,
            unlockLoreId: "lore_astral_spire",
          },
        },
        onFailure: {
          narration:
            "The archaic notation blurs together, though Lyric still marks the Crypt entrance clearly on your map and hands you an Amber Tonic.",
          effects: {
            addFlags: ["met_lyric"],
            giveItems: [{ itemId: "amber_tonic", quantity: 1 }],
          },
        },
      },
      {
        id: "c_lyric_rest",
        label: "Rest by Lyric's hearth and organize your notes",
        subtitle: "Safe Camp · Recover HP & Stamina",
        onSuccess: {
          narration:
            "A mug of spiced tea and dry warmth restore your vigor.",
          effects: {
            addFlags: ["met_lyric"],
            hpDelta: 10,
            staminaDelta: 8,
          },
        },
      },
      {
        id: "c_leave_study",
        label: "Step north back into Bellfoundry Market",
        subtitle: "Travel · North",
        onSuccess: {
          narration: "You step out into the damp twilight of the square.",
          effects: { nextNodeId: "bellfoundry_square", addFlags: ["met_lyric"] },
        },
      },
    ],
  },

  ossuary_gate: {
    id: "ossuary_gate",
    title: "Ossuary Gate",
    region: "crypts",
    chapter: "Act III · Beneath the Stones",
    mapCoords: { x: 82, y: 52 },
    unlockLoreOnEnter: "lore_hollow_sentinel",
    description:
      "Tall carved pillars frame a subterranean mirror-pool fed by a sliver of silver moonlight overhead. Ahead, blocking the bronze doorway of the Submerged Vault, stands the Hollow Sentinel—its pendulum heart ticking like a slow funeral bell.",
    revisitDescription:
      "Pale moonlight shimmers across the shallow reflecting pool of the Ossuary Gate. East leads into the Submerged Vault; west climbs back to Bellfoundry Market.",
    exits: {
      west: "bellfoundry_square",
      east: "submerged_vault",
    },
    choices: [
      {
        id: "c_chime_sentinel",
        label: "Strike the Resonant Bell Clapper to lull the Hollow Sentinel",
        subtitle: "Uses: Resonant Bell Clapper · Pacifist",
        visibleIf: {
          hasItem: "ossary_seal",
          lacksFlags: ["crypt_pacified"],
        },
        onSuccess: {
          narration:
            "You tap Vael's bronze clapper against a carved pillar. A deep, velvet vibration ripples across the water. The Hollow Sentinel tilts its helm, lowers its halberd in formal salute, and steps aside.",
          effects: {
            addFlags: ["crypt_pacified", "pacifist_crypt_flag"],
            xpGain: 55,
          },
        },
      },
      {
        id: "c_sneak_sentinel",
        label: "Shadow-step around the pillars while its pendulum swings away",
        subtitle: "Agility Check · DC 14",
        visibleIf: { lacksFlags: ["crypt_pacified"] },
        skillCheck: { stat: "agility", dc: 14, label: "Pendulum Timing" },
        staminaCost: 3,
        onSuccess: {
          narration:
            "Counting every third tick of its bronze heart, you slip across the wet flagstones unseen and slip past the vault threshold!",
          effects: {
            addFlags: ["crypt_pacified", "pacifist_crypt_flag"],
            xpGain: 45,
            nextNodeId: "submerged_vault",
          },
        },
        onFailure: {
          narration:
            "Your boot splashes in the shallow pool—the Sentinel pivots instantly and raises its bronze halberd!",
          effects: {
            hpDelta: -4,
            startCombatEnemyId: "hollow_sentinel",
          },
        },
      },
      {
        id: "c_fight_sentinel",
        label: "Challenge the Hollow Sentinel in open combat",
        subtitle: "Combat Encounter",
        visibleIf: { lacksFlags: ["crypt_pacified"] },
        onSuccess: {
          narration:
            "You plant your feet on the slick stone as the bronze colossus advances with a ringing stride.",
          effects: { startCombatEnemyId: "hollow_sentinel" },
        },
      },
      {
        id: "c_enter_vault",
        label: "Proceed east into the Submerged Vault",
        subtitle: "Travel · East",
        visibleIf: { hasFlags: ["crypt_pacified"] },
        onSuccess: {
          narration: "You pass beneath the open bronze archway.",
          effects: { nextNodeId: "submerged_vault" },
        },
      },
      {
        id: "c_back_market",
        label: "Climb west back to Bellfoundry Market",
        subtitle: "Travel · West",
        onSuccess: {
          narration: "You ascend the mossy stair toward the town lanterns.",
          effects: { nextNodeId: "bellfoundry_square" },
        },
      },
    ],
  },

  submerged_vault: {
    id: "submerged_vault",
    title: "Submerged Vault",
    region: "crypts",
    chapter: "Act III · Beneath the Stones",
    mapCoords: { x: 82, y: 78 },
    description:
      "At the heart of the sunken sanctuary rests an obsidian plinth bathed in cold starlight from an overhead oculus. Upon velvet-lined bronze sits the Astral Clockwork Sigil—its crystalline teeth rotating slowly in mid-air. Beyond the chamber, a steep mountain stair climbs north toward the Astral Spire.",
    revisitDescription:
      "The obsidian plinth stands silent beneath the high stone oculus. North climbs toward the Astral Spire; west returns to the Ossuary Gate.",
    exits: {
      west: "ossuary_gate",
      north: "spire_stair",
    },
    choices: [
      {
        id: "c_claim_sigil",
        label: "Claim the Astral Clockwork Sigil from the plinth",
        subtitle: "Key Quest Artifact",
        visibleIf: { lacksFlags: ["has_clockwork_sigil"] },
        onSuccess: {
          narration:
            "As your fingers close around the crystalline gear, a gentle harmonic warmth pulses up your arm. The way to the Astral Spire now opens.",
          effects: {
            addFlags: ["has_clockwork_sigil"],
            giveItems: [{ itemId: "clockwork_sigil", quantity: 1 }],
            xpGain: 45,
          },
        },
      },
      {
        id: "c_search_reliquary",
        label: "Inspect the flooded alcove with light or keen eyes",
        subtitle: "Wit Check · DC 11",
        visibleIf: { lacksFlags: ["looted_vault_alcove"] },
        skillCheck: { stat: "wit", dc: 11, label: "Vault Scrutiny" },
        onSuccess: {
          narration:
            "Tucked behind a fallen tablet you recover a Sunstone Lantern (if not already carried) or an Amber Tonic and 25 ancient silver coins.",
          effects: {
            addFlags: ["looted_vault_alcove"],
            giveItems: [{ itemId: "amber_tonic", quantity: 1 }],
            goldDelta: 25,
            xpGain: 20,
          },
        },
        onFailure: {
          narration:
            "The murky water hides only shattered pottery and cold stone.",
          effects: { addFlags: ["looted_vault_alcove"] },
        },
      },
      {
        id: "c_ascend_spire_stair",
        label: "Climb the mountain stair north to the Astral Spire",
        subtitle: "Travel · North (Finale)",
        visibleIf: { hasFlags: ["has_clockwork_sigil"] },
        onSuccess: {
          narration:
            "You emerge from the crypts onto a wind-scoured switchback clinging to the cliff beneath the towering Spire.",
          effects: { nextNodeId: "spire_stair" },
        },
      },
      {
        id: "c_back_ossuary",
        label: "Return west to the Ossuary Gate",
        subtitle: "Travel · West",
        onSuccess: {
          narration: "You wade back through the shallow reflecting pool.",
          effects: { nextNodeId: "ossuary_gate" },
        },
      },
    ],
  },

  spire_stair: {
    id: "spire_stair",
    title: "Shattered Spire Stair",
    region: "spire",
    chapter: "Act IV · The Astral Spire",
    mapCoords: { x: 82, y: 24 },
    unlockLoreOnEnter: "lore_astral_spire",
    description:
      "Gale-force starlight whips past obsidian buttresses high above the sleeping valley. Halfway up the helical steps to the Crown Altar, a Clockwork Seraph unfolds wings of brass and crackling azure light, barring the summit.",
    revisitDescription:
      "The obsidian stair spirals up into clear, star-filled air toward the Crown Altar.",
    exits: {
      south: "submerged_vault",
      up: "crown_altar",
    },
    choices: [
      {
        id: "c_fight_seraph",
        label: "Engage the Clockwork Seraph in battle",
        subtitle: "Boss Combat",
        visibleIf: { lacksFlags: ["seraph_defeated"] },
        onSuccess: {
          narration:
            "Brass feathers chime like drawn rapiers as the Clockwork Seraph dives toward the stair!",
          effects: { startCombatEnemyId: "clockwork_seraph" },
        },
      },
      {
        id: "c_present_sigil_wit",
        label: "Hold aloft the Astral Sigil and speak the Meridian Passcode",
        subtitle: "Wit Check · DC 14",
        visibleIf: {
          hasItem: "clockwork_sigil",
          lacksFlags: ["seraph_defeated"],
        },
        skillCheck: { stat: "wit", dc: 14, label: "Meridian Authority" },
        onSuccess: {
          narration:
            "The Seraph scans the rotating crystalline Sigil in your palm. Its azure glare softens to amber, and it folds its wings to let you pass.",
          effects: {
            addFlags: ["seraph_defeated"],
            xpGain: 75,
          },
        },
        onFailure: {
          narration:
            "Your cadence falters on the final syllable—the Seraph shrieks a warning chord and attacks!",
          effects: {
            hpDelta: -3,
            startCombatEnemyId: "clockwork_seraph",
          },
        },
      },
      {
        id: "c_ascend_altar",
        label: "Ascend the final spiral up to the Crown Altar",
        subtitle: "Travel · Up (Climax)",
        visibleIf: { hasFlags: ["seraph_defeated"] },
        onSuccess: {
          narration:
            "You step onto the open stone dais beneath colossal rotating rings of glowing brass.",
          effects: {
            nextNodeId: "crown_altar",
            addFlags: ["reached_crown_altar"],
          },
        },
      },
      {
        id: "c_descend_vault",
        label: "Descend south back to the Submerged Vault",
        subtitle: "Travel · South",
        onSuccess: {
          narration: "You climb back down beneath the cliff shelf.",
          effects: { nextNodeId: "submerged_vault" },
        },
      },
    ],
  },

  crown_altar: {
    id: "crown_altar",
    title: "The Crown Altar",
    region: "spire",
    chapter: "Finale · Judgment of Ashenvale",
    mapCoords: { x: 50, y: 12 },
    description:
      "At the pinnacle of Ashenvale, the night sky stretches unobstructed from horizon to horizon. Three concentric brass rings turn unevenly around an empty socket in the star-iron altar. The valley's fate awaits your hand.",
    exits: {
      down: "spire_stair",
    },
    choices: [
      {
        id: "c_ending_covenant",
        label: "Set the Clockwork Sigil using Lyric's Star-Harmonic Alignment",
        subtitle: "Ending II · Requires Star-Harmonic Cipher",
        visibleIf: { hasFlags: ["learned_star_cipher"] },
        onSuccess: {
          narration:
            "Guided by Lyric's geometric cipher, you seat the Sigil gently into the third harmonic notch.",
          effects: {
            addFlags: ["spire_resolved"],
            triggerEndingId: "ending_starlit_covenant",
          },
        },
      },
      {
        id: "c_ending_restored",
        label: "Lock the Clockwork Sigil firmly to restore the ancient Seal",
        subtitle: "Ending I · Requires Astral Clockwork Sigil",
        visibleIf: { hasItem: "clockwork_sigil" },
        onSuccess: {
          narration:
            "You press the crystalline gear straight into the primary socket and throw the iron locking lever.",
          effects: {
            addFlags: ["spire_resolved"],
            triggerEndingId: "ending_restored_seal",
          },
        },
      },
      {
        id: "c_ending_ashes",
        label: "Shatter the Crown Altar's keystone and free the valley from the Spire",
        subtitle: "Ending III · Strength Check DC 11",
        skillCheck: { stat: "strength", dc: 11, label: "Shatter Star-Iron" },
        onSuccess: {
          narration:
            "With a thunderous strike you split the star-iron cradle down its seam!",
          effects: {
            addFlags: ["spire_resolved"],
            triggerEndingId: "ending_ashes_spire",
          },
        },
        onFailure: {
          narration:
            "The star-iron rings painfully against your palms, bruising you—yet the crack widens enough for you to finish the blow on the follow-through!",
          effects: {
            hpDelta: -4,
            addFlags: ["spire_resolved"],
            triggerEndingId: "ending_ashes_spire",
          },
        },
      },
    ],
  },
};
