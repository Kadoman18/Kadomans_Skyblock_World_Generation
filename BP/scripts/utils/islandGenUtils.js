import { StructureManager, world, system } from "@minecraft/server";
import { getIslands } from "../registry/islandDefs";
import { coordsString, debugMsg } from "./debugUtils";
import { calculateOffsets } from "./mathUtils";
import { createTickingArea, removeTickingArea, waitForChunkLoaded } from "./chunkUtils";

/**
 *
 * Creates a dimension specific key for assignment as a permenant
 * dynamic property to let the game know this dimension has been initialized.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension to unlock.
 * @returns {string} The unlock key for the dynamic property id.
 */
export function makeUnlockKey(dimension) {
	return `kado:${dimension.id.replaceAll("minecraft:", "")}_unlocked`;
}

/**
 * Temporarily prevents player movement by repeatedly teleporting them.
 * Used during island generation to avoid falling before terrain exists.
 *
 * @param {import("@minecraft/server").Player} player - Player to suspend.
 * @param {import("@minecraft/server").Vector3} location - Fixed teleport location.
 * @param {number} ticks - Duration in ticks.
 */
export function suspendPlayer(player, location, ticks = 40) {
	const suspend = system.runInterval(() => {
		player.tryTeleport(location);
	}, 5);
	system.runTimeout(() => {
		system.clearRun(suspend);
	}, ticks);
}

/**
 * Gets the origin of the given island to assist in island generation.
 *
 * @param {import("./typedefs").IslandDef} island - Island definition to get the origin point for.
 * @param {import("@minecraft/server").Vector3} location - Player location object for island reference.
 * @returns {import("@minecraft/server").Vector3} The island origin.
 */
export function getIslandOrigin(island, location) {
	return island.dimension === "minecraft:overworld"
		? calculateOffsets(
				{
					x: world.getDefaultSpawnLocation().x,
					y: 62,
					z: world.getDefaultSpawnLocation().z,
				},
				island.offset,
			)
		: calculateOffsets(location, island.offset);
}

/**
 * Generates the given island at the specified origin point.
 *
 * @param {import("./typedefs").IslandDef} island - Island definition.
 * @param {import("@minecraft/server").Vector3} origin - Island origin reference.
 */
export function generateIsland(island, origin) {
	const dimension = world.getDimension(island.dimension);
	const tickName = `${island.name.replace(/\s+/g, "_").toLowerCase()}`;
	createTickingArea(dimension, origin, tickName);
	system.run(async () => {
		await waitForChunkLoaded(dimension, origin);
		world.structureManager.place(island.path, dimension, origin);
		system.runTimeout(() => {
			removeTickingArea(dimension, tickName);
		}, 20);
		// debugMsg(`${island.name} Generated`);
	});
}

/**
 * Initializes island generation for a player’s current dimension.
 *
 * @param {import("@minecraft/server").Player} player - The player triggering the island initialization.
 * @returns {boolean} `true` if island generation succeeds, `false` otherwise.
 */
export function initializeIslands(player) {
	const { dimension, location } = player;
	const unlockKey = makeUnlockKey(player.dimension);
	if (world.getDynamicProperty(unlockKey)) return true;
	const islands = getIslands(player.dimension);
	if (player.dimension.id === "minecraft:overworld") {
		suspendPlayer(player, {
			x: world.getDefaultSpawnLocation().x + 0.5,
			y: 62.5,
			z: world.getDefaultSpawnLocation().z + 0.5,
		});
	}
	if (!islands || islands.length === 0) return false;
	// Thanks Lyvvy <3
	for (const island of islands) {
		const origin = getIslandOrigin(island, location);
		generateIsland(island, origin);
	}
	world.setDynamicProperty(unlockKey, true);
	debugMsg(`Dynamic Property "${unlockKey}" set to ${world.getDynamicProperty(unlockKey)}`);
	return true;
}
