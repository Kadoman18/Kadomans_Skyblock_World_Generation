import { world } from "@minecraft/server";
import { debugMsg } from "../../utils/debugUtils";

world.afterEvents.itemUse.subscribe((eventData) => {
	const { source, itemStack } = eventData;
	if (
		itemStack.typeId !== "minecraft:splash_potion" ||
		itemStack.localizationKey !== "%potion.thick.splash.name"
	)
		return;
	const addTag = source.addTag("kado:threwThickPotion");
});
