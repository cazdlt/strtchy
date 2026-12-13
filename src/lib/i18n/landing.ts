import type { Locale } from './config';
export type { Locale };

export interface LandingDemoTab {
	movementName: string;
	label: string;
	sideLabel: string;
	cue: string;
	bilateral: boolean;
	hold: string;
}

export interface LandingPillar {
	title: string;
	body: string;
}

export interface LandingCopy {
	nav: {
		routines: string;
		movements: string;
		login: string;
		getStarted: string;
		toggleTheme: string;
		openMenu: string;
		closeMenu: string;
	};
	hero: {
		headlineLine1: string;
		headlineLine2: string;
		subcopy: string;
		primaryCta: string;
		secondaryCta: string;
		reassurance: string;
	};
	onTheMat: {
		heading: string;
		subheading: string;
		bilateralBadge: string;
		demoTabs: readonly LandingDemoTab[];
		pillars: readonly LandingPillar[];
	};
	routines: {
		heading: string;
		subheading: string;
		seeAll: string;
		featuredLabel: string;
		movesUnit: string;
		startAction: string;
		emptyBody: string;
	};
	closing: {
		heading: string;
		body: string;
		primaryCta: string;
		secondaryCta: string;
	};
	footer: {
		tagline: string;
		links: {
			routines: string;
			movements: string;
			login: string;
			signUp: string;
			terms: string;
			privacy: string;
		};
	};
}

