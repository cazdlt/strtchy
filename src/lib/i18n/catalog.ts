import type { Locale } from './config';
import { movementCatalogEs, routineCatalogEs } from './catalog.es';

interface LocalizableMovement {
	name: string;
	description?: string | null;
	equipment?: string[] | null;
	isCustom?: boolean | null;
}

interface LocalizableRoutine {
	name: string;
	description?: string | null;
	isCustom?: boolean | null;
}

/**
 * Returns the localized display name for a movement.
 * Canonical English `.name` should still be passed to `movementArt()` / cue lookups.
 */
export function tMovementName(movement: LocalizableMovement, locale: Locale): string {
	if (locale !== 'es' || movement.isCustom) return movement.name;
	return movementCatalogEs[movement.name]?.name ?? movement.name;
}

/**
 * Returns the localized description for a movement.
 */
export function tMovementDescription(
	movement: LocalizableMovement,
	locale: Locale
): string | null {
	if (locale !== 'es' || movement.isCustom) return movement.description ?? null;
	return movementCatalogEs[movement.name]?.description ?? movement.description ?? null;
}

/**
 * Returns the localized equipment list for a movement.
 */
export function tMovementEquipment(movement: LocalizableMovement, locale: Locale): string[] {
	const fallback = movement.equipment ?? [];
	if (locale !== 'es' || movement.isCustom) return fallback;
	const entry = movementCatalogEs[movement.name];
	if (!entry) return fallback;
	return entry.equipment;
}

/**
 * Returns the localized display name for a routine.
 * Canonical English `.name` should still be passed to `routineCover()`.
 */
export function tRoutineName(routine: LocalizableRoutine, locale: Locale): string {
	if (locale !== 'es' || routine.isCustom) return routine.name;
	return routineCatalogEs[routine.name]?.name ?? routine.name;
}

/**
 * Returns the localized description for a routine.
 */
export function tRoutineDescription(
	routine: LocalizableRoutine,
	locale: Locale
): string | null {
	if (locale !== 'es' || routine.isCustom) return routine.description ?? null;
	return routineCatalogEs[routine.name]?.description ?? routine.description ?? null;
}
