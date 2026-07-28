import { world, system } from "@minecraft/server";
import { playerInfoMaps } from "../cache/playersCache";
import { debugMsg } from "../utils/debugUtils";

/**
 * Removes old tags associated with the renewable deepslate 'thick splash potion' mechanic.
 *
 * @param {boolean} initialized - Whether the world has been initialized or not yet.
 */
export function pruneOldThickTags(initialized) {
	if (!initialized) return;
	for (const playerInfoMap of playerInfoMaps.values()) {
		const { player, genRadius } = playerInfoMap;
		const { dimension } = player;
		for (const tag of player.getTags().filter((tag) => tag.startsWith("kado:isThickPotion-"))) {
			const storedId = tag.replace("kado:isThickPotion-", "").split("@")[0];
			const idTime = tag.replace("kado:isThickPotion-", "").split("@")[1];
			if (system.currentTick - idTime > 100) {
				const removeTag = player.removeTag(tag);
				//debugMsg(`Old Tag: ${tag} removed - ${removed}`);
			}
		}
	}
}
