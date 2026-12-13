import type { Locale } from '../config';

export interface LibraryMessages {
	movementTypes: {
		timed: string;
		reps: string;
		repetitions: string;
		weighted: string;
		resistance_band: string;
		count: string;
		distance: string;
	};
	cards: {
		yours: string;
		editRoutine: string;
		editRoutineAria: string;
		deleteRoutine: string;
		deleteRoutineAria: string;
		moveSingular: string;
		movePlural: string;
		editMovement: string;
		editMovementAria: string;
		deleteMovement: string;
		deleteMovementAria: string;
	};
	routinesList: {
		seoTitle: string;
		seoDescription: string;
		heading: string;
		countSummary: string;
		countCustomSuffix: string;
		newRoutine: string;
		searchPlaceholder: string;
		searchAria: string;
		clearSearchAria: string;
		filterAll: string;
		filterBuiltIn: string;
		filterYours: string;
		deleteConfirmPrefix: string;
		deleteConfirmSuffix: string;
		confirmDelete: string;
		emptyNone: string;
		emptyFiltered: string;
		resetFilters: string;
	};
	routineDetail: {
		seoTitle: string;
		seoDescriptionWithDesc: string;
		seoDescriptionFallback: string;
		backToRoutines: string;
		copyPlayLink: string;
		copyPlayLinkAria: string;
		copied: string;
		deleteRoutineAria: string;
		confirm: string;
		customBadge: string;
		autoPlayBadge: string;
		audioBadge: string;
		keepAwakeBadge: string;
		statDuration: string;
		statTotalSets: string;
		statTotalSetsUnit: string;
		statRestSets: string;
		statRestMove: string;
		sequenceHeading: string;
		movementSingular: string;
		movementPlural: string;
		adjustForToday: string;
		resetTitle: string;
		reset: string;
		done: string;
		adjustedBanner: string;
		minOneExerciseError: string;
		moveUpAria: string;
		moveDownAria: string;
		showDetailsAria: string;
		eachSide: string;
		decreaseSetsAria: string;
		increaseSetsAria: string;
		setSingular: string;
		setPlural: string;
		removeExerciseAria: string;
		decreaseTargetAria: string;
		increaseTargetAria: string;
		switchPrefix: string;
		addExerciseToday: string;
		startAdjustedPractice: string;
		startPractice: string;
	};
	routineForm: {
		createPageTitle: string;
		editPageTitle: string;
		backToRoutines: string;
		backToRoutine: string;
		createHeading: string;
		editHeading: string;
		createSubtitle: string;
		editSubtitle: string;
		unauthorizedCreate: string;
		unauthorizedEdit: string;
		missingFields: string;
		invalidValues: string;
		duplicateName: string;
		noMovements: string;
		basicInfoHeading: string;
		nameLabel: string;
		namePlaceholder: string;
		descriptionLabel: string;
		descriptionPlaceholder: string;
		timingHeading: string;
		restBetweenMovementsLabel: string;
		restBetweenSetsLabel: string;
		autoAdvanceLabel: string;
		audioEnabledLabel: string;
		keepAwakeLabel: string;
		sequenceHeading: string;
		movementSingular: string;
		movementPlural: string;
		emptySequence: string;
		moveUpAria: string;
		moveDownAria: string;
		removeAria: string;
		targetTypeLabel: string;
		targetTypeTime: string;
		targetTypeReps: string;
		targetValueLabel: string;
		unitLabel: string;
		unitPlaceholder: string;
		defaultWeightLabel: string;
		weightUnitLabel: string;
		selectUnit: string;
		bodyweight: string;
		setsLabel: string;
		notesLabel: string;
		notesPlaceholder: string;
		bilateralLabel: string;
		switchDurationLabel: string;
		addMovementsHeading: string;
		filterPlaceholder: string;
		filterAria: string;
		clearFilterAria: string;
		noMatchingMovements: string;
		yoursBadge: string;
		createSubmit: string;
		editSubmit: string;
	};
	movementsList: {
		seoTitle: string;
		seoDescription: string;
		heading: string;
		countSummary: string;
		countCustomSuffix: string;
		newMovement: string;
		searchPlaceholder: string;
		searchAria: string;
		clearSearchAria: string;
		filterAll: string;
		filterTimed: string;
		filterReps: string;
		filterWeighted: string;
		filterBilateral: string;
		filterYours: string;
		deleteConfirmPrefix: string;
		deleteConfirmSuffix: string;
		confirmDelete: string;
		emptyNone: string;
		emptyFiltered: string;
		resetFilters: string;
	};
	movementDetail: {
		seoTitle: string;
		backToMovements: string;
		bilateralBadge: string;
		customBadge: string;
		rightSide: string;
		leftSide: string;
		formCuesHeading: string;
		defaultsHeading: string;
		defaultTargetLabel: string;
		switchSidesLabel: string;
		weightUnitLabel: string;
		timePerRepLabel: string;
		equipmentHeading: string;
	};
	movementForm: {
		createPageTitle: string;
		editPageTitle: string;
		backToMovements: string;
		createHeading: string;
		editHeading: string;
		createSubtitle: string;
		editSubtitle: string;
		unauthorizedCreate: string;
		unauthorizedEdit: string;
		missingFields: string;
		duplicateName: string;
		invalidType: string;
		invalidValue: string;
		invalidFile: string;
		nameLabel: string;
		namePlaceholder: string;
		descriptionLabel: string;
		descriptionPlaceholder: string;
		equipmentLabel: string;
		equipmentPlaceholder: string;
		typeLabel: string;
		defaultTargetLabel: string;
		unitSeconds: string;
		unitReps: string;
		illustrationLabel: string;
		previewAlt: string;
		removeNewFileAria: string;
		removeIllustrationAria: string;
		supportedFormats: string;
		timePerRepLabel: string;
		timePerRepHint: string;
		weightUnitLabel: string;
		selectUnit: string;
		bodyweight: string;
		bilateralHeading: string;
		bilateralDescription: string;
		bilateralCheckbox: string;
		switchSidesDurationLabel: string;
		createSubmit: string;
		editSubmit: string;
	};
}

