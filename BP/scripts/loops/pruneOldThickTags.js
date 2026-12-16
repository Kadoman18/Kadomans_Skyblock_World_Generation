import { system } from "@minecraft/server";
import { playerInfoMaps } from "../cache/playersCache";

/**
 * Removes old tags associated with the renewable deepslate 'thick splash potion' mechanic.
 *
 * @param {boolean} initialized - Whether the world has been initialized or not yet.
 */
export function pruneOldThickTags(initialized) {
	if (!initialized) return;
	for (const playerInfoMap of playerInfoMaps.values()) {
		const { player } = playerInfoMap;
		for (const tag of player.getTags().filter((tag) => tag.startsWith("kado:isThickPotion-"))) {
			const idTime = tag.replace("kado:isThickPotion-", "").split("@")[1];
			if (system.currentTick - idTime > 250) {
				player.removeTag(tag);
			}
		}
	}
}
