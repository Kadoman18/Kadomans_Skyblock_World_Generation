import { world } from "@minecraft/server";
import { parseCoordsFromId } from "../utils/mathUtils";
import { debugMsg, ticksToTime, coordsString } from "../utils/debugUtils";
import { nearEndGate } from "../utils/endCobbleUtils";

export function processEndCobble(initialized) {
	if (!initialized) return;
	const propIds = world.getDynamicPropertyIds();
	for (const propId of propIds) {
		if (!propId.startsWith("kado:endCobble-")) continue;
		const remaining = world.getDynamicProperty(propId);
		const cobbleLoc = parseCoordsFromId(propId);
		if (!cobbleLoc) {
			world.setDynamicProperty(propId, undefined);
			continue;
		}
		const dimension = world.getDimension(propId.split("-")[1]);
		if (!dimension) continue;
		const cobble = dimension.getBlock(cobbleLoc);
		if (!cobble) continue;
		// Block removed, remove property
		if (cobble.typeId !== "minecraft:cobblestone") {
			world.setDynamicProperty(propId, undefined);
			continue;
		}
		if (!dimension.isChunkLoaded(cobble.location)) continue;
		const isNearEndGate = nearEndGate(dimension, cobble);
		// debugMsg(`Cobble Conversion Status: ${isNearEndGate}`);
		// Some blocks not loaded -> pause (do nothing)
		if (isNearEndGate === undefined) {
			continue;
		}
		// Cobble is not next to end gateway
		if (isNearEndGate === false) {
			world.setDynamicProperty(propId, undefined);
			continue;
		}
		// Cobble is next to end gateway
		const newDelay = Math.max(remaining - 20, 0);
		world.setDynamicProperty(propId, newDelay);
		if (newDelay % 600 === 0) {
			const time = ticksToTime(newDelay);
			debugMsg(`[${propId}] Cooldown: ${time.hours}h ${time.minutes}m ${time.seconds}s`, false);
		}
		if (newDelay === 0) {
			dimension.setBlockType(cobbleLoc, "minecraft:end_stone");
			world.setDynamicProperty(propId, undefined);
			debugMsg(
				`World Dynamic Property '${propId}' set to ${world.getDynamicProperty(
					propId,
				)} and removed.\nCobble at ${coordsString(cobbleLoc)} converted to Endstone.`,
				false,
			);
		}
		continue;
	}
}
