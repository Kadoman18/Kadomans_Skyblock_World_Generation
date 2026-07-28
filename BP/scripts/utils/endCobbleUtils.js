import { world } from "@minecraft/server";
import { getBlocksInTaxicabDistance } from "./chunkUtils";
import { processEndCobble } from "../loops/endCobbleLoop";
import { coordsString, debugMsg } from "./debugUtils";

/**
 * Generates a randomized delay for end cobblestone conversion.
 * * The returned value:
 * - Is between 3000 and 3600 ticks (inclusive)
 * - Is always a multiple of the provided step value
 *
 * @param {number} step - Tick step increment(e.g., 20, 100).
 * @returns {number} Randomized delay in ticks.
*/
export function randomEndCobbleDelay(step = 20) {
	const min = 1200;
	const max = 2400;
	return min + Math.round(Math.random() * ((max - min) / step + 1)) * step;
}

/**
 * Checks around a placed cobblestone block for adjacent end gateway blocks.
 *
 * @param {import("@minecraft/server").Dimension} dimension The dimension in which to check.
 * @param {import("@minecraft/server").Block} block - The block to check around.
 * @returns {boolean} Wether the block is next to a end gate or not.
 */
export function nearEndGate(dimension, block) {
	return getBlocksInTaxicabDistance(dimension, block.location, 1, "minecraft:end_gateway").length >
		0
		? true
		: false;
}

/**
 * Assigns a data encoded world property with a random delay if the given block (cobblestone) is adjacent to an end gateway.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which to check.
 * @param {import("@minecraft/server").Block} block - The block to check around.
 */
export function scanForDimentionalWarping(dimension, block) {
	if (nearEndGate(dimension, block)) {
		const delay = randomEndCobbleDelay();
		const propId = `kado:endCobble-${dimension.id}-${coordsString(block.location, "id")}`;
		world.setDynamicProperty(propId, delay);
		debugMsg(
			`World Dynamic Property '${propId}' set to world with a value of ${world.getDynamicProperty(
				propId,
			)}.`,
		);
	}
}
