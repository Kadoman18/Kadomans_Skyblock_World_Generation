import { system, world, ItemStack } from "@minecraft/server";
import { debugMsg } from "../../utils/debugUtils.js";

const susMap = {
	"minecraft:sand": "minecraft:suspicious_sand",
	"minecraft:gravel": "minecraft:suspicious_gravel",
};

world.beforeEvents.entityRemove.subscribe((eventData) => {
	const entity = eventData.removedEntity;
	const dimension = entity.dimension;
	if (entity.typeId !== "minecraft:item" || entity.location.y > -80) return;
	debugMsg(`Entity is an item that fell into the void.`);
	const itemStack = entity.getComponent("item")?.itemStack;
	if (itemStack.typeId !== "minecraft:sand" && itemStack.typeId !== "minecraft:gravel") return;
	debugMsg(`Entity is ${itemStack.typeId}`);
	// 1/8 chance not to spawn a suspicious block
	if (Math.floor(Math.random() * 8) >= 7) {
		debugMsg(`Chance roll failed.`);
		return;
	}
	const spawnSusLocat = {
		x: entity.location.x,
		y: dimension.heightRange.max,
		z: entity.location.z,
	};
	system.run(() => {
		const newItemStack = dimension.spawnItem(
			new ItemStack(susMap[itemStack.typeId], itemStack.amount),
			spawnSusLocat,
		);
		newItemStack.clearVelocity();
	});
	debugMsg(`Sus block spawned`);
});