export const libraryEn: LibraryMessages = {
	movementTypes: {
		timed: 'Timed',
		reps: 'Reps',
		repetitions: 'Repetitions',
		weighted: 'Weighted',
		resistance_band: 'Resistance Band',
		count: 'Count',
		distance: 'Distance'
	},
	cards: {
		yours: 'Yours',
		editRoutine: 'Edit routine',
		editRoutineAria: 'Edit {name}',
		deleteRoutine: 'Delete routine',
		deleteRoutineAria: 'Delete {name}',
		moveSingular: 'move',
		movePlural: 'moves',
		editMovement: 'Edit movement',
		editMovementAria: 'Edit {name}',
		deleteMovement: 'Delete movement',
		deleteMovementAria: 'Delete {name}'
	},
	routinesList: {
		seoTitle: 'Routines — Strtchy',
		seoDescription:
			'Browse guided stretching and mobility routines for recovery, posture, desk relief, and flexibility.',
		heading: 'ROUTINES',
		countSummary: '{total} guided sequences',
		countCustomSuffix: ' · {custom} custom',
		newRoutine: 'New Routine',
		searchPlaceholder: 'Search routines...',
		searchAria: 'Search routines',
		clearSearchAria: 'Clear search',
		filterAll: 'All',
		filterBuiltIn: 'Built-in',
		filterYours: 'Yours',
		deleteConfirmPrefix: 'Delete ',
		deleteConfirmSuffix: '? This cannot be undone.',
		confirmDelete: 'Confirm Delete',
		emptyNone: 'No routines yet.',
		emptyFiltered: 'No routines match your filter.',
		resetFilters: 'Reset filters'
	},
	routineDetail: {
		seoTitle: '{name} — Strtchy',
		seoDescriptionWithDesc: '{description}{duration}',
		seoDescriptionFallback: 'Guided stretching routine: {name}{duration} on Strtchy.',
		backToRoutines: 'Routines',
		copyPlayLink: 'Copy Play Link',
		copyPlayLinkAria: 'Copy direct play link',
		copied: 'Copied!',
		deleteRoutineAria: 'Delete routine',
		confirm: 'Confirm',
		customBadge: 'Custom',
		autoPlayBadge: 'Auto-play',
		audioBadge: 'Audio',
		keepAwakeBadge: 'Keep awake',
		statDuration: 'Duration',
		statTotalSets: 'Total Sets',
		statTotalSetsUnit: 'sets',
		statRestSets: 'Rest (Sets)',
		statRestMove: 'Rest (Move)',
		sequenceHeading: 'SEQUENCE',
		movementSingular: 'movement',
		movementPlural: 'movements',
		adjustForToday: 'Adjust for Today',
		resetTitle: 'Reset routine back to default',
		reset: 'Reset',
		done: 'Done',
		adjustedBanner: 'Adjusted for this session only. Your saved routine stays unchanged.',
		minOneExerciseError: 'A routine needs at least one exercise.',
		moveUpAria: 'Move up',
		moveDownAria: 'Move down',
		showDetailsAria: 'Show movement details',
		eachSide: 'Each side',
		decreaseSetsAria: 'Decrease sets',
		increaseSetsAria: 'Increase sets',
		setSingular: 'set',
		setPlural: 'sets',
		removeExerciseAria: 'Remove exercise from session',
		decreaseTargetAria: 'Decrease target',
		increaseTargetAria: 'Increase target',
		switchPrefix: 'Switch:',
		addExerciseToday: "Add Exercise to Today's Session",
		startAdjustedPractice: 'START ADJUSTED PRACTICE',
		startPractice: 'START PRACTICE'
	},
	routineForm: {
		createPageTitle: 'Create Routine — Strtchy',
		editPageTitle: 'Edit Routine — Strtchy',
		backToRoutines: 'Back to Routines',
		backToRoutine: 'Back to Routine',
		createHeading: 'NEW ROUTINE',
		editHeading: 'EDIT ROUTINE',
		createSubtitle: 'Arrange movements, holds, and rest intervals into a guided sequence.',
		editSubtitle: 'Update your routine sequence, timing, and playback defaults.',
		unauthorizedCreate: 'You must be logged in to create a routine',
		unauthorizedEdit: 'You must be logged in to edit a routine',
		missingFields: 'Missing required fields:',
		invalidValues: 'Rest times must be positive numbers',
		duplicateName: 'A routine with the name "{name}" already exists',
		noMovements: 'Please add at least one movement to your routine',
		basicInfoHeading: 'BASIC INFO',
		nameLabel: 'Routine Name',
		namePlaceholder: 'Morning Stretch',
		descriptionLabel: 'Description',
		descriptionPlaceholder: 'A quick morning sequence to open your hips and spine...',
		timingHeading: 'TIMING & PLAYBACK',
		restBetweenMovementsLabel: 'Rest Between Movements (seconds)',
		restBetweenSetsLabel: 'Rest Between Sets (seconds)',
		autoAdvanceLabel: 'Auto-advance to next movement',
		audioEnabledLabel: 'Enable audio cues',
		keepAwakeLabel: 'Keep screen awake during practice',
		sequenceHeading: 'SEQUENCE',
		movementSingular: 'movement',
		movementPlural: 'movements',
		emptySequence:
			'No movements added yet. Select movements from the library below to build your sequence.',
		moveUpAria: 'Move up',
		moveDownAria: 'Move down',
		removeAria: 'Remove {name}',
		targetTypeLabel: 'Target Type',
		targetTypeTime: 'Time',
		targetTypeReps: 'Repetitions',
		targetValueLabel: 'Target Value',
		unitLabel: 'Unit',
		unitPlaceholder: 'seconds',
		defaultWeightLabel: 'Default Weight',
		weightUnitLabel: 'Weight Unit',
		selectUnit: 'Select unit',
		bodyweight: 'Bodyweight',
		setsLabel: 'Sets',
		notesLabel: 'Notes',
		notesPlaceholder: 'Focus on form...',
		bilateralLabel: 'Bilateral exercise (left/right sides)',
		switchDurationLabel: 'Switch Sides Duration (seconds)',
		addMovementsHeading: 'ADD MOVEMENTS',
		filterPlaceholder: 'Filter library...',
		filterAria: 'Filter movements to add',
		clearFilterAria: 'Clear filter',
		noMatchingMovements: 'No movements match "{query}".',
		yoursBadge: 'Yours',
		createSubmit: 'Create Routine',
		editSubmit: 'Save Changes'
	},
	movementsList: {
		seoTitle: 'Movements — Strtchy',
		seoDescription:
			'Explore the Strtchy movement library with timed holds, bilateral stretches, and guided form cues.',
		heading: 'MOVEMENT LIBRARY',
		countSummary: '{total} exercises · {bilateral} bilateral',
		countCustomSuffix: ' · {custom} custom',
		newMovement: 'New Movement',
		searchPlaceholder: 'Search movements...',
		searchAria: 'Search movements',
		clearSearchAria: 'Clear search',
		filterAll: 'All',
		filterTimed: 'Timed',
		filterReps: 'Reps',
		filterWeighted: 'Weighted',
		filterBilateral: 'L/R',
		filterYours: 'Yours',
		deleteConfirmPrefix: 'Delete ',
		deleteConfirmSuffix: '? This cannot be undone.',
		confirmDelete: 'Confirm Delete',
		emptyNone: 'No movements yet.',
		emptyFiltered: 'No movements match your filter.',
		resetFilters: 'Reset filters'
	},
	movementDetail: {
		seoTitle: '{name} — Strtchy',
		backToMovements: 'Movements',
		bilateralBadge: 'Bilateral (L/R)',
		customBadge: 'Custom',
		rightSide: 'Right side',
		leftSide: 'Left side',
		formCuesHeading: 'FORM & CUES',
		defaultsHeading: 'DEFAULTS',
		defaultTargetLabel: 'Default Target',
		switchSidesLabel: 'Switch Sides',
		weightUnitLabel: 'Weight Unit',
		timePerRepLabel: 'Time Per Rep',
		equipmentHeading: 'EQUIPMENT'
	},
	movementForm: {
		createPageTitle: 'Create Movement — Strtchy',
		editPageTitle: 'Edit Movement — Strtchy',
		backToMovements: 'Back to Movements',
		createHeading: 'NEW MOVEMENT',
		editHeading: 'EDIT MOVEMENT',
		createSubtitle: 'Add a custom exercise to your movement library.',
		editSubtitle: "Update this movement's defaults and cues.",
		unauthorizedCreate: 'You must be logged in to create a movement',
		unauthorizedEdit: 'You must be logged in to edit a movement',
		missingFields: 'Please fill in all required fields',
		duplicateName: 'A movement with the name "{name}" already exists',
		invalidType: 'Invalid movement type',
		invalidValue: 'Default value must be a positive number',
		invalidFile: 'Invalid file type. Please upload SVG, JPG, PNG, or WebP.',
		nameLabel: 'Name',
		namePlaceholder: 'Hamstring Stretch',
		descriptionLabel: 'Description',
		descriptionPlaceholder: 'Brief form cue or focus for this movement...',
		equipmentLabel: 'Equipment (comma separated)',
		equipmentPlaceholder: 'Resistance band, Lacrosse ball, Foam roller...',
		typeLabel: 'Type',
		defaultTargetLabel: 'Default Target',
		unitSeconds: 'seconds',
		unitReps: 'reps',
		illustrationLabel: 'Illustration (optional)',
		previewAlt: 'Preview',
		removeNewFileAria: 'Remove new file',
		removeIllustrationAria: 'Remove illustration',
		supportedFormats: 'Supported formats: SVG, JPG, PNG, WebP',
		timePerRepLabel: 'Seconds per Rep (Auto-advance)',
		timePerRepHint: 'Set to 0 to disable auto-advance',
		weightUnitLabel: 'Default Weight Unit',
		selectUnit: 'Select unit',
		bodyweight: 'Bodyweight',
		bilateralHeading: 'BILATERAL SETTINGS',
		bilateralDescription: 'Mark this if the exercise switches between left and right sides.',
		bilateralCheckbox: 'This is a bilateral exercise',
		switchSidesDurationLabel: 'Switch Sides Duration (seconds)',
		createSubmit: 'Create Movement',
		editSubmit: 'Save Changes'
	}
};

