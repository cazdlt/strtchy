/**
 * Spanish catalog translations for built-in movements and routines.
 * Preserves all original Spanish copy keyed by canonical English names,
 * ready to plug into full multi-language (en/es) support.
 */

export const LEGACY_ROUTINE_NAMES: Record<string, string> = {
	'Cimientos y Cadena Posterior': 'Foundations & Posterior Chain',
	'Desbloqueo de Cadera': 'Hip Unlock',
	'Hombros Blindados': 'Bulletproof Shoulders'
};

export const RETIRED_ROUTINE_MERGES: Record<string, string> = {
	'Piernas Frescas': 'Post-Run Mobility',
	'Fresh Legs Recovery': 'Post-Run Mobility',
	'Estiramiento Nocturno': 'Before-Bed Unwind',
	'Evening Unwind': 'Before-Bed Unwind'
};

export interface MovementCatalogEs {
	name?: string;
	description: string;
	equipment: string[];
}

export interface RoutineCatalogEs {
	name: string;
	description: string;
}

export const movementCatalogEs: Record<string, MovementCatalogEs> = {
	'Plantar Fascia Release': {
		description:
			'De pie, rueda una pelota bajo la planta del pie desde el talón hasta los metatarsos. Mantén presión en puntos de tensión y flexiona los dedos.',
		equipment: ['Pelota de masaje']
	},
	'Calf Stretch': {
		description:
			'Apoya la mitad delantera del pie en un bloque y el talón en el suelo. Mantén la pierna recta para el gemelo y flexiona ligeramente la rodilla para el sóleo.',
		equipment: ['Bloque']
	},
	'Forward Fold': {
		description:
			'De pie, inclínate hacia adelante desde la cadera con una microflexión en las rodillas. Deja colgar la cabeza y relaja la zona lumbar.',
		equipment: []
	},
	'Arch Raises': {
		description:
			'De pie con una banda alrededor de los tobillos. Empuja los bordes externos de los pies contra el suelo elevando el arco plantar sin levantar los dedos.',
		equipment: ['Banda elástica']
	},
	'Single-Leg Glute Bridge': {
		description:
			'Boca arriba, una pierna flexionada apoyada y la otra estirada al aire. Eleva la cadera empujando con el talón apoyado y contrae el glúteo sin arquear la lumbar.',
		equipment: []
	},
	'Single-Leg Balance': {
		description:
			'Descalzo sobre una pierna, mueve la pierna libre adelante, al lado y atrás sin tocar el suelo. El pie de apoyo debe estabilizar activamente.',
		equipment: []
	},
	'Seated Straddle': {
		description:
			'Sentado con las piernas separadas. Inclina el torso hacia adelante desde la pelvis manteniendo la espalda recta.',
		equipment: []
	},
	'Cobra Extension': {
		description:
			'Boca abajo, extiende los brazos levantando el pecho. Mantén la pelvis en el suelo, glúteos relajados y hombros abajo.',
		equipment: []
	},
	'Passive Hang': {
		description:
			'Cuélgate de una barra relajando completamente los hombros y el abdomen para descomprimir la columna.',
		equipment: ['Barra']
	},
	'Monster Walks': {
		description:
			'En posición de media sentadilla con una banda en los tobillos o rodillas. Da pasos laterales controlando que las rodillas no colapsen hacia adentro.',
		equipment: ['Banda elástica']
	},
	'Quad Release': {
		description:
			'Boca abajo con un rodillo bajo los muslos. Rueda lentamente desde la cadera hasta la rodilla. Detente en puntos de tensión y flexiona la rodilla suavemente.',
		equipment: ['Rodillo de espuma']
	},
	'Kneeling Wall Stretch': {
		description:
			'Rodilla en el suelo y espinilla trasera contra la pared. Adelanta la otra pierna en estocada. Contrae el glúteo trasero para empujar la cadera hacia adelante.',
		equipment: ['Pared']
	},
	'90/90 Hip Switch': {
		description:
			'Sentado con ambas piernas flexionadas a 90 grados. Rota las caderas de un lado a otro manteniendo el torso lo más erguido posible.',
		equipment: []
	},
	'Butterfly Stretch': {
		description:
			'Sentado con las plantas de los pies juntas. Sujeta los pies, mantén la espalda recta e inclina el torso hacia adelante desde la cadera.',
		equipment: []
	},
	'Pigeon Stretch': {
		description:
			'Lleva una rodilla hacia la muñeca del mismo lado y cruza el pie hacia la muñeca opuesta. Extiende la pierna trasera y baja el torso al suelo.',
		equipment: []
	},
	'Lunge with Rotation': {
		description:
			'En estocada profunda, apoya la mano contraria al pie delantero en el suelo. Gira el torso y eleva el brazo libre apuntando al techo.',
		equipment: []
	},
	'Dead Bug': {
		description:
			'Boca arriba con brazos y piernas a 90 grados. Presiona la zona lumbar contra el suelo mientras extiendes un brazo y la pierna contraria lentamente.',
		equipment: []
	},
	'Side Plank': {
		description:
			'Apoyo sobre un antebrazo y los bordes de los pies. Contrae el abdomen y empuja el suelo con el codo para no hundir el hombro.',
		equipment: []
	},
	"Side Child's Pose": {
		description:
			'Arrodillado sobre los talones. Desliza ambas manos hacia adelante y luego camínalas hacia un lado hasta sentir el estiramiento en el dorsal opuesto. Mantén el pecho bajo.',
		equipment: []
	},
	'Thoracic Roller Extensions': {
		description:
			'Coloca un rodillo en la espalda media. Con las manos tras la nuca, arquea la parte superior de la espalda sobre el rodillo sin mover la zona lumbar.',
		equipment: ['Rodillo de espuma']
	},
	'Trap Release': {
		description:
			'Presiona una pelota entre la pared y tu trapecio superior. Aplica peso corporal y mueve el brazo arriba y abajo para masajear el músculo.',
		equipment: ['Pelota de masaje', 'Pared']
	},
	'Wall Pec Stretch': {
		description:
			'Apoya el antebrazo en la pared a 90 grados. Da un paso adelante y gira levemente el torso en dirección opuesta al brazo.',
		equipment: ['Pared']
	},
	'Band Pull-Aparts': {
		description:
			'Sujeta una banda a la altura del pecho. Mantén los brazos estirados y separa las manos hasta que la banda toque tu cuerpo, juntando los omóplatos.',
		equipment: ['Banda elástica']
	},
	'Scapular Wall Slides': {
		description:
			'Con una banda en los antebrazos, apóyalos contra la pared. Desliza los brazos hacia arriba manteniendo la tensión hacia afuera.',
		equipment: ['Banda elástica', 'Pared']
	},
	'Y-Raises': {
		description:
			'Con el torso inclinado hacia adelante y espalda recta, eleva mancuernas ligeras formando una Y con los brazos. Inicia el movimiento desde las escápulas.',
		equipment: ['Mancuernas']
	},
	'Front Plank': {
		description:
			'Apoyo en antebrazos y puntas de los pies. Contrae abdomen y glúteos mientras empujas el suelo para separar los omóplatos.',
		equipment: []
	},
	'Face Pulls': {
		description:
			'Jala una banda hacia tu rostro separando las manos al final del movimiento, rotando los hombros hacia atrás. Controla el regreso.',
		equipment: ['Banda elástica']
	},
	'Hollow Hold': {
		description:
			'Boca arriba, pega la zona lumbar al suelo. Eleva hombros y piernas unos centímetros y mantén la tensión sin arquear la espalda baja.',
		equipment: []
	},
	'Ankle Inversion': {
		description:
			'Con una banda anclada lateralmente al pie, rota el tobillo hacia adentro contra la resistencia de forma lenta y controlada.',
		equipment: ['Banda elástica']
	},
	'Downward Dog': {
		description:
			'Desde cuadrupedia, eleva la cadera formando una V invertida. Empuja el suelo con las manos y alarga la columna, flexionando las rodillas si es necesario.',
		equipment: []
	},
	'Supine Hamstring Stretch': {
		description:
			'Boca arriba, coloca una banda en el pie y eleva la pierna recta. Tira suavemente para acercar la pierna al torso sin levantar la cadera.',
		equipment: ['Banda elástica']
	},
	'Cat-Cow': {
		description:
			'En cuadrupedia, alterna entre arquear la espalda hacia abajo al inhalar y redondearla hacia arriba empujando el suelo al exhalar.',
		equipment: []
	},
	'Lying Spinal Twist': {
		description:
			'Boca arriba, cruza una rodilla sobre tu cuerpo hacia el suelo mientras mantienes el brazo opuesto extendido y anclado al piso.',
		equipment: []
	},
	'Knees to Chest': {
		description:
			'Boca arriba, abraza tus rodillas contra el pecho. Realiza movimientos suaves para masajear la zona lumbar contra el suelo.',
		equipment: []
	},
	'Quadruped Wrist Rocks': {
		description:
			'En cuadrupedia con las manos bajo los hombros, balancea tu peso ligeramente hacia adelante hasta sentir el estiramiento en las muñecas y regresa.',
		equipment: []
	},
	'Deep Squat Hold': {
		description:
			'Baja a una sentadilla profunda manteniendo los talones apoyados. Usa los codos para empujar suavemente las rodillas hacia afuera y mantén el pecho erguido.',
		equipment: []
	},
	'Thread the Needle': {
		description:
			'Desde cuadrupedia, desliza un brazo por debajo del torso hasta que el hombro y la cabeza toquen el suelo. Siente la torsión en la espalda media.',
		equipment: []
	}
};

