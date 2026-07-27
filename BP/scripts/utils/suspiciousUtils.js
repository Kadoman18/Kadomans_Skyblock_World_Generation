import { world } from "@minecraft/server";
import { debugMsg } from "./debugUtils";

/**@type {import("../utils/typedefs").SuspiciousLootTable} */
const susLoot = {
	sand: {
		default: [
			{ path: "suspicious:sand/common/angler_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/common/shelter_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/common/sniffer_egg", weight: 1 },
			{ path: "suspicious:sand/common/snort_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/common/iron_axe", weight: 1 },
			{ path: "suspicious:sand/common/coal", weight: 2 },
			{ path: "suspicious:sand/common/emerald", weight: 2 },
			{ path: "suspicious:sand/common/wheat", weight: 2 },
			{ path: "suspicious:sand/common/wooden_hoe", weight: 2 },
			{ path: "suspicious:sand/common/gold_nugget", weight: 2 },
		],
		"minecraft:desert": [
			{ path: "suspicious:sand/desert/archer_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/desert/emerald", weight: 1 },
			{ path: "suspicious:sand/desert/gunpowder", weight: 1 },
			{ path: "suspicious:sand/desert/miner_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/desert/prize_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/desert/skull_pottery_sherd", weight: 1 },
			{ path: "suspicious:sand/desert/tnt", weight: 1 },
			{ path: "suspicious:sand/desert/diamond", weight: 1 },
		],
		"minecraft:badlands": [
			{ path: "suspicious:sand/badlands/brick", weight: 1 },
			{ path: "suspicious:sand/badlands/emerald", weight: 1 },
			{ path: "suspicious:sand/badlands/stick", weight: 1 },
			{ path: "suspicious:sand/badlands/suspicious_stew", weight: 1 },
			{ path: "suspicious:sand/badlands/arms_up_pottery_sherd", weight: 2 },
			{ path: "suspicious:sand/badlands/brewer_pottery_sherd", weight: 2 },
		],
	},
	gravel: {
		default: [
			{ path: "suspicious:gravel/common/beetroot_seeds", weight: 1 },
			{ path: "suspicious:gravel/common/blue_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/coal", weight: 1 },
			{ path: "suspicious:gravel/common/deadbush", weight: 1 },
			{ path: "suspicious:gravel/common/flower_pot", weight: 1 },
			{ path: "suspicious:gravel/common/lead", weight: 1 },
			{ path: "suspicious:gravel/common/light_blue_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/magenta_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/oak_hanging_sign", weight: 1 },
			{ path: "suspicious:gravel/common/pink_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/purple_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/red_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/spruce_hanging_sign", weight: 1 },
			{ path: "suspicious:gravel/common/string", weight: 1 },
			{ path: "suspicious:gravel/common/wheat_seeds", weight: 1 },
			{ path: "suspicious:gravel/common/yellow_stained_glass_pane", weight: 1 },
			{ path: "suspicious:gravel/common/gold_nugget", weight: 1 },
			{ path: "suspicious:gravel/common/blue_dye", weight: 2 },
			{ path: "suspicious:gravel/common/brick", weight: 2 },
			{ path: "suspicious:gravel/common/brown_candle", weight: 2 },
			{ path: "suspicious:gravel/common/clay", weight: 2 },
			{ path: "suspicious:gravel/common/emerald", weight: 2 },
			{ path: "suspicious:gravel/common/green_candle", weight: 2 },
			{ path: "suspicious:gravel/common/light_blue_dye", weight: 2 },
			{ path: "suspicious:gravel/common/orange_dye", weight: 2 },
			{ path: "suspicious:gravel/common/purple_candle", weight: 2 },
			{ path: "suspicious:gravel/common/red_candle", weight: 2 },
			{ path: "suspicious:gravel/common/wheat", weight: 2 },
			{ path: "suspicious:gravel/common/white_dye", weight: 2 },
			{ path: "suspicious:gravel/common/wooden_hoe", weight: 2 },
			{ path: "suspicious:gravel/common/yellow_dye", weight: 2 },
		],
		"minecraft:redwood_taiga_mutated": [
			{ path: "suspicious:gravel/rare/burn_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/danger_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/music_disc_relic", weight: 1 },
			{ path: "suspicious:gravel/rare/friend_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/heart_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/heartbreak_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/host_armor_trim_smithing_template", weight: 1 },
			{ path: "suspicious:gravel/rare/howl_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/raiser_armor_trim_smithing_template", weight: 1 },
			{ path: "suspicious:gravel/rare/shaper_armor_trim_smithing_template", weight: 1 },
			{ path: "suspicious:gravel/rare/sheaf_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/rare/wayfinder_armor_trim_smithing_template", weight: 1 },
		],
		"minecraft:cold_ocean": [
			{ path: "suspicious:gravel/cold_ocean/blade_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/cold_ocean/explorer_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/cold_ocean/mourner_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/cold_ocean/plenty_pottery_sherd", weight: 1 },
			{ path: "suspicious:gravel/cold_ocean/iron_axe", weight: 1 },
			{ path: "suspicious:gravel/cold_ocean/coal", weight: 2 },
			{ path: "suspicious:gravel/cold_ocean/emerald", weight: 2 },
			{ path: "suspicious:gravel/cold_ocean/wheat", weight: 2 },
			{ path: "suspicious:gravel/cold_ocean/wooden_hoe", weight: 2 },
			{ path: "suspicious:gravel/cold_ocean/gold_nugget", weight: 2 },
		],
	},
};

/**
 * Rolls a loot item for the given suspicious block type and biome.
 *
 * If a biome-specific loot pool exists, it is used; otherwise the
 * default loot pool for the suspicious block type is used.
 *
 * @param {{ id: string }} biome - The biome to roll loot for.
 * @param {"sand"|"gravel"} susType - The suspicious block type.
 * @returns {string} The path of the selected loot item.
 */
function rollLoot(biome, susType) {
	const mainTable = susLoot[susType];
	const lootPool = mainTable[biome.id] ? mainTable[biome.id] : mainTable.default;
	return rollLootItem(lootPool);
}

/**
 * Randomly selects a loot entry from a weighted loot pool.
 *
 * Each entry's `weight` determines its relative chance of being selected.
 *
 * @param {LootPool} pool - The loot pool to roll from.
 * @returns {string} The path of the selected loot item.
 */
function rollLootItem(pool) {
	let totalWeight = 0;
	for (const loot of pool) {
		totalWeight += loot.weight;
	}
	let roll = Math.random() * totalWeight;
	for (const loot of pool) {
		roll -= loot.weight;
		if (roll < 0) {
			return loot.path;
		}
	}
}

/**
 * Replaces player placed suspicious sand and suspicious gravel with a single block
 * structure of the same block with a block entity attached to enable brushing.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension the block is placed in.
 * @param {import("@minecraft/server").Block} block - The block itself.
 */
export function replaceSusBlock(dimension, block) {
	const susBlockType = block.typeId === "minecraft:suspicious_sand" ? "sand" : "gravel";
	const loot = rollLoot(dimension.getBiome(block.location), susBlockType);
	debugMsg(`Loot Rolled: ${loot.split("/")[2]}`);
	world.structureManager.place(loot, dimension, block.location);
}
