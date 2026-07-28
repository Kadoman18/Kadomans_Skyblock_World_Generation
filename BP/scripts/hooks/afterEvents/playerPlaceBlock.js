import { world } from "@minecraft/server";
import { debugMsg } from "../../utils/debugUtils";
import { scanForCrystallineWater } from "../../utils/renewAmethystUtils";
import { replaceSusBlock } from "../../utils/suspiciousUtils";
import { scanForDimentionalWarping } from "../../utils/endCobbleUtils";

world.afterEvents.playerPlaceBlock.subscribe((eventData) => {
	const { player, block, dimension } = eventData;
	if (block.typeId === "minecraft:smooth_basalt")
		scanForCrystallineWater(dimension, block.location);
	if (
		block.typeId === "minecraft:suspicious_sand" ||
		block.typeId === "minecraft:suspicious_gravel"
	) {
		replaceSusBlock(dimension, block);
        }
        if (block.typeId === "minecraft:cobblestone" && dimension.id === "minecraft:the_end") {
                scanForDimentionalWarping(dimension, block)
        }
});
