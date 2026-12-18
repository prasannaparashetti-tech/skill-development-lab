import { AchievementDef, EndingDef, LoreEntry, QuestDefinition } from "../types/game";

export const QUESTS: QuestDefinition[] = [
  {
    id: "quest_spire_seal",
    title: "The Fractured Spire",
    giver: "Order of the Meridian",
    summary:
      "Reach the summit of the Astral Spire and decide the fate of Ashenvale's failing clockwork seal.",
    startFlag: "started_journey",
    completeFlag: "spire_resolved",
    objectives: [
      {
        id: "obj_cross_causeway",
        text: "Cross the Mossgrown Causeway into Bellfoundry Market",
        completedWhenFlag: "visited_bellfoundry",
      },
      {
        id: "obj_crypt_sigil",
        text: "Recover the Astral Clockwork Sigil from the Hollow Crypts",
        completedWhenFlag: "has_clockwork_sigil",
      },
      {
        id: "obj_ascend_spire",
        text: "Ascend the Astral Spire to the Crown Altar",
        completedWhenFlag: "reached_crown_altar",
      },
    ],
  },
  {
    id: "quest_bellfoundry_forge",
    title: "Embers of the Bellfoundry",
    giver: "Vael the Bellfounder",
    summary:
      "Vael needs the causeway cleared of the Briar Stalker or rare bronze alloy before his hearth goes cold.",
    startFlag: "met_vael",
    completeFlag: "vael_quest_done",
    objectives: [
      {
        id: "obj_stalker",
        text: "Deal with the Briar Stalker threatening the causeway",
        completedWhenFlag: "causeway_cleared",
      },
      {
        id: "obj_return_vael",
        text: "Report back to Vael at the Bellfoundry Hearth",
        completedWhenFlag: "vael_quest_done",
      },
    ],
  },
  {
    id: "quest_lyric_archive",
    title: "Echoes in the Crypt",
    giver: "Lyric the Archivist",
    summary:
      "Find Lyric's missing expedition notes and calm the Hollow Sentinel guarding the Submerged Vault.",
    startFlag: "met_lyric",
    completeFlag: "crypt_pacified",
    objectives: [
      {
        id: "obj_lantern",
        text: "Carry light into the Hollow Crypts",
        completedWhenFlag: "entered_crypts",
      },
      {
        id: "obj_sentinel",
        text: "Pass or pacify the Hollow Sentinel",
        completedWhenFlag: "crypt_pacified",
      },
    ],
  },
];

export const LORE_ENTRIES: Record<string, LoreEntry> = {
  lore_ashenvale: {
    id: "lore_ashenvale",
    title: "The Sunken Valley of Ashenvale",
    category: "Location",
    summary:
      "Once a thriving meridian observatory valley, Ashenvale began sinking into perpetual twilight after the Astral Spire's brass rings slipped out of harmonic alignment forty winters ago.",
  },
  lore_causeway: {
    id: "lore_causeway",
    title: "The Mossgrown Causeway",
    category: "Location",
    summary:
      "An ancient masonry aqueduct linking the frontier watchtower to Bellfoundry Market. When the marsh rose, thorny briar-beasts claimed its arches.",
  },
  lore_vael: {
    id: "lore_vael",
    title: "Vael, Master of Bells",
    category: "NPC",
    summary:
      "The last smith of Bellfoundry Market. Vael casts resonant bronze wards whose chimes hold back the creeping mist from the town square.",
  },
  lore_lyric: {
    id: "lore_lyric",
    title: "Lyric the Archivist",
    category: "NPC",
    summary:
      "A scholar of star-clockwork who believes the Spire was never meant to imprison the mist, only to translate celestial tides into steady seasons.",
  },
  lore_hollow_sentinel: {
    id: "lore_hollow_sentinel",
    title: "The Hollow Sentinels",
    category: "Relic",
    summary:
      "Armored automatons bound by bell-chimes to protect the vaults beneath Ashenvale. Harsh force shatters them, but resonant bronze can lull their watch.",
  },
  lore_astral_spire: {
    id: "lore_astral_spire",
    title: "The Crown Altar & Brass Rings",
    category: "Location",
    summary:
      "At the Spire's summit sits an altar of star-iron. Whoever holds the Clockwork Sigil can lock the seal shut forever—or release the sky-tide gently.",
  },
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "ach_first_step",
    title: "Into the Mist",
    description: "Leave the Crossroads of Mist and begin the journey into Ashenvale.",
  },
  {
    id: "ach_critical",
    title: "Fortune's Edge",
    description: "Roll a natural 20 on any skill or combat check.",
  },
  {
    id: "ach_victor",
    title: "Steel & Wits",
    description: "Defeat an adversary in turn-based combat.",
  },
  {
    id: "ach_pacifist_crypt",
    title: "Bell-Bound Mercy",
    description: "Bypass the Hollow Sentinel without lifting a weapon.",
  },
  {
    id: "ach_cartographer",
    title: "Valley Cartographer",
    description: "Discover at least 10 distinct locations across Ashenvale.",
  },
  {
    id: "ach_master_smith",
    title: "Bellfoundry Patron",
    description: "Earn Vael's trust and receive his masterwork craftsmanship.",
  },
  {
    id: "ach_level_up",
    title: "Seasoned Wanderer",
    description: "Reach Level 2 and refine an attribute.",
  },
  {
    id: "ach_ending",
    title: "Chronicler of Ashenvale",
    description: "Reach any ending of Ashenvale Chronicles.",
  },
];

export const ENDINGS: Record<string, EndingDef> = {
  ending_restored_seal: {
    id: "ending_restored_seal",
    title: "Ending I · The Restored Seal",
    epilogue:
      "You slot the Astral Clockwork Sigil into the Crown Altar and drive the mechanism home. With a deep bronze shudder heard across the valley, the fractured brass rings snap back into crisp geometry. The encroaching mist recoils toward the marshes, and dawn breaks clean and cold over Bellfoundry Market.",
  },
  ending_starlit_covenant: {
    id: "ending_starlit_covenant",
    title: "Ending II · The Starlit Covenant",
    epilogue:
      "Remembering Lyric's harmonic cipher, you align the Clockwork Sigil without locking the gears. The Spire sings—a low celestial chord that turns the valley's twilight into luminous starlight. Mist and meadow settle into peaceful equilibrium, and Ashenvale opens its roads to the world once more.",
  },
  ending_ashes_spire: {
    id: "ending_ashes_spire",
    title: "Ending III · Ashes of the Spire",
    epilogue:
      "Refusing to mend a flawed machine, you shatter the Crown Altar's keystone with bare force. The brass rings fall silent and plunge into the gorge in a shower of golden sparks. Freed from ancient clockwork, Ashenvale will belong wholly to the wild marsh and whatever stubborn souls choose to rebuild.",
  },
};
