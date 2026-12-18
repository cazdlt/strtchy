import type { Locale } from '../config';
import { formatMessage } from '../types';

export interface PracticeMessages {
	movementTypes: {
		timed: string;
		reps: string;
		weighted: string;
		resistance_band: string;
	};
	categories: {
		Timed: string;
		Repetitions: string;
		Weighted: string;
		'Resistance Band': string;
	};
	player: {
		pageTitle: string;
		exitConfirm: string;
		completeConfirm: string;
		completeError: string;
		saveChangesError: string;
		saveSettingsError: string;
		movementNotFound: string;
		removeMovementConfirm: string;
		noMovements: string;
		readOnlyLabel: string;
		readOnlyBody: string;
		addMovement: string;
		routineModifiedTitle: string;
		routineModifiedBody: string;
		saving: string;
		saveAndFinish: string;
		finishWithoutSaving: string;
		cancel: string;
		guestPracticeLabel: string;
		guestFinishTitle: string;
		guestFinishBody: string;
		createFreeAccount: string;
		finishing: string;
		finishAndViewSummary: string;
		keepPracticing: string;
	};
	summary: {
		pageTitle: string;
		backToRoutine: string;
		sessionLogged: string;
		practiceComplete: string;
		guestSessionLabel: string;
		guestSessionBody: string;
		createFreeAccount: string;
		logIn: string;
		duration: string;
		inProgress: string;
		completed: string;
		skipped: string;
		movements: string;
		sessionLog: string;
		setLabel: string;
		left: string;
		right: string;
		skippedStatus: string;
		repsUnit: string;
		secondsUnit: string;
		notes: string;
		practiceAgain: string;
		backToHome: string;
		feedbackPrompt: string;
		shareFeedback: string;
	};
	history: {
		pageTitle: string;
		backToHome: string;
		heading: string;
		sessionSingular: string;
		sessionPlural: string;
		startSession: string;
		emptyBody: string;
		browseRoutines: string;
		inProgress: string;
		previous: string;
		next: string;
	};
	analytics: {
		ranges: {
			'7d': string;
			'30d': string;
			'90d': string;
			all: string;
		};
		momentumBanner: string;
		kpi: {
			currentStreak: string;
			daySingular: string;
			dayPlural: string;
			activeToday: string;
			atRisk: string;
			bestStreak: string;
			timeLabel: string;
			sessionsLabel: string;
			avgCompletion: string;
			activeDays: string;
			setsCompleted: string;
			vsPrev: string;
			allTimeTotal: string;
		};
		consistency: {
			title: string;
			less: string;
			more: string;
			dayLabels: [string, string, string]; // Mon, Wed, Fri
			noSessions: string;
			sessionsCount: string;
			sessionSingular: string;
			tapHint: string;
		};
		volume: {
			title: string;
			modeTime: string;
			modeSessions: string;
			setsCount: string;
			tapHint: string;
		};
		breakdown: {
			topRoutines: string;
			topMovements: string;
			filterHint: string;
			clearFilter: string;
			filteringBy: string;
			sessionLog: string;
			setsLabel: string;
			completionRate: string;
			noDataInPeriod: string;
		};
	};
	relativeTime: {
		justNow: string;
		minutesAgo: string;
		hoursAgo: string;
		daysAgo: string;
	};
	header: {
		back: string;
		exitPractice: string;
		sets: string;
		settings: string;
	};
	footer: {
		progressLabel: string;
		resumeWorkout: string;
		pauseWorkout: string;
		completing: string;
		finish: string;
	};
	pauseBanner: {
		paused: string;
		resume: string;
	};
	startOverlay: {
		back: string;
		subtitle: string;
		setsCount: string;
		setSingular: string;
		autoPlay: string;
		audio: string;
		screenAwake: string;
		equipmentNeeded: string;
		startPractice: string;
	};
	settings: {
		title: string;
		close: string;
		autoPlayTitle: string;
		autoPlayDesc: string;
		autoPlayToggle: string;
		audioCuesTitle: string;
		audioCuesDesc: string;
		audioCuesToggle: string;
		voiceCuesTitle: string;
		voiceCuesDesc: string;
		voiceCuesToggle: string;
		keepAwakeTitle: string;
		keepAwakeDesc: string;
		keepAwakeToggle: string;
		cancel: string;
		saving: string;
		save: string;
	};
	addModal: {
		title: string;
		close: string;
		searchPlaceholder: string;
		searchAriaLabel: string;
		clearSearch: string;
		noMatches: string;
	};
	detailModal: {
		close: string;
		formAndCues: string;
		details: string;
		type: string;
		defaultTarget: string;
		switchSides: string;
		weightUnit: string;
		timePerRep: string;
		equipment: string;
		bilateral: string;
		custom: string;
	};
	movementBlock: {
		switchSides: string;
		restBetweenSets: string;
		expand: string;
		collapse: string;
		moveUp: string;
		moveDown: string;
		previewAria: string;
		previewTitle: string;
		bilateralEachSide: string;
		showDetails: string;
		removeMovement: string;
		leftSide: string;
		rightSide: string;
		notes: string;
		notesPlaceholder: string;
		notesAria: string;
		adjustSets: string;
		removeSet: string;
		addSet: string;
		setCount: string;
		setCountSingular: string;
	};
	rest: {
		defaultLabel: string;
		getReady: string;
		restBetweenSets: string;
		restBeforeNext: string;
		repsUnit: string;
		perSide: string;
		nextLabel: string;
		bilateralBothSides: string;
		addTenSeconds: string;
		skipRest: string;
		skip: string;
		upNextPreview: string;
		alternatingSides: string;
	};
	set: {
		left: string;
		right: string;
		leftShort: string;
		rightShort: string;
		skip: string;
		resumeTimer: string;
		pauseTimer: string;
		resetTimer: string;
		subtractFiveSeconds: string;
		addFiveSeconds: string;
		resume: string;
		pause: string;
		resetRepCounter: string;
		done: string;
		undo: string;
		skipped: string;
		complete: string;
		notStarted: string;
	};
}

