import { system, world } from "@minecraft/server";
import { debugMsg } from "../../utils/debugUtils";

world.afterEvents.entitySpawn.subscribe((eventData) => {
	const { entity, cause } = eventData;
	if (entity.typeId !== "minecraft:splash_potion") return;
	system.runTimeout(() => {
		const source = entity.getComponent("minecraft:projectile")?.owner;
		debugMsg(`Player has Tag: ${source.hasTag("kado:threwThickPotion")}`);
		if (source?.typeId !== "minecraft:player" || !source?.hasTag("kado:threwThickPotion")) return;
		source.removeTag("kado:threwThickPotion");
		source.addTag(`kado:isThickPotion-${entity.id}`);
	}, 1);
});
