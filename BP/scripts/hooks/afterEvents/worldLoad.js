import { world, system } from "@minecraft/server";
import { scriptWorldGen } from "../../loops/scriptWorldGen";
import { processAmethystBuds } from "../../loops/amethystBudLoop";
import { worldInitializer } from "../../loops/worldInitializer";
import { decrementValutCooldowns } from "../../utils/customVaultUtils";
import { processEndCobble } from "../../loops/endCobbleLoop";
import { pruneOldThickTags } from "../../loops/pruneOldThickTags";

world.afterEvents.worldLoad.subscribe(() => {
	let initialized = false;
	const initInterval = system.runInterval(() => {
		if (worldInitializer()) {
			initialized = true;
			system.clearRun(initInterval);
		}
	}, 5);
	system.runInterval(() => {
		decrementValutCooldowns();
	}, 10);
	system.runInterval(() => {
		scriptWorldGen(initialized);
		pruneOldThickTags(initialized);
	}, 20);
	system.runTimeout(() => {
		system.runInterval(() => {
			processAmethystBuds(initialized);
			processEndCobble(initialized);
		}, 20);
	}, 10);
});
