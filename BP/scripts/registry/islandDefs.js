//  --------------------------------------------------
// Coordinate System Reference (Bedrock)
// --------------------------------------------------
/*
Origin: Lower North West Corner

North: >>>>>>>>> (-z) - (Backwards)
Northeast: > (+x, -z) - (Back-Left)
East: >>>>>>>>>> (+x) - (Left)
Southeast >> (+x, +z) - (Front-Left)
South: >>>>>>>>> (+z) - (Forwards)
Southwest: > (-x, +z) - (Front-Right)
West: >>>>>>>>>> (-x) - (Right)
Northwest: > (-x, -z) - (Back-Right)
*/

// --------------------------------------------------
// Island Registries
// --------------------------------------------------
/**@type {import("../utils/typedefs").IslandDef[]} */
const overworldIslands = [
	{
		name: "Starter Island",
		dimension: "minecraft:overworld",
		offset: { x: -6, y: -3, z: -3 },
		path: "kado:starterIsland",
	},
	{
		name: "Sand Island",
		dimension: "minecraft:overworld",
		offset: { x: -1, y: -4, z: -68 },
		path: "kado:sandIsland",
	},
];

/**@type {import("../utils/typedefs").IslandDef[]} */
const netherIslands = [
	{
		name: "Nether Island",
		dimension: "minecraft:nether",
		offset: { x: -2, y: -3, z: -2 },
		path: "kado:netherIsland",
	},
];

/**@type {import("../utils/typedefs").IslandDef[]} */
const endIslands = [];

/**
 *
 * @param {import("@minecraft/server").Dimension} dimension - Dimension to fetch island objects for.
 * @returns {import("../utils/typedefs").IslandDef[]}
 */
export function getIslands(dimension) {
	switch (dimension.id) {
		case "minecraft:overworld":
			return overworldIslands;
		case "minecraft:nether":
			return netherIslands;
		case "minecraft:the_end":
			return endIslands;
	}
}
