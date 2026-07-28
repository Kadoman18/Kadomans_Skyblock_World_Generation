import { system, BlockVolume, world } from "@minecraft/server";
import { coordsString, debugMsg, typeIdify } from "../utils/debugUtils";
import { calculateOffsets } from "../utils/mathUtils";

/**
 * Initializes the End dimension by placing a single block for the portal structure to generate on.
 *
 * @param {import("@minecraft/server").Dimension} end - The end dimension.
 * @returns {boolean}
 */
export function initializeEnd(end) {
	if (world.getDynamicProperty(`kado:${end.id.replaceAll("minecraft:", "")}_initialized`))
		return true;
	const origin = { x: 0, y: 59, z: 0 };
	createTickingArea(end, origin, "End_Initializer");
	system.run(async () => {
		await waitForChunkLoaded(end, origin);
		end.setBlockType(origin, "minecraft:end_stone");
		system.runTimeout(() => {
			removeTickingArea(end, "End_Initializer");
		}, 20);
	});
	world.setDynamicProperty(`kado:${end.id.replaceAll("minecraft:", "")}_initialized`, true);
	debugMsg(`End Initialized`);
	return true;
}

/**
 * Resolves once the chunk containing the given location is loaded.
 *
 * Side effects:
 * - Creates and removes a temporary ticking area
 * - Polls chunk load state on an interval
 *
 * Failure cases:
 * - Dimension becomes invalid
 * - Operation is aborted before completion
 *
 * @param {import("@minecraft/server").Dimension} dimension - Dimension to wait for load in.
 * @param {import("@minecraft/server").Vector3} location - World location whose chunk must be loaded.
 * @param {number} intervalTicks - Poll interval in ticks (minimum 1).
 * @returns {Promise<boolean>} Resolves `true` if the chunk loads successfully, `false` otherwise.
 */
// butts=-2(chunky+5buttnut)*overbort/futbutt08dups
export function waitForChunkLoaded(dimension, location, intervalTicks = 20, timeoutTicks = 1200) {
	return new Promise((resolve, reject) => {
		let waited = 0;
		const check = system.runInterval(() => {
			waited += intervalTicks;
			try {
				const block = dimension.getBlock(location);
				if (block) {
					system.clearRun(check);
					resolve();
				}
			} catch {}

			if (waited >= timeoutTicks) {
				system.clearRun(check);
				reject(
					new Error(
						`Chunk load timeout\nDimension: ${dimension.id}\nLocation: ${coordsString(location)}`,
					),
				);
			}
		}, intervalTicks);
	});
}

/**
 * Creates a temporary ticking area covering a single chunk.
 *
 * Ownership:
 * - The caller is responsible for removing the ticking area via `removeTickingArea`.
 *
 * @param {import("@minecraft/server").Dimension} dimension - Dimension in which to create the ticking area.
 * @param {import("@minecraft/server").Vector3} location - The coordinates at which the ticking area should be created.
 * @param {string} name - Identifier to assign to the ticking area.
 */
export function createTickingArea(dimension, location, name) {
	dimension.runCommand(`tickingarea add circle ${coordsString(location, "command")} 2 ${name}`);
	// debugMsg(`Ticking area "${name}" created at ${coordsString(location)}`);
}

/**
 * Removes a previously created ticking area by name.
 *
 * @param {import("@minecraft/server").Dimension} dimension - Target dimension.
 * @param {string} name - Identifier assigned to the ticking area.
 */
export function removeTickingArea(dimension, name) {
	dimension.runCommand(`tickingarea remove ${name}`);
	// debugMsg(`Ticking area "${name}" removed`);
}

/**
 * Iterates all blocks in a volume.
 * If the callback returns false, iteration stops early.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which to iterate.
 * @param {import("@minecraft/server").BlockVolume} volume - The volume to iterate through.
 * @param {(block: import("@minecraft/server").Block) => (void | boolean)} func - The function to call should the iteration return `true`.
 */
