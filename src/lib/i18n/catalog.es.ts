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
	name: string;
	description: string;
	equipment: string[];
}

export interface RoutineCatalogEs {
	name: string;
	description: string;
}

export const movementCatalogEs: Record<string, MovementCatalogEs> = {
	'Plantar Fascia Release': {
		name: 'Liberación de Fascia Plantar',
		description:
			'De pie, rueda una pelota de masaje bajo el arco del pie, desde el talón hasta la parte delantera. Detente en los puntos de tensión y flexiona y abre los dedos suavemente.',
		equipment: ['Pelota de masaje']
	},
	'Calf Stretch': {
		name: 'Estiramiento de Pantorrilla',
		description:
			'Apoya el metatarso sobre un bloque de yoga y deja el talón en el suelo. Mantén la pierna recta para estirar el gemelo y flexiona ligeramente la rodilla para trabajar el sóleo.',
		equipment: ['Bloque de yoga']
	},
	'Standing Forward Fold': {
		name: 'Flexión hacia Adelante de Pie',
		description:
			'De pie, inclínate hacia adelante desde la cadera con una microflexión en las rodillas. Deja colgar la cabeza y permite que la zona lumbar se descomprima.',
		equipment: []
	},
	'Banded Foot Arch Raises': {
		name: 'Elevación de Arco Plantar',
		description:
			'De pie con una banda alrededor de los tobillos, empuja los bordes externos de los pies contra el suelo para elevar el arco plantar sin encoger ni levantar los dedos.',
		equipment: ['Banda elástica']
	},
	'Single-Leg Glute Bridge': {
		name: 'Puente de Glúteo a Una Pierna',
		description:
			'Boca arriba, con un pie apoyado y la otra pierna extendida. Empuja desde el talón apoyado para elevar la cadera y contrae el glúteo sin arquear en exceso la zona lumbar.',
		equipment: []
	},
	'Single-Leg Balance Reach': {
		name: 'Alcance a Una Pierna',
		description:
			'Descalzo sobre una pierna, lleva la pierna libre hacia adelante, al lado y atrás sin tocar el suelo. Mantén el pie de apoyo firme y estabilizando activamente.',
		equipment: []
	},
	'Seated Straddle Fold': {
		name: 'Flexión en V Sentado',
		description:
			'Sentado con la espalda erguida y las piernas bien abiertas, inclina el torso hacia adelante desde la pelvis manteniendo la columna larga y el pecho abierto.',
		equipment: []
	},
	'Cobra Extension': {
		name: 'Postura de la Cobra',
		description:
			'Boca abajo, empuja el suelo con las manos para elevar el pecho. Mantén la pelvis apoyada, los glúteos relajados y los hombros lejos de las orejas.',
		equipment: []
	},
	'Passive Hang': {
		name: 'Colgado Pasivo',
		description:
			'Cuélgate de una barra de dominadas relajando por completo los hombros y el abdomen para descomprimir la columna y abrir los hombros.',
		equipment: ['Barra de dominadas']
	},
	'Monster Walks': {
		name: 'Monster Walks',
		description:
			'En posición de media sentadilla con una banda en los tobillos o rodillas, da pasos laterales controlados evitando que las rodillas se metan hacia adentro.',
		equipment: ['Banda elástica']
	},
	'Quad Foam Roll': {
		name: 'Rodillo en Cuádriceps',
		description:
			'Boca abajo con un rodillo de espuma bajo los muslos, rueda lentamente desde la cadera hasta la rodilla. Detente en los puntos de tensión y flexiona y extiende la rodilla suavemente.',
		equipment: ['Rodillo de espuma']
	},
	'Couch Stretch': {
		name: 'Estiramiento de Cuádriceps en Pared',
		description:
			'Apoya una rodilla en el suelo con la espinilla trasera pegada a la pared y adelanta el otro pie en zancada. Contrae el glúteo de atrás para empujar la cadera hacia adelante.',
		equipment: ['Pared']
	},
	'90/90 Hip Switch': {
		name: 'Rotación de Cadera 90/90',
		description:
			'Sentado con ambas rodillas flexionadas a 90 grados, rota las caderas con suavidad de un lado a otro manteniendo el torso lo más erguido posible.',
		equipment: []
	},
	'Butterfly Stretch': {
		name: 'Estiramiento de Mariposa',
		description:
			'Sentado con las plantas de los pies juntas, sujeta los pies, mantén la espalda recta e inclina el torso suavemente hacia adelante desde la cadera.',
		equipment: []
	},
	'Pigeon Stretch': {
		name: 'Postura de la Paloma',
		description:
			'Lleva una rodilla hacia la muñeca del mismo lado y cruza la espinilla. Extiende la pierna trasera hacia atrás y baja el torso hacia el suelo.',
		equipment: []
	},
	'Lunge with Rotation': {
		name: 'Zancada con Rotación',
		description:
			'Desde una zancada profunda, apoya en el suelo la mano contraria al pie delantero. Gira el torso hacia la pierna de adelante y eleva el brazo libre hacia el techo.',
		equipment: []
	},
	'Dead Bug': {
		name: 'Dead Bug',
		description:
			'Boca arriba con los brazos estirados hacia el techo y las rodillas a 90 grados. Pega la zona lumbar al suelo mientras extiendes lentamente un brazo y la pierna contraria.',
		equipment: []
	},
	'Side Plank': {
		name: 'Plancha Lateral',
		description:
			'Apóyate sobre un antebrazo y el borde externo del pie inferior. Activa el abdomen y empuja el suelo con el codo para mantener el hombro firme.',
		equipment: []
	},
	"Side Child's Pose": {
		name: 'Postura del Niño Lateral',
		description:
			'Siéntate sobre los talones, estira los brazos hacia adelante y camina las manos hacia un lado hasta sentir el estiramiento en el dorsal opuesto. Mantén el pecho bajo.',
		equipment: []
	},
	'Thoracic Roller Extensions': {
		name: 'Extensión Torácica con Rodillo',
		description:
			'Coloca un rodillo de espuma bajo la espalda media y sostén la cabeza con las manos. Extiende suavemente la parte alta de la espalda sobre el rodillo sin arquear la zona lumbar.',
		equipment: ['Rodillo de espuma']
	},
	'Upper Trap Ball Release': {
		name: 'Liberación de Trapecio con Pelota',
		description:
			'Presiona una pelota de masaje entre la pared y el trapecio superior. Inclínate con presión constante y sube y baja el brazo lentamente para liberar la tensión.',
		equipment: ['Pelota de masaje', 'Pared']
	},
	'Wall Pec Stretch': {
		name: 'Estiramiento de Pectoral en Pared',
		description:
			'Apoya el antebrazo en la pared o en el marco de una puerta a 90 grados. Da un paso suave hacia adelante y gira ligeramente el torso en dirección contraria al brazo.',
		equipment: ['Pared']
	},
	'Band Pull-Aparts': {
		name: 'Band Pull-Aparts',
		description:
			'Sujeta una banda elástica a la altura del pecho con los brazos estirados. Separa las manos hasta que la banda toque el pecho, juntando los omóplatos.',
		equipment: ['Banda elástica']
	},
	'Scapular Wall Slides': {
		name: 'Deslizamientos Escapulares en Pared',
		description:
			'Coloca una banda alrededor de los antebrazos y apóyalos contra la pared. Desliza los brazos hacia arriba con control manteniendo la tensión hacia afuera.',
		equipment: ['Banda elástica', 'Pared']
	},
	'Bent-Over Y-Raises': {
		name: 'Elevaciones en Y Inclinado',
		description:
			'Inclina el torso hacia adelante con la espalda recta y eleva unas mancuernas ligeras formando una Y con los brazos. Inicia cada repetición desde los omóplatos.',
		equipment: ['Mancuernas']
	},
	'Forearm Plank': {
		name: 'Plancha en Antebrazos',
		description:
			'Apóyate sobre los antebrazos y las puntas de los pies con la columna neutra. Contrae el abdomen y los glúteos mientras empujas el suelo para separar ligeramente los omóplatos.',
		equipment: []
	},
	'Face Pulls': {
		name: 'Face Pulls',
		description:
			'Tira de una banda elástica hacia tu rostro separando las manos y rotando los hombros hacia afuera al final del movimiento. Controla el regreso.',
		equipment: ['Banda elástica']
	},
	'Hollow Hold': {
		name: 'Hollow Hold',
		description:
			'Boca arriba, pega firmemente la zona lumbar al suelo. Eleva los hombros y las piernas estiradas unos centímetros del piso y mantén la tensión.',
		equipment: []
	},
	'Banded Ankle Inversion': {
		name: 'Inversión de Tobillo con Banda',
		description:
			'Con una banda anclada lateralmente en la parte delantera del pie, gira el tobillo hacia adentro contra la resistencia de forma lenta y controlada.',
		equipment: ['Banda elástica']
	},
	'Downward Dog': {
		name: 'Perro Boca Abajo',
		description:
			'Desde cuatro apoyos, eleva la cadera hacia arriba y atrás formando una V invertida. Empuja con fuerza el suelo con las palmas para alargar la columna, flexionando las rodillas si hace falta.',
		equipment: []
	},
	'Banded Hamstring Stretch': {
		name: 'Estiramiento de Isquiotibiales con Banda',
		description:
			'Boca arriba, pasa una banda por un pie y extiende la pierna hacia el techo. Acerca la pierna suavemente hacia el torso sin despegar la cadera contraria del suelo.',
		equipment: ['Banda elástica']
	},
	'Cat-Cow': {
		name: 'Gato-Vaca',
		description:
			'En cuatro apoyos, alterna con fluidez entre arquear la espalda al inhalar y redondear la columna hacia el techo al exhalar.',
		equipment: []
	},
	'Lying Spinal Twist': {
		name: 'Torsión Espinal Acostado',
		description:
			'Boca arriba, cruza una rodilla sobre tu cuerpo hacia el suelo mientras mantienes el brazo contrario extendido y apoyado en el piso.',
		equipment: []
	},
	'Knees to Chest': {
		name: 'Rodillas al Pecho',
		description:
			'Boca arriba, abraza ambas rodillas suavemente contra el pecho. Balancéate de lado a lado con suavidad para liberar la tensión de la zona lumbar.',
		equipment: []
	},
	'Kneeling Wrist Rocks': {
		name: 'Balanceo de Muñecas',
		description:
			'En cuatro apoyos con las muñecas alineadas bajo los hombros, balancea tu peso suavemente hacia adelante hasta sentir el estiramiento en las muñecas y regresa.',
		equipment: []
	},
	'Deep Squat Hold': {
		name: 'Sentadilla Profunda',
		description:
			'Baja a una sentadilla profunda manteniendo los talones apoyados. Empuja suavemente las rodillas hacia afuera con los codos y mantén el pecho erguido.',
		equipment: []
	},
	'Thread the Needle': {
		name: 'Enhebrar la Aguja',
		description:
			'Desde cuatro apoyos, desliza un brazo por debajo del torso hasta apoyar ligeramente el hombro y la sien en el suelo, sintiendo la rotación en la espalda media.',
		equipment: []
	}
};

