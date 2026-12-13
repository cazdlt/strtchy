import type { Locale } from '../config';

export interface HomeMessages {
	seo: {
		title: string;
		description: string;
	};
	dashboard: {
		greetingMorning: string;
		greetingAfternoon: string;
		greetingEvening: string;
		practiceLabel: string;
		heroTitle: string;
		newRoutine: string;
		newMovement: string;
		statsRoutines: string;
		statsMovements: string;
		statsRecentSessions: string;
		pickRoutineHeading: string;
		seeAll: string;
		recentActivityHeading: string;
		fullHistory: string;
		emptyActivity: string;
		inProgress: string;
		movementLibraryHeading: string;
		browseAllCount: string;
		bilateralShort: string;
	};
	errorPage: {
		notFoundTitle: string;
		notFoundBody: string;
		restrictedTitle: string;
		restrictedBody: string;
		rateLimitedTitle: string;
		rateLimitedBody: string;
		serverErrorTitle: string;
		serverErrorBody: string;
		goHome: string;
		browseRoutines: string;
		goBack: string;
		signIn: string;
		tryAgain: string;
		referenceLabel: string;
	};
	guestBanner: {
		badge: string;
		body: string;
		signUp: string;
		logIn: string;
	};
	feedbackModal: {
		title: string;
		closeAria: string;
		receivedTitle: string;
		receivedBody: string;
		doneButton: string;
		categoryLabel: string;
		categoryAria: string;
		categories: {
			bug: string;
			idea: string;
			friction: string;
			other: string;
		};
		messageLabel: string;
		messagePlaceholder: string;
		emailLabel: string;
		emailOptional: string;
		emailPlaceholder: string;
		cancel: string;
		send: string;
		sending: string;
		validationMinLength: string;
		errorGeneric: string;
		errorNetwork: string;
	};
}

export const homeEn: HomeMessages = {
	seo: {
		title: 'Strtchy — Guided Mobility & Stretching',
		description:
			'Guided stretching and mobility routines with audio cues, bilateral timers, and 3D movement previews — built for humans and AI.'
	},
	dashboard: {
		greetingMorning: 'MORNING',
		greetingAfternoon: 'AFTERNOON',
		greetingEvening: 'EVENING',
		practiceLabel: 'PRACTICE',
		heroTitle: 'READY TO MOVE?',
		newRoutine: 'New Routine',
		newMovement: 'New Movement',
		statsRoutines: 'routines',
		statsMovements: 'movements',
		statsRecentSessions: 'recent sessions',
		pickRoutineHeading: 'PICK A ROUTINE',
		seeAll: 'See all',
		recentActivityHeading: 'RECENT ACTIVITY',
		fullHistory: 'Full history',
		emptyActivity: 'No sessions yet. Pick a routine above to begin.',
		inProgress: 'In progress',
		movementLibraryHeading: 'MOVEMENT LIBRARY',
		browseAllCount: 'Browse all {count}',
		bilateralShort: 'L/R'
	},
	errorPage: {
		notFoundTitle: 'PAGE NOT FOUND',
		notFoundBody:
			"We couldn't find that page. The link may have moved, or the routine might have been removed.",
		restrictedTitle: 'ACCESS RESTRICTED',
		restrictedBody:
			"You don't have permission to view this page. Sign in with the right account or head back home.",
		rateLimitedTitle: 'TAKE A BREATHER',
		rateLimitedBody: 'Too many requests in a short window. Wait a moment and try again.',
		serverErrorTitle: 'SOMETHING WENT WRONG',
		serverErrorBody:
			'We ran into an unexpected error loading this page. Your routines and practice history are safe.',
		goHome: 'Go Home',
		browseRoutines: 'Browse Routines',
		goBack: 'Go Back',
		signIn: 'Sign In',
		tryAgain: 'Try Again',
		referenceLabel: 'Reference'
	},
	guestBanner: {
		badge: 'Guest mode',
		body: 'Try any built-in routine now. Create a free account to save history and build custom sequences.',
		signUp: 'Sign up',
		logIn: 'Log in'
	},
	feedbackModal: {
		title: 'SEND FEEDBACK',
		closeAria: 'Close feedback dialog',
		receivedTitle: 'Feedback received',
		receivedBody: 'Thanks for taking a moment to share. We read every note.',
		doneButton: 'Done',
		categoryLabel: 'Category',
		categoryAria: 'Feedback category',
		categories: {
			bug: 'Bug',
			idea: 'Idea',
			friction: 'Friction',
			other: 'Other'
		},
		messageLabel: 'Message',
		messagePlaceholder: 'What worked, what felt off, or what would make Strtchy better?',
		emailLabel: 'Email',
		emailOptional: '(optional, if you want a reply)',
		emailPlaceholder: 'you@example.com',
		cancel: 'Cancel',
		send: 'Send',
		sending: 'Sending...',
		validationMinLength: 'Please enter at least 3 characters.',
		errorGeneric: 'Could not send feedback. Please try again.',
		errorNetwork: 'Network error. Please check your connection and try again.'
	}
};