export function iterateBlockVolume(dimension, volume, func) {
	const minX = Math.min(volume.from.x, volume.to.x);
	const maxX = Math.max(volume.from.x, volume.to.x);
	const minY = Math.min(volume.from.y, volume.to.y);
	const maxY = Math.max(volume.from.y, volume.to.y);
	const minZ = Math.min(volume.from.z, volume.to.z);
	const maxZ = Math.max(volume.from.z, volume.to.z);
	for (let x = minX; x <= maxX; x++) {
		for (let y = minY; y <= maxY; y++) {
			for (let z = minZ; z <= maxZ; z++) {
				const block = dimension.getBlock({ x, y, z });
				if (!block) continue;

				if (func(block) === false) {
					return;
				}
			}
		}
	}
}

/**
 * Iterates over chunk coordinates in a circular radius around a center chunk.
 *
 * @param {import("@minecraft/server").VectorXZ} centerChunk - Center chunk coordinate
 * @param {number} radius - Circular chunk radius
 * @param {(import("@minecraft/server").VectorXZ) => void} callback - Invoked for each chunk
 */
export function iterateChunksCircular(centerChunk, radius, callback) {
	const radiusSquared = radius ** 2;
	for (let offsetX = -radius; offsetX <= radius; offsetX++) {
		for (let offsetZ = -radius; offsetZ <= radius; offsetZ++) {
			if (offsetX * offsetX + offsetZ * offsetZ > radiusSquared) continue;
			callback({
				x: centerChunk.x + offsetX,
				z: centerChunk.z + offsetZ,
			});
		}
	}
}

/**
 * Applies a block permutation to a location.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which to apply the permutations.
 * @param {import("@minecraft/server").Vector3|import("@minecraft/server").BlockVolume} location - The coordinates or volume where the permutations should be applied.
 * @param {import("./typedefs").PermDef[]} perms - The permutation objects to apply.
 */
export function applyPermsToLocation(dimension, location, perms) {
	applyFuncToLocation(dimension, location, (block) => {
		applyPermsToBlock(block, perms);
	});
}

/**
 * Applies a function to a single block or block volume.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which the function will be applied.
 * @param {import("@minecraft/server").Vector3|import("@minecraft/server").BlockVolume} location - The coordinates or volume where the function should be applied.
 * @param {(block: import("@minecraft/server").Block) => void} func - The function to apply.
 */
export function applyFuncToLocation(dimension, location, func) {
	if (location instanceof BlockVolume) {
		iterateBlockVolume(dimension, location, func);
		return;
	}
	const block = dimension.getBlock(location);
	if (!block) return;
	func(block);
}

/**
 * Applies a permutation state to a block.
 *
 * @param {import("@minecraft/server").Block} block - The block to apply the permutations to.
 * @param {import("./typedefs").PermDef[]} perms - The permutation objects to apply.
 */
export function applyPermsToBlock(block, perms) {
	for (const perm of perms) {
		block.setPermutation(block.permutation.withState(perm.id, perm.value));
	}
}

/**
 * Converts chunk locations into coordinates.
 *
 * @param {import("@minecraft/server").VectorXZ} chunk - The chunk to convert into coordinates.
 * @param {number} yLevel - Optional y level for outputted Vector3.
 * @returns {import("@minecraft/server").Vector3} World oordinates of given chunk origin
 */
export function convertChunkToCoords(chunk, yLevel = 0) {
	if (!chunk || !Number.isInteger(chunk.x) || !Number.isInteger(chunk.z)) {
		throw new Error(`Invalid chunk: ${JSON.stringify(chunk)}`);
	}
	return {
		x: chunk.x * 16,
		y: yLevel,
		z: chunk.z * 16,
	};
}