export const landingCopy: Partial<Record<Locale, LandingCopy>> & { en: LandingCopy } = {
	en: {
		nav: {
			routines: 'Routines',
			movements: 'Movements',
			login: 'Log in',
			getStarted: 'Sign up',
			toggleTheme: 'Switch color theme',
			openMenu: 'Open menu',
			closeMenu: 'Close menu'
		},
		hero: {
			headlineLine1: 'STRETCH WITHOUT',
			headlineLine2: 'WATCHING THE CLOCK.',
			subcopy:
				'Guided mobility and stretching with spoken cues, automatic left-to-right pacing, and calm timers—so you stay on the mat instead of tapping your phone.',
			primaryCta: 'Try a Routine',
			secondaryCta: 'Create Free Account',
			reassurance: 'No account needed to try your first session.'
		},
		onTheMat: {
			heading: 'STAY ON THE MAT',
			subheading: 'Every session is paced for hands-free practice.',
			bilateralBadge: 'L / R',
			demoTabs: [
				{
					movementName: 'Pigeon Stretch',
					label: 'Pigeon Stretch',
					sideLabel: 'Left side · 0:45',
					cue: '"Breathe into the hip — switch sides in 5 seconds"',
					bilateral: true,
					hold: '45s / side'
				},
				{
					movementName: 'Thread the Needle',
					label: 'Thread the Needle',
					sideLabel: 'Right side · 0:30',
					cue: '"Halfway there — keep your shoulder grounded"',
					bilateral: true,
					hold: '30s / side'
				},
				{
					movementName: 'Cat-Cow',
					label: 'Cat-Cow',
					sideLabel: 'Slow flow · 0:60',
					cue: '"Move with your breath — ten seconds left"',
					bilateral: false,
					hold: '60s flow'
				}
			],
			pillars: [
				{
					title: 'Voice-led pacing',
					body: 'Spoken transitions, halfway markers, and gentle rest chimes keep your eyes off the screen and on your alignment.'
				},
				{
					title: 'Left and right, handled',
					body: 'Bilateral stretches automatically pause for a short transition and cue you to switch sides without breaking flow.'
				},
				{
					title: 'Adjust for today, not forever',
					body: 'Shorten a hold, add a set, or swap a movement before or during a session without altering your saved routine.'
				}
			]
		},
		routines: {
			heading: 'READY-TO-PLAY ROUTINES',
			subheading: 'Open any sequence and press play—nothing to configure.',
			seeAll: 'Browse all routines',
			featuredLabel: 'Start here',
			movesUnit: 'movements',
			startAction: 'Open routine',
			emptyBody: 'Explore our guided mobility and recovery library.'
		},
		closing: {
			heading: 'TEN MINUTES A DAY ADDS UP.',
			body: 'Create a free account to save your session history, build custom routines from the movement library, and pick up on any device.',
			primaryCta: 'Create Free Account',
			secondaryCta: 'Browse Routines'
		},
		footer: {
			tagline: 'Move better, every day.',
			links: {
				routines: 'Routines',
				movements: 'Movements',
				login: 'Log in',
				signUp: 'Sign up',
				terms: 'Terms',
				privacy: 'Privacy'
			}
		}
	},
	es: {
		nav: {
			routines: 'Rutinas',
			movements: 'Movimientos',
			login: 'Iniciar sesión',
			getStarted: 'Crear cuenta',
			toggleTheme: 'Cambiar tema de color',
			openMenu: 'Abrir menú',
			closeMenu: 'Cerrar menú'
		},
		hero: {
			headlineLine1: 'ESTIRA SIN',
			headlineLine2: 'MIRAR EL RELOJ.',
			subcopy:
				'Movilidad y estiramientos guiados con indicaciones por voz, cambio automático de lado y temporizadores serenos para quedarte en el mat sin tocar el teléfono.',
			primaryCta: 'Probar una rutina',
			secondaryCta: 'Crear cuenta gratis',
			reassurance: 'No necesitas cuenta para probar tu primera sesión.'
		},
		onTheMat: {
			heading: 'QUÉDATE EN EL MAT',
			subheading: 'Cada sesión está pensada para practicar sin usar las manos.',
			bilateralBadge: 'I / D',
			demoTabs: [
				{
					movementName: 'Pigeon Stretch',
					label: 'Postura de la paloma',
					sideLabel: 'Lado izquierdo · 0:45',
					cue: '"Respira hacia la cadera — cambia de lado en 5 segundos"',
					bilateral: true,
					hold: '45 s / lado'
				},
				{
					movementName: 'Thread the Needle',
					label: 'Enhebrar la aguja',
					sideLabel: 'Lado derecho · 0:30',
					cue: '"A mitad de camino — mantén el hombro apoyado"',
					bilateral: true,
					hold: '30 s / lado'
				},
				{
					movementName: 'Cat-Cow',
					label: 'Gato-Vaca',
					sideLabel: 'Flujo lento · 0:60',
					cue: '"Muévete con tu respiración — quedan diez segundos"',
					bilateral: false,
					hold: '60 s continuo'
				}
			],
			pillars: [
				{
					title: 'Ritmo guiado por voz',
					body: 'Transiciones habladas, avisos a mitad de serie y campanas suaves de descanso mantienen tu vista fuera de la pantalla y en tu postura.'
				},
				{
					title: 'Izquierda y derecha, resuelto',
					body: 'Los estiramientos bilaterales pausan automáticamente para una transición breve y te indican cuándo cambiar de lado sin cortar el flujo.'
				},
				{
					title: 'Ajusta para hoy, no para siempre',
					body: 'Acorta una postura, suma una serie o cambia un movimiento antes o durante la sesión sin modificar tu rutina guardada.'
				}
			]
		},
		routines: {
			heading: 'RUTINAS LISTAS PARA EMPEZAR',
			subheading: 'Abre cualquier secuencia y dale play: no hay nada que configurar.',
			seeAll: 'Ver todas las rutinas',
			featuredLabel: 'Empieza aquí',
			movesUnit: 'movimientos',
			startAction: 'Abrir rutina',
			emptyBody: 'Explora nuestra biblioteca guiada de movilidad y recuperación.'
		},
		closing: {
			heading: 'DIEZ MINUTOS AL DÍA SUMAN.',
			body: 'Crea una cuenta gratis para guardar tu historial de sesiones, armar rutinas personalizadas desde la biblioteca de movimientos y continuar en cualquier dispositivo.',
			primaryCta: 'Crear cuenta gratis',
			secondaryCta: 'Explorar rutinas'
		},
		footer: {
			tagline: 'Muévete mejor, cada día.',
			links: {
				routines: 'Rutinas',
				movements: 'Movimientos',
				login: 'Iniciar sesión',
				signUp: 'Crear cuenta',
				terms: 'Términos',
				privacy: 'Privacidad'
			}
		}
	}
};

export function getLandingCopy(locale: Locale = 'en'): LandingCopy {
	return landingCopy[locale] ?? landingCopy.en;
}