export const practiceEn: PracticeMessages = {
	movementTypes: {
		timed: 'timed',
		reps: 'reps',
		weighted: 'weighted',
		resistance_band: 'resistance band'
	},
	categories: {
		Timed: 'Timed',
		Repetitions: 'Repetitions',
		Weighted: 'Weighted',
		'Resistance Band': 'Resistance Band'
	},
	player: {
		pageTitle: 'Practice — Strtchy',
		exitConfirm: 'Exit practice? Your progress so far is saved.',
		completeConfirm: 'Complete workout?',
		completeError: 'Failed to complete workout. Please try again.',
		saveChangesError: 'Failed to save routine changes. Please try again.',
		saveSettingsError: 'Failed to save settings',
		movementNotFound: 'Movement not found',
		removeMovementConfirm: 'Remove this movement from the routine?',
		noMovements: 'No movements in this routine',
		readOnlyLabel: 'Read-only mode:',
		readOnlyBody: 'This practice has already been completed and cannot be modified.',
		addMovement: 'Add Movement',
		routineModifiedTitle: 'ROUTINE MODIFIED',
		routineModifiedBody:
			"You changed this routine's structure during this practice (reordered movements, adjusted sets, or added exercises).",
		saving: 'Saving...',
		saveAndFinish: 'Save & Finish',
		finishWithoutSaving: 'Finish without saving',
		cancel: 'Cancel',
		guestPracticeLabel: 'Guest Practice',
		guestFinishTitle: 'FINISH PRACTICE',
		guestFinishBody:
			'Create a free account to save this practice, track your streak, and build custom routines.',
		createFreeAccount: 'Create Free Account',
		finishing: 'Finishing...',
		finishAndViewSummary: 'Finish & View Summary',
		keepPracticing: 'Keep Practicing'
	},
	summary: {
		pageTitle: 'Practice Summary — Strtchy',
		backToRoutine: 'Routine',
		sessionLogged: 'Session logged',
		practiceComplete: 'PRACTICE COMPLETE',
		guestSessionLabel: 'Guest Session',
		guestSessionBody:
			'Create a free account to save this session, track your history, and build custom routines.',
		createFreeAccount: 'Create Free Account',
		logIn: 'Log In',
		duration: 'Duration',
		inProgress: 'In progress',
		completed: 'Completed',
		skipped: 'Skipped',
		movements: 'Movements',
		sessionLog: 'SESSION LOG',
		setLabel: 'Set {number}',
		left: 'left',
		right: 'right',
		skippedStatus: 'Skipped',
		repsUnit: 'reps',
		secondsUnit: 's',
		notes: 'NOTES',
		practiceAgain: 'Practice Again',
		backToHome: 'Back to Home',
		feedbackPrompt: 'Notice a bug or friction during this practice?',
		shareFeedback: 'Share feedback'
	},
	history: {
		pageTitle: 'Practice History — Strtchy',
		backToHome: 'Home',
		heading: 'PRACTICE HISTORY',
		sessionSingular: '{count} session recorded',
		sessionPlural: '{count} sessions recorded',
		startSession: 'Start a session',
		emptyBody: 'No sessions yet. Pick a routine to start your practice.',
		browseRoutines: 'Browse Routines',
		inProgress: 'In progress',
		previous: 'Previous',
		next: 'Next'
	},
	analytics: {
		ranges: {
			'7d': '7D',
			'30d': '30D',
			'90d': '90D',
			all: 'ALL'
		},
		momentumBanner: 'Off to a strong start. Practice again tomorrow to build your first streak.',
		kpi: {
			currentStreak: 'CURRENT STREAK',
			daySingular: '{count} DAY',
			dayPlural: '{count} DAYS',
			activeToday: 'Active today',
			atRisk: 'Practice today to keep it alive',
			bestStreak: 'Best: {count}d',
			timeLabel: 'TIME ({range})',
			sessionsLabel: 'SESSIONS ({range})',
			avgCompletion: 'AVG / COMPLETION',
			activeDays: '{count} active days',
			setsCompleted: '{count} sets completed',
			vsPrev: '{delta}% vs prev',
			allTimeTotal: 'All-time: {total}'
		},
		consistency: {
			title: 'CONSISTENCY · LAST 12 WEEKS',
			less: 'Less',
			more: 'More',
			dayLabels: ['M', 'W', 'F'],
			noSessions: 'Rest day',
			sessionsCount: '{count} sessions',
			sessionSingular: '1 session',
			tapHint: 'Select a day to inspect'
		},
		volume: {
			title: 'VOLUME TREND',
			modeTime: 'Time',
			modeSessions: 'Sessions',
			setsCount: '{count} sets',
			tapHint: 'Select a bar to inspect'
		},
		breakdown: {
			topRoutines: 'TOP ROUTINES',
			topMovements: 'TOP MOVEMENTS',
			filterHint: 'Click a routine to filter log',
			clearFilter: 'Clear filter',
			filteringBy: 'Filtered:',
			sessionLog: 'SESSION LOG',
			setsLabel: '{count} sets',
			completionRate: '{rate}% done',
			noDataInPeriod: 'No completed sessions in this range.'
		}
	},
	relativeTime: {
		justNow: 'Just now',
		minutesAgo: '{n}m ago',
		hoursAgo: '{n}h ago',
		daysAgo: '{n}d ago'
	},
	header: {
		back: 'Back',
		exitPractice: 'Exit practice',
		sets: 'Sets',
		settings: 'Practice settings'
	},
	footer: {
		progressLabel: '{completed} / {total} sets · {percent}%',
		resumeWorkout: 'Resume workout',
		pauseWorkout: 'Pause workout',
		completing: 'Completing...',
		finish: 'Finish'
	},
	pauseBanner: {
		paused: 'Practice Paused',
		resume: 'Resume'
	},
	startOverlay: {
		back: 'Back',
		subtitle: 'Step onto the mat. Press start when you are ready.',
		setsCount: '{count} sets',
		setSingular: '{count} set',
		autoPlay: 'Auto-play',
		audio: 'Audio',
		screenAwake: 'Screen awake',
		equipmentNeeded: 'Equipment needed',
		startPractice: 'Start Practice'
	},
	settings: {
		title: 'PRACTICE SETTINGS',
		close: 'Close settings',
		autoPlayTitle: 'Auto-play',
		autoPlayDesc: 'Automatically advance to next set',
		autoPlayToggle: 'Toggle auto-play',
		audioCuesTitle: 'Audio cues',
		audioCuesDesc: 'Play chimes for timers and completion',
		audioCuesToggle: 'Toggle audio cues',
		voiceCuesTitle: 'Voice cues',
		voiceCuesDesc: 'Spoken exercise names and transitions',
		voiceCuesToggle: 'Toggle voice cues',
		keepAwakeTitle: 'Keep screen awake',
		keepAwakeDesc: 'Prevent screen from turning off',
		keepAwakeToggle: 'Toggle keep screen awake',
		cancel: 'Cancel',
		saving: 'Saving...',
		save: 'Save'
	},
	addModal: {
		title: 'ADD MOVEMENT',
		close: 'Close',
		searchPlaceholder: 'Search movements...',
		searchAriaLabel: 'Search movements',
		clearSearch: 'Clear search',
		noMatches: 'No movements match "{search}".'
	},
	detailModal: {
		close: 'Close',
		formAndCues: 'Form & Cues',
		details: 'Details',
		type: 'Type',
		defaultTarget: 'Default Target',
		switchSides: 'Switch Sides',
		weightUnit: 'Weight Unit',
		timePerRep: 'Time Per Rep',
		equipment: 'Equipment',
		bilateral: 'Bilateral',
		custom: 'Custom'
	},
	movementBlock: {
		switchSides: 'Switch Sides',
		restBetweenSets: 'Rest between sets',
		expand: 'Expand',
		collapse: 'Collapse',
		moveUp: 'Move up',
		moveDown: 'Move down',
		previewAria: 'Preview {name}',
		previewTitle: 'Preview animation & cues',
		bilateralEachSide: 'L / R · Each side',
		showDetails: 'Show movement details',
		removeMovement: 'Remove movement',
		leftSide: 'Left side',
		rightSide: 'Right side',
		notes: 'Notes',
		notesPlaceholder: 'Add notes about this movement...',
		notesAria: 'Movement notes',
		adjustSets: 'Adjust Sets',
		removeSet: 'Remove set',
		addSet: 'Add set',
		setCount: '{count} Sets',
		setCountSingular: '{count} Set'
	},
	rest: {
		defaultLabel: 'Rest',
		getReady: 'Get Ready',
		restBetweenSets: 'Rest between sets',
		restBeforeNext: 'Rest before next exercise',
		repsUnit: 'reps',
		perSide: '/ side',
		nextLabel: 'Next:',
		bilateralBothSides: 'L / R · Both sides',
		addTenSeconds: 'Add 10 seconds to rest',
		skipRest: 'Skip rest',
		skip: 'Skip',
		upNextPreview: 'Up Next Preview',
		alternatingSides: 'Alternating left & right sides'
	},
	set: {
		left: 'Left',
		right: 'Right',
		leftShort: 'L',
		rightShort: 'R',
		skip: 'Skip',
		resumeTimer: 'Resume timer',
		pauseTimer: 'Pause timer',
		resetTimer: 'Reset timer',
		subtractFiveSeconds: 'Subtract 5 seconds',
		addFiveSeconds: 'Add 5 seconds',
		resume: 'Resume',
		pause: 'Pause',
		resetRepCounter: 'Reset rep counter',
		done: 'Done',
		undo: 'Undo',
		skipped: 'Skipped',
		complete: 'Complete',
		notStarted: 'Not started'
	}
};