export const libraryEs: LibraryMessages = {
	movementTypes: {
		timed: 'Por tiempo',
		reps: 'Reps',
		repetitions: 'Repeticiones',
		weighted: 'Con peso',
		resistance_band: 'Banda elástica',
		count: 'Conteo',
		distance: 'Distancia'
	},
	cards: {
		yours: 'Tuyo',
		editRoutine: 'Editar rutina',
		editRoutineAria: 'Editar {name}',
		deleteRoutine: 'Eliminar rutina',
		deleteRoutineAria: 'Eliminar {name}',
		moveSingular: 'mov.',
		movePlural: 'movs.',
		editMovement: 'Editar movimiento',
		editMovementAria: 'Editar {name}',
		deleteMovement: 'Eliminar movimiento',
		deleteMovementAria: 'Eliminar {name}'
	},
	routinesList: {
		seoTitle: 'Rutinas — Strtchy',
		seoDescription:
			'Explora rutinas guiadas de estiramiento y movilidad para recuperación, postura, alivio de escritorio y flexibilidad.',
		heading: 'RUTINAS',
		countSummary: '{total} secuencias guiadas',
		countCustomSuffix: ' · {custom} personalizadas',
		newRoutine: 'Nueva rutina',
		searchPlaceholder: 'Buscar rutinas...',
		searchAria: 'Buscar rutinas',
		clearSearchAria: 'Limpiar búsqueda',
		filterAll: 'Todas',
		filterBuiltIn: 'Integradas',
		filterYours: 'Tuyas',
		deleteConfirmPrefix: '¿Eliminar ',
		deleteConfirmSuffix: '? Esta acción no se puede deshacer.',
		confirmDelete: 'Confirmar eliminación',
		emptyNone: 'Aún no hay rutinas.',
		emptyFiltered: 'Ninguna rutina coincide con tu filtro.',
		resetFilters: 'Restablecer filtros'
	},
	routineDetail: {
		seoTitle: '{name} — Strtchy',
		seoDescriptionWithDesc: '{description}{duration}',
		seoDescriptionFallback: 'Rutina guiada de estiramiento: {name}{duration} en Strtchy.',
		backToRoutines: 'Rutinas',
		copyPlayLink: 'Copiar enlace',
		copyPlayLinkAria: 'Copiar enlace directo de reproducción',
		copied: '¡Copiado!',
		deleteRoutineAria: 'Eliminar rutina',
		confirm: 'Confirmar',
		customBadge: 'Personalizada',
		autoPlayBadge: 'Autoavance',
		audioBadge: 'Audio',
		keepAwakeBadge: 'Pantalla activa',
		statDuration: 'Duración',
		statTotalSets: 'Series totales',
		statTotalSetsUnit: 'series',
		statRestSets: 'Descanso (Series)',
		statRestMove: 'Descanso (Mov.)',
		sequenceHeading: 'SECUENCIA',
		movementSingular: 'movimiento',
		movementPlural: 'movimientos',
		adjustForToday: 'Ajustar para hoy',
		resetTitle: 'Restablecer rutina a los valores originales',
		reset: 'Restablecer',
		done: 'Listo',
		adjustedBanner:
			'Ajustado solo para esta sesión. Tu rutina guardada permanece sin cambios.',
		minOneExerciseError: 'Una rutina necesita al menos un ejercicio.',
		moveUpAria: 'Subir',
		moveDownAria: 'Bajar',
		showDetailsAria: 'Ver detalles del movimiento',
		eachSide: 'Cada lado',
		decreaseSetsAria: 'Reducir series',
		increaseSetsAria: 'Aumentar series',
		setSingular: 'serie',
		setPlural: 'series',
		removeExerciseAria: 'Quitar ejercicio de la sesión',
		decreaseTargetAria: 'Reducir objetivo',
		increaseTargetAria: 'Aumentar objetivo',
		switchPrefix: 'Cambio:',
		addExerciseToday: 'Agregar ejercicio a la sesión de hoy',
		startAdjustedPractice: 'INICIAR PRÁCTICA AJUSTADA',
		startPractice: 'INICIAR PRÁCTICA'
	},
	routineForm: {
		createPageTitle: 'Crear rutina — Strtchy',
		editPageTitle: 'Editar rutina — Strtchy',
		backToRoutines: 'Volver a Rutinas',
		backToRoutine: 'Volver a la Rutina',
		createHeading: 'NUEVA RUTINA',
		editHeading: 'EDITAR RUTINA',
		createSubtitle:
			'Organiza movimientos, pausas e intervalos de descanso en una secuencia guiada.',
		editSubtitle:
			'Actualiza la secuencia, los tiempos y los ajustes de reproducción de tu rutina.',
		unauthorizedCreate: 'Debes iniciar sesión para crear una rutina',
		unauthorizedEdit: 'Debes iniciar sesión para editar una rutina',
		missingFields: 'Faltan campos obligatorios:',
		invalidValues: 'Los tiempos de descanso deben ser números positivos',
		duplicateName: 'Ya existe una rutina con el nombre "{name}"',
		noMovements: 'Agrega al menos un movimiento a tu rutina',
		basicInfoHeading: 'INFORMACIÓN BÁSICA',
		nameLabel: 'Nombre de la rutina',
		namePlaceholder: 'Estiramiento matutino',
		descriptionLabel: 'Descripción',
		descriptionPlaceholder: 'Una secuencia rápida de mañana para abrir caderas y columna...',
		timingHeading: 'TIEMPOS Y REPRODUCCIÓN',
		restBetweenMovementsLabel: 'Descanso entre movimientos (segundos)',
		restBetweenSetsLabel: 'Descanso entre series (segundos)',
		autoAdvanceLabel: 'Avanzar automáticamente al siguiente movimiento',
		audioEnabledLabel: 'Activar indicaciones de audio',
		keepAwakeLabel: 'Mantener la pantalla encendida durante la práctica',
		sequenceHeading: 'SECUENCIA',
		movementSingular: 'movimiento',
		movementPlural: 'movimientos',
		emptySequence:
			'Aún no hay movimientos agregados. Selecciona movimientos de la biblioteca abajo para armar tu secuencia.',
		moveUpAria: 'Subir',
		moveDownAria: 'Bajar',
		removeAria: 'Quitar {name}',
		targetTypeLabel: 'Tipo de objetivo',
		targetTypeTime: 'Tiempo',
		targetTypeReps: 'Repeticiones',
		targetValueLabel: 'Valor objetivo',
		unitLabel: 'Unidad',
		unitPlaceholder: 'segundos',
		defaultWeightLabel: 'Peso predeterminado',
		weightUnitLabel: 'Unidad de peso',
		selectUnit: 'Seleccionar unidad',
		bodyweight: 'Peso corporal',
		setsLabel: 'Series',
		notesLabel: 'Notas',
		notesPlaceholder: 'Enfócate en la postura...',
		bilateralLabel: 'Ejercicio bilateral (lado izquierdo/derecho)',
		switchDurationLabel: 'Duración del cambio de lado (segundos)',
		addMovementsHeading: 'AGREGAR MOVIMIENTOS',
		filterPlaceholder: 'Filtrar biblioteca...',
		filterAria: 'Filtrar movimientos para agregar',
		clearFilterAria: 'Limpiar filtro',
		noMatchingMovements: 'Ningún movimiento coincide con "{query}".',
		yoursBadge: 'Tuyo',
		createSubmit: 'Crear rutina',
		editSubmit: 'Guardar cambios'
	},
	movementsList: {
		seoTitle: 'Movimientos — Strtchy',
		seoDescription:
			'Explora la biblioteca de movimientos de Strtchy con ejercicios por tiempo, estiramientos bilaterales e indicaciones guiadas.',
		heading: 'BIBLIOTECA DE MOVIMIENTOS',
		countSummary: '{total} ejercicios · {bilateral} bilaterales',
		countCustomSuffix: ' · {custom} personalizados',
		newMovement: 'Nuevo movimiento',
		searchPlaceholder: 'Buscar movimientos...',
		searchAria: 'Buscar movimientos',
		clearSearchAria: 'Limpiar búsqueda',
		filterAll: 'Todos',
		filterTimed: 'Por tiempo',
		filterReps: 'Reps',
		filterWeighted: 'Con peso',
		filterBilateral: 'I/D',
		filterYours: 'Tuyos',
		deleteConfirmPrefix: '¿Eliminar ',
		deleteConfirmSuffix: '? Esta acción no se puede deshacer.',
		confirmDelete: 'Confirmar eliminación',
		emptyNone: 'Aún no hay movimientos.',
		emptyFiltered: 'Ningún movimiento coincide con tu filtro.',
		resetFilters: 'Restablecer filtros'
	},
	movementDetail: {
		seoTitle: '{name} — Strtchy',
		backToMovements: 'Movimientos',
		bilateralBadge: 'Bilateral (I/D)',
		customBadge: 'Personalizado',
		rightSide: 'Lado derecho',
		leftSide: 'Lado izquierdo',
		formCuesHeading: 'TÉCNICA E INDICACIONES',
		defaultsHeading: 'VALORES PREDETERMINADOS',
		defaultTargetLabel: 'Objetivo predeterminado',
		switchSidesLabel: 'Cambio de lado',
		weightUnitLabel: 'Unidad de peso',
		timePerRepLabel: 'Tiempo por repetición',
		equipmentHeading: 'EQUIPAMIENTO'
	},
	movementForm: {
		createPageTitle: 'Crear movimiento — Strtchy',
		editPageTitle: 'Editar movimiento — Strtchy',
		backToMovements: 'Volver a Movimientos',
		createHeading: 'NUEVO MOVIMIENTO',
		editHeading: 'EDITAR MOVIMIENTO',
		createSubtitle: 'Agrega un ejercicio personalizado a tu biblioteca de movimientos.',
		editSubtitle: 'Actualiza los valores predeterminados y las indicaciones de este movimiento.',
		unauthorizedCreate: 'Debes iniciar sesión para crear un movimiento',
		unauthorizedEdit: 'Debes iniciar sesión para editar un movimiento',
		missingFields: 'Por favor completa todos los campos obligatorios',
		duplicateName: 'Ya existe un movimiento con el nombre "{name}"',
		invalidType: 'Tipo de movimiento no válido',
		invalidValue: 'El valor predeterminado debe ser un número positivo',
		invalidFile: 'Tipo de archivo no válido. Sube SVG, JPG, PNG o WebP.',
		nameLabel: 'Nombre',
		namePlaceholder: 'Estiramiento de isquiotibiales',
		descriptionLabel: 'Descripción',
		descriptionPlaceholder: 'Indicación breve de postura o enfoque para este movimiento...',
		equipmentLabel: 'Equipamiento (separado por comas)',
		equipmentPlaceholder: 'Banda de resistencia, Pelota de lacrosse, Rodillo de espuma...',
		typeLabel: 'Tipo',
		defaultTargetLabel: 'Objetivo predeterminado',
		unitSeconds: 'segundos',
		unitReps: 'reps',
		illustrationLabel: 'Ilustración (opcional)',
		previewAlt: 'Vista previa',
		removeNewFileAria: 'Quitar archivo nuevo',
		removeIllustrationAria: 'Quitar ilustración',
		supportedFormats: 'Formatos admitidos: SVG, JPG, PNG, WebP',
		timePerRepLabel: 'Segundos por repetición (Autoavance)',
		timePerRepHint: 'Establece 0 para desactivar el autoavance',
		weightUnitLabel: 'Unidad de peso predeterminada',
		selectUnit: 'Seleccionar unidad',
		bodyweight: 'Peso corporal',
		bilateralHeading: 'AJUSTES BILATERALES',
		bilateralDescription:
			'Activa esta opción si el ejercicio alterna entre el lado izquierdo y el derecho.',
		bilateralCheckbox: 'Este es un ejercicio bilateral',
		switchSidesDurationLabel: 'Duración del cambio de lado (segundos)',
		createSubmit: 'Crear movimiento',
		editSubmit: 'Guardar cambios'
	}
};

export function getLibraryMessages(locale: Locale): LibraryMessages {
	return locale === 'es' ? libraryEs : libraryEn;
}
