<<<<<<< HEAD
import { world } from "@minecraft/server";
=======
import { world, BlockVolume, system } from "@minecraft/server";
import { debugMsg, coordsString } from "../../utils/debugUtils";
>>>>>>> refs/remotes/origin/main
import { createRadiusVolume } from "../../utils/chunkUtils";

world.afterEvents.projectileHitBlock.subscribe((eventData) => {
	const { dimension, location, projectile, source } = eventData;
	const { face } = eventData.getBlockHit();
	if (projectile.typeId !== "minecraft:splash_potion") return;
	const tag = source.getTags().find((tag) => getStoredProjectileId(tag) === projectile.id);
	if (!tag) return;
	const removeTag = source.removeTag(tag);
	// debugMsg(`Tag: ${tag} removed - ${removed}`);
	const effectCenter = getEffectCenter(face, location);
	const radius = 1.4;
	const blockHits = dimension.getBlocks(createRadiusVolume(effectCenter, 1.4), {
		includeTypes: ["minecraft:stone"],
	});
	dimension.fillBlocks(blockHits, "minecraft:deepslate");
});

/**
 * Takes a stored splash thick potion Tag identifier and parses out the projectile id.
 *
 * @param {string} tag - The full identifier of the tag.
 * @returns {string} The projectile id.
 */
function getStoredProjectileId(tag) {
	const tagPrefix = "kado:isThickPotion-";
	return tag.startsWith(tagPrefix) ? tag.slice(tagPrefix.length).split("@")[0] : undefined;
}

/**
 *
 * @param {string} face - Block face the potion hit.
 * @param {import("@minecraft/server").Vector3} location - Location of block that was hit.
 * @returns {import("@minecraft/server").Vector3}
 */
function getEffectCenter(face, location) {
	switch (face) {
		case "North": {
			return {
				x: Math.floor(location.x) + 0.5,
				y: Math.floor(location.y) + 0.5,
				z: Math.floor(location.z) - 0.5,
			};
		}
		case "West": {
			return {
				x: Math.floor(location.x) - 0.5,
				y: Math.floor(location.y) + 0.5,
				z: Math.floor(location.z) + 0.5,
			};
		}
		case "Down": {
			return {
				x: Math.floor(location.x) + 0.5,
				y: Math.floor(location.y) - 0.5,
				z: Math.floor(location.z) + 0.5,
			};
		}
		default: {
			return {
				x: Math.floor(location.x) + 0.5,
				y: Math.floor(location.y) + 0.5,
				z: Math.floor(location.z) + 0.5,
			};
		}
	}
}