/**
 * Finds a block in a given chunk, verifies it matches the predicate, then executes a function on that block.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which to search
 * @param {import("@minecraft/server").VectorXZ} chunk - The chunk in which to search.
 * @param {import("@minecraft/common").NumberRange} bounds - The y value max and min in which to search.
 * @param {(block: import("@minecraft/server").Block) => boolean} predicate - The search condition.
 * @param {(block: import("@minecraft/server").Block) => void} func - The function to execute after a successful search.
 * @returns {boolean} `true` if block was found and sucessful execution, else `false`.
 */
export function findBlockInChunkAndDoFunc(dimension, chunk, bounds, predicate, func = undefined) {
	const volume = new BlockVolume(
		{
			x: chunk.x * 16,
			y: bounds.min,
			z: chunk.z * 16,
		},
		{
			x: chunk.x * 16 + 15,
			y: bounds.max,
			z: chunk.z * 16 + 15,
		},
	);
	if (func) {
		findFirstMatchingBlock(dimension, volume, predicate, func);
	} else {
		return findFirstMatchingBlock(dimension, volume, predicate) ? true : false;
	}
}

/**
 * Finds the first matching block in a volume and optionally applies a function to it.
 *
 * @param {import("@minecraft/server").Dimension} dimension The dimension in which to search.
 * @param {import("@minecraft/server").BlockVolume} volume - The volume in which to search.
 * @param {(block: import("@minecraft/server").Block) => boolean} predicate - The search condition.
 * @param {(block: import("@minecraft/server").Block) => void} func - The function to execute after a successful search.
 * @returns {boolean} `true` if a block was found, else `false`.
 */
export function findFirstMatchingBlock(dimension, volume, predicate, func = undefined) {
	const block = findBlockInVolume(dimension, volume, predicate);
	if (!block) return false;
	if (func) func(block);
	return true;
}

/**
 * Finds the first block in a volume that matches a predicate.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which to search.
 * @param {import("@minecraft/server").BlockVolume} volume - The volume in which to search.
 * @param {(block: import("@minecraft/server").Block) => boolean} predicate - The search condition.
 * @returns {import("@minecraft/server").Block|undefined} The block that was found, else `undefined`.
 */
export function findBlockInVolume(dimension, volume, predicate) {
	let found;
	iterateBlockVolume(dimension, volume, (block) => {
		if (!predicate(block)) return;
		found = block;
		return false;
	});
	return found;
}

/**
 * Stringifies a chunk coordinate in order to enable verbose debug logs.
 *
 * @param {import("@minecraft/server").VectorXZ} chunk - The chunk to stringify.
 * @returns {string} The stringified chunk
 */
export function chunksString(chunk) {
	return `(X: ${chunk.x}, Z: ${chunk.z})`;
}

/**
 * Searches a chunk on a grid of roughly 3 blocks apart to sample between a given height min and max for a biome.
 *
 * @param {import("@minecraft/server").Dimension} dimension - Dimension of the chunk being searched.
 * @param {import("@minecraft/server").VectorXZ} chunk - Chunk being searched.
 * @param {string} biome - Biome to search for.
 * @param {import("@minecraft/common").NumberRange} bounds - Vertical search bounds.
 * @returns {boolean} `true` if the specified biome was found, `false` otherwise.
 */
export function hasBiome(dimension, chunk, biome, bounds) {
	return searchChunk(
		dimension,
		chunk,
		(block) => dimension.getBiome(block.location).id === biome,
		bounds,
	);
}

/**
 * Finds a block in a given chunk, verifies it matches the predicate, then executes a function on that block.
 *
 * @param {import("@minecraft/server").Dimension} dimension - Dimension in which to execute the block replacement.
 * @param {import("@minecraft/server").VectorXZ} chunk - The chunk in which to search for the specified block.
 * @param {import("@minecraft/common").NumberRange} bounds - The y range in which to serch the given chunk.
 * @param {import("./typedefs").ReplacementConfig} blockMap - The config containing the block to search for and the specifics of what to replace it with.
 * @param {(block: import("@minecraft/server").Block) => void} onApplied - Optional callback function invoked after successfully applying replacements to a block. Receives the modified block as its argument.
 * @returns {boolean} `true` if a block replacement was applied, `false` otherwise.
 */