export const routineCatalogEs: Record<string, RoutineCatalogEs> = {
	'15-Minute Full Body': {
		name: 'Cuerpo Completo en 15 Minutos',
		description:
			'Secuencia eficiente de cuerpo completo con movimientos compuestos de movilidad. Ideal para el mantenimiento diario y la preparación articular.'
	},
	'Foundations & Posterior Chain': {
		name: 'Cimientos y Cadena Posterior',
		description:
			'Foco principal en pies, tobillos, isquiotibiales y fascia toracolumbar para mejorar las mecánicas de impacto.'
	},
	'Hip Unlock': {
		name: 'Desbloqueo de Cadera',
		description:
			'Trabajo de flexores, cuádriceps y movilidad rotacional. Ideal para contrarrestar horas prolongadas sentado.'
	},
	'Bulletproof Shoulders': {
		name: 'Hombros Blindados',
		description:
			'Enfocado en la salud escapular, apertura torácica y estabilización del manguito rotador.'
	},
	'Post-Run Mobility': {
		name: 'Piernas Frescas',
		description:
			'Rutina de recuperación enfocada en pantorrillas, isquiotibiales, cuádriceps, flexores de cadera y glúteos tras salir a correr.'
	},
	'Desk Neck & Back Reset': {
		name: 'Alivio de Cuello y Espalda',
		description:
			'Pausa postural para quienes trabajan frente al escritorio. Abre el pecho y los trapecios superiores, moviliza la columna torácica y reactiva el control escapular.'
	},
	'Pre-Squat Warmup': {
		name: 'Calentamiento Pre-Sentadilla',
		description:
			'Preparación dinámica de tren inferior y espalda torácica antes del día de pierna. Prepara la dorsiflexión del tobillo, la rotación de cadera y la profundidad de la sentadilla.'
	},
	'Before-Bed Unwind': {
		name: 'Estiramiento Nocturno',
		description:
			'Activación parasimpática mediante movimientos fluidos para liberar tensión residual en zona lumbar y caderas.'
	}
};
