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
	}
};

export function getLandingCopy(locale: Locale = 'en'): LandingCopy {
	return landingCopy[locale] ?? landingCopy.en;
}