export const routineCatalogEs: Record<string, RoutineCatalogEs> = {
	'15-Minute Full Body': {
		name: 'Cuerpo Completo en 15 Minutos',
		description:
			'Rutina eficiente de cuerpo completo utilizando movimientos compuestos de movilidad. Ideal para mantenimiento diario.'
	},
	'Foundations & Posterior Chain': {
		name: 'Cimientos y Cadena Posterior',
		description:
			'Foco principal en pies, tobillos, isquiotibiales y fascia toracolumbar para mejorar las mecánicas de impacto.'
	},
	'Hip Unlock': {
		name: 'Desbloqueo de Cadera',
		description:
			'Trabajo de flexores, cuádriceps y movilidad rotacional. Ideal para contrarrestar posturas sedentes prolongadas.'
	},
	'Bulletproof Shoulders': {
		name: 'Hombros Blindados',
		description:
			'Enfocado en la salud escapular, apertura torácica y estabilización del manguito rotador.'
	},
	'Post-Run Mobility': {
		name: 'Piernas Frescas',
		description:
			'Rutina de recuperación enfocada en la descarga excéntrica y la cadena fascial, ideal tras entrenamientos de fondo.'
	},
	'Before-Bed Unwind': {
		name: 'Estiramiento Nocturno',
		description:
			'Activación parasimpática mediante movimientos fluidos para liberar tensión residual en zona lumbar y caderas.'
	}
};
