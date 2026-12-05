import type { MapId } from "../../gfl2-data/types";
import type { Position } from "../types";
import type { CurrentSave } from "../types/saves";

/**
 * The hand-written built-in maps that came before gfl2-data/maps.json. Saves name their map, so a save made on one of these
 * still names it; `migrateLegacyMap` moves it onto the game-data map. `dx`/`dy` is how far a tile moved between the two:
 * Tusk lost an empty border all round, and Blade gained a column on the left.
 *
 * Temblor Titan kept its name and layout, so only its old id is listed (in LEGACY_MAP_IDS).
 */
export const LEGACY_MAPS: Readonly<Record<string, { oldId: string; newId: MapId; dx: number; dy: number }>> = {
	"Broken-Horn Beasteel": { oldId: "brokenHornBeasteel", newId: "p7", dx: 0, dy: 0 },
	"Tusk Beasteel": { oldId: "tuskBeasteel", newId: "p5", dx: -1, dy: -1 },
	"Blade Guard Titan": { oldId: "bladeGuardTitan", newId: "p6", dx: 1, dy: 0 },
};

/** Old built-in map ids and the game-data map each became */
export const LEGACY_MAP_IDS: Readonly<Record<string, MapId>> = {
	temblorTitan: "p8",
	...Object.fromEntries(Object.values(LEGACY_MAPS).map((legacy) => [legacy.oldId, legacy.newId])),
};

export function isLegacyMapName(name: string): boolean {
	return Object.hasOwn(LEGACY_MAPS, name);
}

/**
 * `save` moved off a hand-written built-in map: the map is renamed to its game-data map (`nameOf`), and every placed doll
 * and summon is shifted so it stays on the same tile. A save on any other map, or whose own custom map has the old name,
 * comes back unchanged, so running it twice changes nothing more.
 */
export function migrateLegacyMap(save: CurrentSave, nameOf: (id: MapId) => string): CurrentSave {
	if (!isLegacyMapName(save.map) || save.customMap?.name === save.map) return save;
	const { newId, dx, dy } = LEGACY_MAPS[save.map];
	const shift = <T extends Position>(p: T): T => (p.x === -1 && p.y === -1 ? { ...p } : { ...p, x: p.x + dx, y: p.y + dy });
	return {
		...save,
		map: nameOf(newId),
		tabData: save.tabData.map((tab) => ({
			...tab,
			dollPositions: Object.fromEntries(
				Object.entries(tab.dollPositions).map(([id, p]) => [id, shift(p)])
			) as typeof tab.dollPositions,
			summonPositions: tab.summonPositions.map(shift),
		})),
	};
}
