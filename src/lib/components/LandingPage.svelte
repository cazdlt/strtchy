<script lang="ts">
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { theme } from '#lib/theme.svelte.ts';
	import { movementArt, routineCover } from '#lib/art/index.ts';
	import {
		getLocale,
		lhref,
		tRoutineDescription,
		tRoutineName,
		type Locale
	} from '#lib/i18n/index.ts';
	import { getLandingCopy } from '#lib/i18n/landing.ts';
	import LocaleSwitcher from '../../components/ui/LocaleSwitcher.svelte';
	import { trackEvent } from '#lib/analytics.ts';
	import {
		ArrowRight,
		ArrowsLeftRight,
		List,
		Moon,
		Play,
		SpeakerHigh,
		Sun,
		X
	} from 'phosphor-svelte';

	interface RoutineItem {
		id: string;
		name: string;
		description: string | null;
		movementCount: number;
		isCustom: boolean;
	}

	let {
		routines = [],
		locale = undefined
	}: {
		routines: RoutineItem[];
		locale?: Locale;
	} = $props();

	const activeLocale = $derived(locale ?? getLocale());
	const copy = $derived(getLandingCopy(activeLocale));

	let mobileMenuOpen = $state(false);
	let activeDemoIndex = $state(0);
	let prefersReducedMotion = $state(false);
	let videoFailed = $state(false);

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = mq.matches;
		const onChange = (e: MediaQueryListEvent) => {
			prefersReducedMotion = e.matches;
		};
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	const primaryTryHref = $derived(
		lhref(routines.length > 0 ? `/routine/${routines[0].id}` : '/routines', activeLocale)
	);

	const featuredRoutines = $derived(routines.slice(0, 6));
	const leadRoutine = $derived(featuredRoutines.length >= 2 ? featuredRoutines[0] : null);
	const secondaryRoutines = $derived(
		featuredRoutines.length >= 2 ? featuredRoutines.slice(1) : featuredRoutines
	);

	const activeDemo = $derived(
		copy.onTheMat.demoTabs[activeDemoIndex] ?? copy.onTheMat.demoTabs[0]
	);
	const activeArt = $derived(movementArt({ name: activeDemo.movementName }));
	const activeVideoSrc = $derived(
		activeArt ? ($theme === 'dark' ? activeArt.dark : activeArt.light) : null
	);

	function selectDemo(index: number) {
		activeDemoIndex = index;
		videoFailed = false;
	}

	function closeMobileMenu() {
		mobileMenuOpen = false;
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && mobileMenuOpen) {
			closeMobileMenu();
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<!-- Sticky Top Navigation -->
	<header class="sticky top-0 z-50 bg-base/95 backdrop-blur-md border-b border-accent-track">
		<div class="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12">
			<div class="flex items-center justify-between h-16 gap-4">
				<a
					href={lhref('/', activeLocale)}
					class="flex items-center gap-2.5 hover:opacity-80 transition-opacity duration-150 shrink-0"
				>
					<img src={favicon} alt="" class="w-8 h-8 shrink-0 select-none" />
					<span class="font-display text-2xl tracking-wider text-text-primary leading-none">
						STRTCHY
					</span>
				</a>

				<!-- Desktop Nav -->
				<nav class="hidden md:flex items-center gap-1 flex-wrap justify-end">
					<a
						href={lhref('/routines', activeLocale)}
						class="px-3.5 py-2 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap"
					>
						{copy.nav.routines}
					</a>
					<a
						href={lhref('/movements', activeLocale)}
						class="px-3.5 py-2 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap"
					>
						{copy.nav.movements}
					</a>
					<LocaleSwitcher compact={true} />
					<button
						type="button"
						onclick={() => theme.toggle()}
						class="p-2 text-text-secondary hover:text-accent-primary hover:bg-surface transition-colors duration-150"
						aria-label={copy.nav.toggleTheme}
						title={copy.nav.toggleTheme}
					>
						{#if $theme === 'dark'}
							<Sun weight="duotone" size={20} />
						{:else}
							<Moon weight="duotone" size={20} />
						{/if}
					</button>
					<a
						href={lhref('/login', activeLocale)}
						class="px-3.5 py-2 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap"
					>
						{copy.nav.login}
					</a>
					<a
						href={lhref('/register', activeLocale)}
						onclick={() => trackEvent('landing_cta', { location: 'nav' })}
						class="px-5 py-2.5 bg-accent-primary hover:bg-accent-primary-light text-white transition-colors duration-150 font-display text-[1rem] tracking-widest uppercase ml-1 whitespace-nowrap"
					>
						{copy.nav.getStarted}
					</a>
				</nav>

				<!-- Mobile Controls -->
				<div class="flex md:hidden items-center gap-1">
					<LocaleSwitcher compact={true} />
					<button
						type="button"
						onclick={() => theme.toggle()}
						class="p-2 text-text-secondary hover:text-accent-primary hover:bg-surface transition-colors duration-150"
						aria-label={copy.nav.toggleTheme}
					>
						{#if $theme === 'dark'}
							<Sun weight="duotone" size={20} />
						{:else}
							<Moon weight="duotone" size={20} />
						{/if}
					</button>
					<button
						type="button"
						onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
						class="p-2 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors duration-150"
						aria-label={mobileMenuOpen ? copy.nav.closeMenu : copy.nav.openMenu}
						aria-expanded={mobileMenuOpen}
					>
						{#if mobileMenuOpen}
							<X weight="bold" size={22} />
						{:else}
							<List weight="duotone" size={22} />
						{/if}
					</button>
				</div>
			</div>
		</div>

		<!-- Mobile Drawer -->
		{#if mobileMenuOpen}
			<nav class="md:hidden border-t border-accent-track bg-surface">
				<div class="max-w-6xl mx-auto px-6 py-4 flex flex-col gap-1">
					<a
						href={lhref('/routines', activeLocale)}
						onclick={closeMobileMenu}
						class="py-3 px-3 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track"
					>
						{copy.nav.routines}
					</a>
					<a
						href={lhref('/movements', activeLocale)}
						onclick={closeMobileMenu}
						class="py-3 px-3 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track"
					>
						{copy.nav.movements}
					</a>
					<a
						href={lhref('/login', activeLocale)}
						onclick={closeMobileMenu}
						class="py-3 px-3 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track"
					>
						{copy.nav.login}
					</a>
					<a
						href={lhref('/register', activeLocale)}
						onclick={() => {
							trackEvent('landing_cta', { location: 'nav_mobile' });
							closeMobileMenu();
						}}
						class="mt-3 py-3.5 px-4 bg-accent-primary hover:bg-accent-primary-light text-white text-center font-display text-lg tracking-widest uppercase transition-colors"
					>
						{copy.nav.getStarted}
					</a>
				</div>
			</nav>
		{/if}
	</header>

	<main class="flex-1">
		<!-- Full-Bleed Editorial Hero -->
		<section class="relative min-h-[76vh] lg:min-h-[82vh] flex items-end lg:items-center overflow-hidden border-b-2 border-accent-track">
			<img
				src="/assets/hero/login.jpg"
				alt=""
				class="absolute inset-0 w-full h-full object-cover object-[72%_65%] sm:object-[78%_70%] select-none pointer-events-none"
			/>
			<div class="hero-scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>

			<div class="relative z-10 max-w-6xl mx-auto w-full px-6 sm:px-8 lg:px-12 py-16 sm:py-24">
				<div class="max-w-2xl">
					<h1 class="landing-reveal font-display text-[3.5rem] sm:text-[5rem] lg:text-[5.75rem] text-text-primary tracking-wide leading-[0.94]">
						{copy.hero.headlineLine1}<br />
						<span class="text-accent-primary">{copy.hero.headlineLine2}</span>
					</h1>

					<p class="landing-reveal landing-reveal-delay-1 font-body text-[1rem] sm:text-lg text-text-secondary max-w-xl leading-relaxed mt-6">
						{copy.hero.subcopy}
					</p>

					<div class="landing-reveal landing-reveal-delay-2 mt-9 flex flex-wrap items-center gap-4">
						<a
							href={primaryTryHref}
							onclick={() => trackEvent('landing_cta', { location: 'hero_primary' })}
							class="inline-flex items-center gap-3 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
							style="box-shadow: var(--shadow-floating);"
						>
							<Play weight="fill" size={18} />
							<span>{copy.hero.primaryCta}</span>
							<ArrowRight weight="bold" size={18} />
						</a>

						<a
							href={lhref('/register', activeLocale)}
							onclick={() => trackEvent('landing_cta', { location: 'hero_secondary' })}
							class="inline-flex items-center gap-2 px-7 py-4 bg-surface/90 text-text-primary hover:text-accent-primary transition-colors border-2 border-accent-track hover:border-accent-primary font-display text-lg tracking-widest uppercase"
						>
							{copy.hero.secondaryCta}
						</a>
					</div>

					<p class="landing-reveal landing-reveal-delay-3 mt-5 font-body text-sm text-text-muted">
						{copy.hero.reassurance}
					</p>
				</div>
			</div>
		</section>

		<!-- Interactive "Stay on the Mat" Spread -->
		<section class="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-28 border-b border-accent-track">
			<div class="max-w-2xl">
				<h2 class="font-display text-4xl sm:text-5xl text-text-primary tracking-wide leading-none">
					{copy.onTheMat.heading}
				</h2>
				<p class="font-body text-[1rem] sm:text-lg text-text-secondary mt-3">
					{copy.onTheMat.subheading}
				</p>
			</div>

			<div class="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start mt-12">
				<!-- Left: Interactive Live Practice Stage -->
				<div class="lg:col-span-7">
					<div
						class="bg-base border border-accent-track"
						style="box-shadow: var(--shadow-elevated);"
					>
						<!-- Top Status Bar -->
						<div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-surface border-b border-accent-track">
							<div class="flex items-center gap-3 min-w-0">
								<span class="font-title text-[1rem] text-text-primary truncate">
									{activeDemo.label}
								</span>
								{#if activeDemo.bilateral}
									<span class="inline-flex items-center gap-1 px-2 py-0.5 bg-accent-primary/10 text-accent-primary font-mono text-xs uppercase tracking-wider shrink-0">
										<ArrowsLeftRight weight="bold" size={12} />
										{copy.onTheMat.bilateralBadge}
									</span>
								{/if}
							</div>
							<span class="font-mono text-xs uppercase tracking-wider text-accent-primary shrink-0">
								{activeDemo.sideLabel}
							</span>
						</div>

						<!-- 3D Movement Stage -->
						<div class="aspect-[16/10] bg-base relative overflow-hidden flex items-center justify-center">
							{#if activeArt}
								{#if !prefersReducedMotion && activeVideoSrc && !videoFailed}
									{#key `${activeDemo.movementName}-${$theme}`}
										<video
											autoplay
											loop
											muted
											playsinline
											poster={activeArt.icon}
											src={activeVideoSrc}
											onerror={() => (videoFailed = true)}
											class="w-full h-full object-contain"
										></video>
									{/key}
								{:else}
									<img
										src={activeArt.icon}
										alt={activeDemo.label}
										class="w-full h-full object-contain p-6"
									/>
								{/if}
							{/if}
						</div>

						<!-- Bottom Cue Strip -->
						<div class="border-t border-accent-track bg-surface px-5 py-4 flex items-center gap-3">
							<SpeakerHigh weight="duotone" size={18} class="text-accent-warm shrink-0" />
							<p class="font-body text-sm text-text-secondary italic">
								{activeDemo.cue}
							</p>
						</div>
					</div>

					<!-- Interactive Movement Tabs -->
					<div class="grid grid-cols-1 sm:grid-cols-3 border-x border-b border-accent-track bg-surface">
						{#each copy.onTheMat.demoTabs as tab, idx}
							{@const isActive = idx === activeDemoIndex}
							<button
								type="button"
								onclick={() => selectDemo(idx)}
								aria-pressed={isActive}
								class="text-left px-4 py-3.5 transition-colors duration-150 border-b sm:border-b-0 sm:border-r last:border-b-0 sm:last:border-r-0 border-accent-track {isActive
									? 'bg-surface-elevated border-t-2 border-t-accent-primary text-text-primary'
									: 'bg-surface hover:bg-surface-elevated text-text-secondary'}"
							>
								<span class="block font-title text-sm text-text-primary leading-snug">
									{tab.label}
								</span>
								<span class="block font-mono text-xs text-text-muted mt-1">
									{tab.hold}
								</span>
							</button>
						{/each}
					</div>
				</div>

				<!-- Right: Three Editorial Pillars -->
				<div class="lg:col-span-5 divide-y divide-accent-track border-t border-b border-accent-track">
					{#each copy.onTheMat.pillars as pillar, index}
						<div class="py-7 {index === 0 ? 'lg:pt-2' : ''}">
							<h3 class="font-title text-xl text-text-primary mb-2">
								{pillar.title}
							</h3>
							<p class="font-body text-sm sm:text-[1rem] text-text-secondary leading-relaxed">
								{pillar.body}
							</p>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<!-- Editorial Routines Showcase -->
		<section class="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-28 border-b border-accent-track">
			<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-accent-track">
				<div>
					<h2 class="font-display text-4xl sm:text-5xl text-text-primary tracking-wide leading-none">
						{copy.routines.heading}
					</h2>
					<p class="font-body text-sm sm:text-[1rem] text-text-secondary mt-2">
						{copy.routines.subheading}
					</p>
				</div>

				<a
					href={lhref('/routines', activeLocale)}
					class="inline-flex items-center gap-2 text-text-secondary hover:text-accent-primary transition-colors text-sm font-body font-semibold uppercase tracking-wider shrink-0"
				>
					<span>{copy.routines.seeAll}</span>
					<ArrowRight weight="bold" size={14} />
				</a>
			</div>

			{#if featuredRoutines.length > 0}
				<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
					{#if leadRoutine}
						{@const leadCover = routineCover(leadRoutine)}
						{@const leadName = tRoutineName(leadRoutine, activeLocale)}
						{@const leadDesc = tRoutineDescription(leadRoutine, activeLocale)}
						<a
							href={lhref(`/routine/${leadRoutine.id}`, activeLocale)}
							class="group sm:col-span-2 lg:col-span-2 grid md:grid-cols-12 bg-surface border border-accent-track hover:border-accent-primary/60 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
							style="box-shadow: var(--shadow-elevated);"
						>
							<div class="md:col-span-7 bg-inset overflow-hidden aspect-[16/10] md:aspect-auto md:h-full">
								{#if leadCover}
									<img
										src={leadCover}
										alt=""
										loading="lazy"
										class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
										style="object-position: 50% 68%;"
									/>
								{/if}
							</div>

							<div class="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-l border-accent-track">
								<div class="space-y-3">
									<span class="inline-block font-mono text-xs uppercase tracking-widest text-accent-warm">
										{copy.routines.featuredLabel}
									</span>
									<h3 class="font-display text-3xl sm:text-4xl text-text-primary group-hover:text-accent-primary transition-colors tracking-wide leading-none">
										{leadName}
									</h3>
									{#if leadDesc}
										<p class="font-body text-sm text-text-secondary leading-relaxed line-clamp-3">
											{leadDesc}
										</p>
									{/if}
								</div>

								<div class="flex items-center justify-between pt-4 border-t border-accent-track">
									<span class="font-mono text-xs text-text-muted uppercase tracking-wider">
										{leadRoutine.movementCount || '?'} {copy.routines.movesUnit}
									</span>
									<span class="inline-flex items-center gap-1.5 font-display text-[1rem] tracking-widest uppercase text-accent-primary group-hover:translate-x-0.5 transition-transform">
										{copy.routines.startAction}
										<ArrowRight weight="bold" size={14} />
									</span>
								</div>
							</div>
						</a>
					{/if}

					{#each secondaryRoutines as routine}
						{@const cover = routineCover(routine)}
						{@const routineName = tRoutineName(routine, activeLocale)}
						{@const routineDesc = tRoutineDescription(routine, activeLocale)}
						<a
							href={lhref(`/routine/${routine.id}`, activeLocale)}
							class="group bg-surface border border-accent-track hover:border-accent-primary/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
							style="box-shadow: var(--shadow-elevated);"
						>
							{#if cover}
								<div class="aspect-[16/10] bg-inset overflow-hidden border-b border-accent-track">
									<img
										src={cover}
										alt=""
										loading="lazy"
										class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
										style="object-position: 50% 68%;"
									/>
								</div>
							{/if}

							<div class="p-5 flex-1 flex flex-col justify-between gap-4">
								<div>
									<h3 class="font-title text-lg text-text-primary group-hover:text-accent-primary transition-colors leading-snug mb-2">
										{routineName}
									</h3>
									{#if routineDesc}
										<p class="font-body text-sm text-text-muted line-clamp-2 leading-relaxed">
											{routineDesc}
										</p>
									{/if}
								</div>

								<div class="flex items-center justify-between pt-3 border-t border-accent-track">
									<span class="font-mono text-xs text-text-muted uppercase tracking-wider">
										{routine.movementCount || '?'} {copy.routines.movesUnit}
									</span>
									<span class="w-8 h-8 flex items-center justify-center bg-accent-primary/10 group-hover:bg-accent-primary transition-colors">
										<Play
											weight="fill"
											size={14}
											class="text-accent-primary group-hover:text-white transition-colors"
										/>
									</span>
								</div>
							</div>
						</a>
					{/each}
				</div>
			{:else}
				<div
					class="bg-surface p-8 border border-accent-track text-center"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="text-text-secondary font-body mb-4">{copy.routines.emptyBody}</p>
					<a
						href={lhref('/routines', activeLocale)}
						class="inline-flex items-center gap-2 px-6 py-3 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase"
					>
						<span>{copy.routines.seeAll}</span>
						<ArrowRight weight="bold" size={16} />
					</a>
				</div>
			{/if}
		</section>

		<!-- Atmospheric Closing Invitation -->
		<section class="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-20 sm:py-28">
			<div
				class="relative overflow-hidden border border-accent-track bg-surface"
				style="box-shadow: var(--shadow-floating);"
			>
				<img
					src="/assets/routines/estiramiento-nocturno.jpg"
					alt=""
					loading="lazy"
					class="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
				/>
				<div class="closing-scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>

				<div class="relative z-10 p-8 sm:p-12 lg:p-16 max-w-2xl space-y-6">
					<h2 class="font-display text-4xl sm:text-6xl text-text-primary tracking-wide leading-[0.95]">
						{copy.closing.heading}
					</h2>
					<p class="font-body text-[1rem] text-text-secondary leading-relaxed max-w-lg">
						{copy.closing.body}
					</p>
					<div class="flex flex-wrap items-center gap-4 pt-2">
						<a
							href={lhref('/register', activeLocale)}
							onclick={() => trackEvent('landing_cta', { location: 'closing_primary' })}
							class="inline-flex items-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors duration-150 font-display text-lg tracking-widest uppercase"
						>
							<span>{copy.closing.primaryCta}</span>
							<ArrowRight weight="bold" size={18} />
						</a>
						<a
							href={lhref('/routines', activeLocale)}
							onclick={() => trackEvent('landing_cta', { location: 'closing_secondary' })}
							class="inline-flex items-center gap-2 px-7 py-4 bg-surface/90 text-text-primary hover:text-accent-primary border-2 border-accent-track hover:border-accent-primary transition-colors font-display text-lg tracking-widest uppercase"
						>
							{copy.closing.secondaryCta}
						</a>
					</div>
				</div>
			</div>
		</section>
	</main>

	<!-- Minimal Editorial Footer -->
	<footer class="border-t-2 border-accent-track bg-base">
		<div class="max-w-6xl mx-auto px-6 sm:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
			<div class="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
				<span class="font-display text-xl tracking-wider text-text-primary">STRTCHY</span>
				<span class="text-accent-track" aria-hidden="true">|</span>
				<span class="text-text-muted text-xs font-body">{copy.footer.tagline}</span>
			</div>

			<nav class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-body font-semibold uppercase tracking-wider text-text-muted">
				<a href={lhref('/routines', activeLocale)} class="hover:text-accent-primary transition-colors">{copy.footer.links.routines}</a>
				<a href={lhref('/movements', activeLocale)} class="hover:text-accent-primary transition-colors">{copy.footer.links.movements}</a>
				<a href={lhref('/integrations', activeLocale)} class="hover:text-accent-primary transition-colors">API &amp; MCP</a>
				<a href={lhref('/login', activeLocale)} class="hover:text-accent-primary transition-colors">{copy.footer.links.login}</a>
				<a href={lhref('/register', activeLocale)} class="hover:text-accent-primary transition-colors">{copy.footer.links.signUp}</a>
				<a href={lhref('/terms', activeLocale)} class="hover:text-accent-primary transition-colors">{copy.footer.links.terms}</a>
				<a href={lhref('/privacy', activeLocale)} class="hover:text-accent-primary transition-colors">{copy.footer.links.privacy}</a>
			</nav>
		</div>
	</footer>
</div>

<style>
	.hero-scrim {
		background:
			linear-gradient(
				to top,
				var(--color-base) 0%,
				color-mix(in srgb, var(--color-base) 90%, transparent) 42%,
				color-mix(in srgb, var(--color-base) 45%, transparent) 78%,
				color-mix(in srgb, var(--color-base) 20%, transparent) 100%
			);
	}

	@media (min-width: 1024px) {
		.hero-scrim {
			background:
				linear-gradient(
					95deg,
					var(--color-base) 0%,
					color-mix(in srgb, var(--color-base) 92%, transparent) 38%,
					color-mix(in srgb, var(--color-base) 55%, transparent) 68%,
					color-mix(in srgb, var(--color-base) 18%, transparent) 100%
				);
		}
	}

	.closing-scrim {
		background:
			linear-gradient(
				to top,
				var(--color-surface) 0%,
				color-mix(in srgb, var(--color-surface) 92%, transparent) 55%,
				color-mix(in srgb, var(--color-surface) 58%, transparent) 100%
			);
	}

	@media (min-width: 768px) {
		.closing-scrim {
			background:
				linear-gradient(
					95deg,
					var(--color-surface) 0%,
					color-mix(in srgb, var(--color-surface) 94%, transparent) 44%,
					color-mix(in srgb, var(--color-surface) 62%, transparent) 72%,
					color-mix(in srgb, var(--color-surface) 22%, transparent) 100%
				);
		}
	}
</style>