export const homeEs: HomeMessages = {
	seo: {
		title: 'Strtchy — Movilidad y Estiramientos Guiados',
		description:
			'Rutinas guiadas de estiramiento y movilidad con indicaciones de audio, temporizadores bilaterales y vistas 3D, pensadas para personas e IA.'
	},
	dashboard: {
		greetingMorning: 'MAÑANA',
		greetingAfternoon: 'TARDE',
		greetingEvening: 'NOCHE',
		practiceLabel: 'PRÁCTICA DE',
		heroTitle: '¿LISTO PARA MOVERTE?',
		newRoutine: 'Nueva rutina',
		newMovement: 'Nuevo movimiento',
		statsRoutines: 'rutinas',
		statsMovements: 'movimientos',
		statsRecentSessions: 'sesiones recientes',
		pickRoutineHeading: 'ELIGE UNA RUTINA',
		seeAll: 'Ver todas',
		recentActivityHeading: 'ACTIVIDAD RECIENTE',
		fullHistory: 'Historial completo',
		emptyActivity: 'Aún no hay sesiones. Elige una rutina arriba para comenzar.',
		inProgress: 'En curso',
		movementLibraryHeading: 'BIBLIOTECA DE MOVIMIENTOS',
		browseAllCount: 'Ver los {count}',
		bilateralShort: 'I/D'
	},
	errorPage: {
		notFoundTitle: 'PÁGINA NO ENCONTRADA',
		notFoundBody:
			'No pudimos encontrar esa página. Es posible que el enlace haya cambiado o que la rutina se haya eliminado.',
		restrictedTitle: 'ACCESO RESTRINGIDO',
		restrictedBody:
			'No tienes permiso para ver esta página. Inicia sesión con la cuenta correcta o vuelve al inicio.',
		rateLimitedTitle: 'TOMA UN RESPIRO',
		rateLimitedBody: 'Demasiadas solicitudes en poco tiempo. Espera un momento e inténtalo de nuevo.',
		serverErrorTitle: 'ALGO SALIÓ MAL',
		serverErrorBody:
			'Ocurrió un error inesperado al cargar esta página. Tus rutinas y tu historial de práctica están a salvo.',
		goHome: 'Ir al inicio',
		browseRoutines: 'Ver rutinas',
		goBack: 'Volver',
		signIn: 'Iniciar sesión',
		tryAgain: 'Intentar de nuevo',
		referenceLabel: 'Referencia'
	},
	guestBanner: {
		badge: 'Modo invitado',
		body: 'Prueba cualquier rutina integrada ahora. Crea una cuenta gratis para guardar tu historial y armar secuencias propias.',
		signUp: 'Crear cuenta',
		logIn: 'Iniciar sesión'
	},
	feedbackModal: {
		title: 'ENVIAR COMENTARIOS',
		closeAria: 'Cerrar diálogo de comentarios',
		receivedTitle: 'Comentarios recibidos',
		receivedBody: 'Gracias por tomarte un momento para escribir. Leemos cada mensaje.',
		doneButton: 'Listo',
		categoryLabel: 'Categoría',
		categoryAria: 'Categoría de comentario',
		categories: {
			bug: 'Error',
			idea: 'Idea',
			friction: 'Fricción',
			other: 'Otro'
		},
		messageLabel: 'Mensaje',
		messagePlaceholder: '¿Qué funcionó bien, qué se sintió incómodo o qué mejoraría Strtchy?',
		emailLabel: 'Correo electrónico',
		emailOptional: '(opcional, si quieres recibir respuesta)',
		emailPlaceholder: 'tu@ejemplo.com',
		cancel: 'Cancelar',
		send: 'Enviar',
		sending: 'Enviando...',
		validationMinLength: 'Escribe al menos 3 caracteres.',
		errorGeneric: 'No se pudieron enviar los comentarios. Inténtalo de nuevo.',
		errorNetwork: 'Error de red. Verifica tu conexión e inténtalo de nuevo.'
	}
};

export function getHomeMessages(locale: Locale = 'en'): HomeMessages {
	return locale === 'es' ? homeEs : homeEn;
}