export function replaceBlockInChunk(dimension, chunk, bounds, blockMap, onApplied) {
	const volume = new BlockVolume(
		{
			x: chunk.x * 16,
			y: bounds.min,
			z: chunk.z * 16,
		},
		{
			x: chunk.x * 16 + 15,
			y: bounds.max,
			z: chunk.z * 16 + 15,
		},
	);
	let applied = false;
	iterateBlockVolume(dimension, volume, (block) => {
		/** @type {import("./typedefs").ReplacementConfig>} */
		const config = blockMap[block.typeId];
		if (!config) return;
		if (config.replaceWithBlock) {
			dimension.setBlockType(block.location, "minecraft:air"); // Replace block so new block placement succeeds
			dimension.setBlockType(block.location, config.replaceWithBlock);
			debugMsg(
				`Block ${typeIdify(block.typeId)} at ${coordsString(block.location)} replaced with ${typeIdify(
					config.replaceWithBlock,
				)}`,
			);
		}
		if (config.permutations) {
			for (const permutation of config.permutations) {
				applyPermsToBlock(block, [{ id: permutation.id, value: permutation.value }]);
				debugMsg(
					`Permutation ${
						permutation.id
					} applied to ${typeIdify(block.typeId)} block at ${coordsString(block.location)} with value - ${
						permutation.value
					}`,
				);
			}
		}
		if (config.summonEntity) {
			const entity = dimension.spawnEntity(
				config.summonEntity.id,
				calculateOffsets(block.location, config.summonEntity.offset),
				{ initialPersistence: true },
			);
			debugMsg(
				`Entity ${typeIdify(config.summonEntity.id)} placed at ${coordsString(block.location)}`,
			);
			if (config.summonEntity.spawnEvents) {
				for (const event of config.summonEntity.spawnEvents) {
					entity.triggerEvent(event);
					debugMsg(
						`Spawn event ${typeIdify(event)} applied to entity ${typeIdify(config.summonEntity.id)} at ${coordsString(block.location)}`,
					);
				}
			}
		}
		onApplied?.(block);
		applied = true;
		return false;
	});
	return applied;
}

/**
 * Checks to see if the chunk a player is currently in, is the same as the chunk they were last checked to be in.
 *
 * @param {import(@minecraft/server).VectorXZ} lastChunk - The chunk the player previously polled to have been in.
 * @param {import(@minecraft/server).VectorXZ} playerChunk - The chunk the player was most recently polled to have been in.
 * @returns {boolean} `true` if the chunks are the same, else `false`.
 */
export function sameChunkAsLast(lastChunk, playerChunk) {
	return lastChunk.x === playerChunk.x && lastChunk.z === playerChunk.z;
}

/**
 * Searches a chunk by sampling 9 equidistant points per Y-layer until a match is found.
 *
 * @param {import("@minecraft/server").Dimension} dimension - Dimension to search in.
 * @param {import("@minecraft/server").Vector3} chunkOrigin - World-space origin of the chunk (NW bottom corner).
 * @param {(block: import("@minecraft/server").Block) => boolean} predicate - Match condition.
 * @param {import("@minecraft/common").NumberRange} bounds - Vertical search bounds.
 * @returns {import("@minecraft/server").Block|undefined} The `block` found to match the predicate or `undefined` if none were found..
 */