export const practiceEs: PracticeMessages = {
	movementTypes: {
		timed: 'tiempo',
		reps: 'reps',
		weighted: 'con peso',
		resistance_band: 'banda elástica'
	},
	categories: {
		Timed: 'Por tiempo',
		Repetitions: 'Repeticiones',
		Weighted: 'Con peso',
		'Resistance Band': 'Banda elástica'
	},
	player: {
		pageTitle: 'Práctica — Strtchy',
		exitConfirm: '¿Salir de la práctica? Tu progreso hasta ahora está guardado.',
		completeConfirm: '¿Completar la práctica?',
		completeError: 'No se pudo completar la práctica. Intenta de nuevo.',
		saveChangesError: 'No se pudieron guardar los cambios de la rutina. Intenta de nuevo.',
		saveSettingsError: 'No se pudo guardar la configuración',
		movementNotFound: 'Movimiento no encontrado',
		removeMovementConfirm: '¿Eliminar este movimiento de la rutina?',
		noMovements: 'No hay movimientos en esta rutina',
		readOnlyLabel: 'Modo solo lectura:',
		readOnlyBody: 'Esta práctica ya fue completada y no se puede modificar.',
		addMovement: 'Agregar movimiento',
		routineModifiedTitle: 'RUTINA MODIFICADA',
		routineModifiedBody:
			'Cambiaste la estructura de esta rutina durante la práctica (reordenaste movimientos, ajustaste series o agregaste ejercicios).',
		saving: 'Guardando...',
		saveAndFinish: 'Guardar y finalizar',
		finishWithoutSaving: 'Finalizar sin guardar',
		cancel: 'Cancelar',
		guestPracticeLabel: 'Práctica de invitado',
		guestFinishTitle: 'FINALIZAR PRÁCTICA',
		guestFinishBody:
			'Crea una cuenta gratuita para guardar esta práctica, seguir tu racha y crear rutinas personalizadas.',
		createFreeAccount: 'Crear cuenta gratis',
		finishing: 'Finalizando...',
		finishAndViewSummary: 'Finalizar y ver resumen',
		keepPracticing: 'Seguir practicando'
	},
	summary: {
		pageTitle: 'Resumen de práctica — Strtchy',
		backToRoutine: 'Rutina',
		sessionLogged: 'Sesión registrada',
		practiceComplete: 'PRÁCTICA COMPLETADA',
		guestSessionLabel: 'Sesión de invitado',
		guestSessionBody:
			'Crea una cuenta gratuita para guardar esta sesión, ver tu historial y crear rutinas personalizadas.',
		createFreeAccount: 'Crear cuenta gratis',
		logIn: 'Iniciar sesión',
		duration: 'Duración',
		inProgress: 'En curso',
		completed: 'Completadas',
		skipped: 'Omitidas',
		movements: 'Movimientos',
		sessionLog: 'REGISTRO DE SESIÓN',
		setLabel: 'Serie {number}',
		left: 'izquierda',
		right: 'derecha',
		skippedStatus: 'Omitida',
		repsUnit: 'reps',
		secondsUnit: 's',
		notes: 'NOTAS',
		practiceAgain: 'Practicar de nuevo',
		backToHome: 'Volver al inicio',
		feedbackPrompt: '¿Notaste algún error o problema durante esta práctica?',
		shareFeedback: 'Enviar comentarios'
	},
	history: {
		pageTitle: 'Historial de prácticas — Strtchy',
		backToHome: 'Inicio',
		heading: 'HISTORIAL DE PRÁCTICAS',
		sessionSingular: '{count} sesión registrada',
		sessionPlural: '{count} sesiones registradas',
		startSession: 'Iniciar sesión',
		emptyBody: 'Aún no hay sesiones. Elige una rutina para empezar tu práctica.',
		browseRoutines: 'Explorar rutinas',
		inProgress: 'En curso',
		previous: 'Anterior',
		next: 'Siguiente'
	},
	analytics: {
		ranges: {
			'7d': '7D',
			'30d': '30D',
			'90d': '90D',
			all: 'TODO'
		},
		momentumBanner: 'Buen comienzo. Practica mañana para iniciar tu primera racha.',
		kpi: {
			currentStreak: 'RACHA ACTUAL',
			daySingular: '{count} DÍA',
			dayPlural: '{count} DÍAS',
			activeToday: 'Activo hoy',
			atRisk: 'Practica hoy para mantenerla',
			bestStreak: 'Mejor: {count}d',
			timeLabel: 'TIEMPO ({range})',
			sessionsLabel: 'SESIONES ({range})',
			avgCompletion: 'PROMEDIO / CUMPLIMIENTO',
			activeDays: '{count} días activos',
			setsCompleted: '{count} series completadas',
			vsPrev: '{delta}% vs anterior',
			allTimeTotal: 'Histórico: {total}'
		},
		consistency: {
			title: 'CONSTANCIA · ÚLTIMAS 12 SEMANAS',
			less: 'Menos',
			more: 'Más',
			dayLabels: ['L', 'X', 'V'],
			noSessions: 'Día de descanso',
			sessionsCount: '{count} sesiones',
			sessionSingular: '1 sesión',
			tapHint: 'Toca un día para ver detalle'
		},
		volume: {
			title: 'TENDENCIA DE VOLUMEN',
			modeTime: 'Tiempo',
			modeSessions: 'Sesiones',
			setsCount: '{count} series',
			tapHint: 'Toca una barra para ver detalle'
		},
		breakdown: {
			topRoutines: 'RUTINAS PRINCIPALES',
			topMovements: 'MOVIMIENTOS PRINCIPALES',
			filterHint: 'Toca una rutina para filtrar',
			clearFilter: 'Quitar filtro',
			filteringBy: 'Filtro:',
			sessionLog: 'REGISTRO DE SESIONES',
			setsLabel: '{count} series',
			completionRate: '{rate}% comp.',
			noDataInPeriod: 'Sin sesiones completadas en este período.'
		}
	},
	relativeTime: {
		justNow: 'Justo ahora',
		minutesAgo: 'Hace {n} min',
		hoursAgo: 'Hace {n} h',
		daysAgo: 'Hace {n} d'
	},
	header: {
		back: 'Volver',
		exitPractice: 'Salir de la práctica',
		sets: 'Series',
		settings: 'Configuración de práctica'
	},
	footer: {
		progressLabel: '{completed} / {total} series · {percent}%',
		resumeWorkout: 'Reanudar práctica',
		pauseWorkout: 'Pausar práctica',
		completing: 'Finalizando...',
		finish: 'Finalizar'
	},
	pauseBanner: {
		paused: 'Práctica en pausa',
		resume: 'Reanudar'
	},
	startOverlay: {
		back: 'Volver',
		subtitle: 'Súbete al tapete. Presiona iniciar cuando estés listo.',
		setsCount: '{count} series',
		setSingular: '{count} serie',
		autoPlay: 'Reproducción automática',
		audio: 'Audio',
		screenAwake: 'Pantalla activa',
		equipmentNeeded: 'Equipo necesario',
		startPractice: 'Iniciar práctica'
	},
	settings: {
		title: 'CONFIGURACIÓN DE PRÁCTICA',
		close: 'Cerrar configuración',
		autoPlayTitle: 'Reproducción automática',
		autoPlayDesc: 'Avanzar automáticamente a la siguiente serie',
		autoPlayToggle: 'Alternar reproducción automática',
		audioCuesTitle: 'Señales de audio',
		audioCuesDesc: 'Reproducir tonos para temporizadores y finalización',
		audioCuesToggle: 'Alternar señales de audio',
		voiceCuesTitle: 'Guía por voz',
		voiceCuesDesc: 'Nombres de ejercicios y transiciones habladas',
		voiceCuesToggle: 'Alternar guía por voz',
		keepAwakeTitle: 'Mantener pantalla activa',
		keepAwakeDesc: 'Evitar que la pantalla se apague',
		keepAwakeToggle: 'Alternar mantener pantalla activa',
		cancel: 'Cancelar',
		saving: 'Guardando...',
		save: 'Guardar'
	},
	addModal: {
		title: 'AGREGAR MOVIMIENTO',
		close: 'Cerrar',
		searchPlaceholder: 'Buscar movimientos...',
		searchAriaLabel: 'Buscar movimientos',
		clearSearch: 'Limpiar búsqueda',
		noMatches: 'Ningún movimiento coincide con "{search}".'
	},
	detailModal: {
		close: 'Cerrar',
		formAndCues: 'Técnica y guía',
		details: 'Detalles',
		type: 'Tipo',
		defaultTarget: 'Objetivo predeterminado',
		switchSides: 'Cambio de lado',
		weightUnit: 'Unidad de peso',
		timePerRep: 'Tiempo por repetición',
		equipment: 'Equipo',
		bilateral: 'Bilateral',
		custom: 'Personalizado'
	},
	movementBlock: {
		switchSides: 'Cambio de lado',
		restBetweenSets: 'Descanso entre series',
		expand: 'Expandir',
		collapse: 'Contraer',
		moveUp: 'Subir',
		moveDown: 'Bajar',
		previewAria: 'Vista previa de {name}',
		previewTitle: 'Ver animación y guía',
		bilateralEachSide: 'I / D · Cada lado',
		showDetails: 'Ver detalles del movimiento',
		removeMovement: 'Eliminar movimiento',
		leftSide: 'Lado izquierdo',
		rightSide: 'Lado derecho',
		notes: 'Notas',
		notesPlaceholder: 'Agrega notas sobre este movimiento...',
		notesAria: 'Notas del movimiento',
		adjustSets: 'Ajustar series',
		removeSet: 'Quitar serie',
		addSet: 'Agregar serie',
		setCount: '{count} Series',
		setCountSingular: '{count} Serie'
	},
	rest: {
		defaultLabel: 'Descanso',
		getReady: 'Prepárate',
		restBetweenSets: 'Descanso entre series',
		restBeforeNext: 'Descanso antes del siguiente ejercicio',
		repsUnit: 'reps',
		perSide: '/ lado',
		nextLabel: 'Siguiente:',
		bilateralBothSides: 'I / D · Ambos lados',
		addTenSeconds: 'Sumar 10 segundos al descanso',
		skipRest: 'Omitir descanso',
		skip: 'Omitir',
		upNextPreview: 'Siguiente ejercicio',
		alternatingSides: 'Alternando lado izquierdo y derecho'
	},
	set: {
		left: 'Izquierda',
		right: 'Derecha',
		leftShort: 'I',
		rightShort: 'D',
		skip: 'Omitir',
		resumeTimer: 'Reanudar temporizador',
		pauseTimer: 'Pausar temporizador',
		resetTimer: 'Reiniciar temporizador',
		subtractFiveSeconds: 'Restar 5 segundos',
		addFiveSeconds: 'Sumar 5 segundos',
		resume: 'Reanudar',
		pause: 'Pausar',
		resetRepCounter: 'Reiniciar contador de repeticiones',
		done: 'Listo',
		undo: 'Deshacer',
		skipped: 'Omitida',
		complete: 'Completar',
		notStarted: 'Sin iniciar'
	}
};

const dictionaries: Record<Locale, PracticeMessages> = {
	en: practiceEn,
	es: practiceEs
};

export function getPracticeMessages(locale: Locale): PracticeMessages {
	return dictionaries[locale];
}

export function formatRelativeTime(dateInput: Date | string, locale: Locale): string {
	const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
	const pm = getPracticeMessages(locale);
	const diffMs = Date.now() - date.getTime();
	const diffMins = Math.floor(diffMs / 60000);
	const diffHours = Math.floor(diffMs / 3600000);
	const diffDays = Math.floor(diffMs / 86400000);

	if (diffMins < 1) return pm.relativeTime.justNow;
	if (diffMins < 60) return formatMessage(pm.relativeTime.minutesAgo, { n: diffMins });
	if (diffHours < 24) return formatMessage(pm.relativeTime.hoursAgo, { n: diffHours });
	if (diffDays < 7) return formatMessage(pm.relativeTime.daysAgo, { n: diffDays });
	return date.toLocaleDateString(locale === 'es' ? 'es-CO' : 'en-US');
}
