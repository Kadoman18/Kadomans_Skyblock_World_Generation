import { system, world } from "@minecraft/server";
import { debugMsg } from "../../utils/debugUtils";

world.afterEvents.entitySpawn.subscribe((eventData) => {
	const { entity, cause } = eventData;
	if (entity.typeId !== "minecraft:splash_potion") return;
	system.runTimeout(() => {
		const source = entity.getComponent("minecraft:projectile")?.owner;
		if (source?.typeId !== "minecraft:player" || !source?.hasTag("kado:threwThickPotion")) return;
		const removeTag = source.removeTag("kado:threwThickPotion");
		const addTag = source.addTag(`kado:isThickPotion-${entity.id}@${system.currentTick}`);
	}, 1);
});
