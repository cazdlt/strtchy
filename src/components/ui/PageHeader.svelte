<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { theme } from '#lib/theme.svelte.ts';
	import { getLocale, getMessages, lhref, stripLocalePrefix } from '#lib/i18n/index.ts';
	import LocaleSwitcher from './LocaleSwitcher.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { ArrowLeft, Sun, Moon, List, X, User } from 'phosphor-svelte';

	let {
		user = null,
		showNav = true,
		backUrl = null,
		backText = null,
		title = null,
		subtitle = null,
		maxWidth = 'max-w-5xl',
		children = undefined
	}: {
		user?: { id: string; name?: string | null; image?: string | null; role?: string | null } | null;
		showNav?: boolean;
		backUrl?: string | null;
		backText?: string | null;
		title?: string | null;
		subtitle?: string | null;
		maxWidth?: 'max-w-4xl' | 'max-w-5xl' | 'max-w-6xl';
		children?: Snippet | undefined;
	} = $props();

	let mobileMenuOpen = $state(false);

	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));
	const resolvedBackText = $derived(backText ?? m.common.back);

	const pathname = $derived(stripLocalePrefix(page.url.pathname));
	const isRoutinesActive = $derived(
		pathname === '/routines' || pathname.startsWith('/routine')
	);
	const isMovementsActive = $derived(
		pathname === '/movements' || pathname.startsWith('/movement')
	);
	const isHistoryActive = $derived(pathname.startsWith('/practices'));
	const isProfileActive = $derived(pathname.startsWith('/profile'));
	const isAdminActive = $derived(pathname.startsWith('/admin'));
	const isAdminUser = $derived(
		Boolean(
			user?.role
				?.split(',')
				.map((r) => r.trim())
				.includes('admin')
		)
	);

	function closeMobileMenu() {
		mobileMenuOpen = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && mobileMenuOpen) {
			closeMobileMenu();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="sticky top-0 z-50 bg-base/95 backdrop-blur-md border-b border-accent-track">
	<div class="{maxWidth} mx-auto px-6 sm:px-8 lg:px-12">
		<div class="flex items-center justify-between h-16 gap-4">
			<div class="flex items-center gap-4 min-w-0">
				{#if backUrl}
					<a
						href={lhref(backUrl, locale)}
						class="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors duration-150 group shrink-0"
					>
						<ArrowLeft
							weight="duotone"
							size={20}
							class="transform group-hover:-translate-x-0.5 transition-transform duration-150"
						/>
						<span class="hidden sm:inline font-display uppercase tracking-wider text-sm">
							{resolvedBackText}
						</span>
					</a>
				{:else}
					<a
						href={lhref('/', locale)}
						class="flex items-center gap-2.5 hover:opacity-80 transition-opacity duration-150 shrink-0"
					>
						<img src={favicon} alt="" class="w-8 h-8 shrink-0 select-none" />
						<span class="font-display text-2xl tracking-wider text-text-primary leading-none">
							STRTCHY
						</span>
					</a>
				{/if}

				{#if title}
					<div class="flex items-center gap-3 min-w-0">
						<span class="text-accent-track hidden sm:inline" aria-hidden="true">|</span>
						<div class="min-w-0">
							<span class="block font-display text-lg tracking-wider text-text-primary truncate leading-none">
								{title}
							</span>
							{#if subtitle}
								<span class="block text-text-muted text-xs hidden sm:block font-body truncate mt-0.5">
									{subtitle}
								</span>
							{/if}
						</div>
					</div>
				{/if}
			</div>

			<div class="flex items-center gap-1 sm:gap-2 shrink-0">
				{#if children}
					{@render children()}
				{/if}

				<LocaleSwitcher compact={true} />

				<!-- Theme Toggle -->
				<button
					type="button"
					onclick={() => theme.toggle()}
					class="p-2 text-text-secondary hover:text-accent-primary hover:bg-surface transition-colors duration-150"
					aria-label={m.common.switchTheme}
					title={m.common.switchThemeTitle}
				>
					{#if $theme === 'dark'}
						<Sun weight="duotone" size={20} />
					{:else}
						<Moon weight="duotone" size={20} />
					{/if}
				</button>

				{#if !showNav && user}
					<a
						href={lhref('/profile', locale)}
						class="w-10 h-10 flex items-center justify-center text-text-secondary hover:text-accent-primary hover:bg-surface transition-colors duration-150"
						aria-label={m.nav.profile}
						title={m.nav.profile}
					>
						<User weight="duotone" size={20} />
					</a>
				{/if}

				{#if showNav}
					<nav class="hidden md:flex items-center gap-1">
						<a
							href={lhref('/routines', locale)}
							class="px-3.5 py-2 transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap {isRoutinesActive
								? 'text-accent-primary bg-surface'
								: 'text-text-secondary hover:text-text-primary hover:bg-surface'}"
						>
							{m.nav.routines}
						</a>
						<a
							href={lhref('/movements', locale)}
							class="px-3.5 py-2 transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap {isMovementsActive
								? 'text-accent-primary bg-surface'
								: 'text-text-secondary hover:text-text-primary hover:bg-surface'}"
						>
							{m.nav.movements}
						</a>
						{#if user}
							<a
								href={lhref('/practices', locale)}
								class="px-3.5 py-2 transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap {isHistoryActive
									? 'text-accent-primary bg-surface'
									: 'text-text-secondary hover:text-text-primary hover:bg-surface'}"
							>
								{m.nav.history}
							</a>
							<a
								href={lhref('/profile', locale)}
								class="px-3.5 py-2 transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider flex items-center gap-2 whitespace-nowrap {isProfileActive
									? 'text-accent-primary bg-surface'
									: 'text-text-secondary hover:text-text-primary hover:bg-surface'}"
							>
								<User weight="duotone" size={18} />
								<span class="hidden lg:inline">{m.nav.profile}</span>
							</a>
							{#if isAdminUser}
								<a
									href="/admin"
									class="px-3.5 py-2 transition-colors duration-150 text-sm font-mono uppercase tracking-wider whitespace-nowrap {isAdminActive
										? 'text-accent-primary bg-surface'
										: 'text-text-muted hover:text-text-primary hover:bg-surface'}"
								>
									Admin
								</a>
							{/if}
						{:else}
							<a
								href={lhref('/login', locale)}
								class="px-3.5 py-2 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors duration-150 text-sm font-body font-semibold uppercase tracking-wider whitespace-nowrap"
							>
								{m.nav.login}
							</a>
							<a
								href={lhref('/register', locale)}
								class="px-5 py-2.5 bg-accent-primary hover:bg-accent-primary-light text-white transition-colors duration-150 font-display text-[1rem] tracking-widest uppercase ml-1 whitespace-nowrap"
							>
								{m.nav.signUp}
							</a>
						{/if}
					</nav>

					<!-- Mobile menu button -->
					<button
						type="button"
						class="md:hidden p-2 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors duration-150"
						onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
						aria-label={mobileMenuOpen ? m.common.closeMenu : m.common.openMenu}
						aria-expanded={mobileMenuOpen}
					>
						{#if mobileMenuOpen}
							<X weight="bold" size={22} />
						{:else}
							<List weight="duotone" size={22} />
						{/if}
					</button>
				{/if}
			</div>
		</div>
	</div>

	{#if showNav && mobileMenuOpen}
		<nav class="md:hidden border-t border-accent-track bg-surface">
			<div class="{maxWidth} mx-auto px-6 py-4 flex flex-col gap-1">
				<a
					href={lhref('/routines', locale)}
					onclick={closeMobileMenu}
					class="py-3 px-3 transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track {isRoutinesActive
						? 'text-accent-primary bg-surface-elevated'
						: 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'}"
				>
					{m.nav.routines}
				</a>
				<a
					href={lhref('/movements', locale)}
					onclick={closeMobileMenu}
					class="py-3 px-3 transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track {isMovementsActive
						? 'text-accent-primary bg-surface-elevated'
						: 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'}"
				>
					{m.nav.movements}
				</a>
				{#if user}
					<a
						href={lhref('/practices', locale)}
						onclick={closeMobileMenu}
						class="py-3 px-3 transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track {isHistoryActive
							? 'text-accent-primary bg-surface-elevated'
							: 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'}"
					>
						{m.nav.history}
					</a>
					<a
						href={lhref('/profile', locale)}
						onclick={closeMobileMenu}
						class="py-3 px-3 transition-colors font-body text-sm font-semibold uppercase tracking-wider {isProfileActive
							? 'text-accent-primary bg-surface-elevated'
							: 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'}"
					>
						{m.nav.profile}
					</a>
					{#if isAdminUser}
						<a
							href="/admin"
							onclick={closeMobileMenu}
							class="py-3 px-3 transition-colors font-mono text-sm uppercase tracking-wider border-t border-accent-track {isAdminActive
								? 'text-accent-primary bg-surface-elevated'
								: 'text-text-muted hover:text-text-primary hover:bg-surface-elevated'}"
						>
							Admin
						</a>
					{/if}
				{:else}
					<a
						href={lhref('/login', locale)}
						onclick={closeMobileMenu}
						class="py-3 px-3 text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors font-body text-sm font-semibold uppercase tracking-wider border-b border-accent-track"
					>
						{m.nav.login}
					</a>
					<a
						href={lhref('/register', locale)}
						onclick={closeMobileMenu}
						class="mt-3 py-3.5 px-4 bg-accent-primary hover:bg-accent-primary-light text-white text-center font-display text-lg tracking-widest uppercase transition-colors"
					>
						{m.nav.signUp}
					</a>
				{/if}
			</div>
		</nav>
	{/if}
</header>