export function searchChunk(dimension, chunkOrigin, predicate, bounds) {
	const heightRange = dimension.heightRange;
	const minY = Math.max(bounds.min, heightRange.min);
	const maxY = Math.min(bounds.max, heightRange.max);
	const startXZ = { x: chunkOrigin.x * 16, z: chunkOrigin.z * 16 };
	for (let y = minY; y <= maxY; y += 3) {
		for (const offsetX of [2, 5, 9, 12]) {
			for (const offsetZ of [2, 5, 9, 12]) {
				const location = {
					x: startXZ.x + offsetX,
					y: y,
					z: startXZ.z + offsetZ,
				};
				const block = dimension.getBlock(location);
				if (!block) continue;
				if (predicate(block)) {
					return true;
				}
			}
		}
	}
	return undefined;
}

/**
 * Normalizes given search range, takes a range or a number, and outputs a range.
 *
 * @param {import("@minecraft/common").NumberRange|number} searchLocation - The y level or y range to normalize.
 * @returns {import("@minecraft/common").NumberRange} The number range.
 */
export function normalizeSearchRange(searchLocation) {
	if (typeof searchLocation === "number") {
		return { min: searchLocation, max: searchLocation };
	}
	return searchLocation;
}

/**
 * Finds all blocks in a given area matching the given type and outputs a collection of the matches.
 *
 * @param {import("@minecraft/server").Dimension} dimension - The dimension in which to iterate.
 * @param {import("@minecraft/server".BlockVolume)} volume - The volume to search.
 * @param {string} - The block type Id to search for.
 * @returns {import("@minecraft/server").Vector3[]} - The matches found in the volume.
 */

export function findAllBlocksInVolume(dimension, volume, blockType) {
	let blockArray = [];
	const minX = Math.min(volume.from.x, volume.to.x);
	const maxX = Math.max(volume.from.x, volume.to.x);
	const minY = Math.min(volume.from.y, volume.to.y);
	const maxY = Math.max(volume.from.y, volume.to.y);
	const minZ = Math.min(volume.from.z, volume.to.z);
	const maxZ = Math.max(volume.from.z, volume.to.z);
	for (let x = minX; x <= maxX; x++) {
		for (let y = minY; y <= maxY; y++) {
			for (let z = minZ; z <= maxZ; z++) {
				const block = dimension.getBlock({ x, y, z });
				if (!block) continue;
				if (block.typeId !== blockType) {
					continue;
				}
				blockArray.push(block);
			}
		}
	}
	return blockArray;
}

/**
 * Returns all blocks within a Manhattan (taxicab) distance of the center, taking an optional block type filter.
 *
 * @param {Dimension} dimension - The target dimension to check.
 * @param {import("@minecraft/server").Vector3} center - Location to check.
 * @param {number} distance - Distance to check from center.
 * @param {string?} filter - Optional block type id to filter for.
 * @returns {Block[]} An array of the blocks found.
 */
export function getBlocksInTaxicabDistance(dimension, center, distance, filter = undefined) {
	const blocks = [];
	for (let distanceY = -distance; distanceY <= distance; distanceY++) {
		const remainingY = distance - Math.abs(distanceY);
		for (let distanceZ = -remainingY; distanceZ <= remainingY; distanceZ++) {
			const remainingZ = remainingY - Math.abs(distanceZ);
			for (let distanceX = -remainingZ; distanceX <= remainingZ; distanceX++) {
				const block = dimension.getBlock({
					x: center.x + distanceX,
					y: center.y + distanceY,
					z: center.z + distanceZ,
				});
				if (filter && block.typeId === filter) {
					blocks.push(block);
				}
				if (!filter) {
					blocks.push(block);
				}
			}
		}
	}
	return blocks;
}

/**
 * Creates a BlockVolume by taking a center point and a radius.
 *
 * @param {import("@minecraft/server").Vector3} center - The center of the volume.
 * @param {number} radius - The radius of the volume desired.
 * @returns {import("@minecraft/server").BlockVolume}
 */
export function createRadiusVolume(center, radius) {
	return new BlockVolume(
		{
			x: center.x + radius,
			y: center.y + radius,
			z: center.z + radius,
		},
		{
			x: center.x - radius,
			y: center.y - radius,
			z: center.z - radius,
		},
	);
}
