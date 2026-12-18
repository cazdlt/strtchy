<script lang="ts">
	import { page } from '$app/state';
	import PageHeader from '../components/ui/PageHeader.svelte';
	import AppFooter from '../components/ui/AppFooter.svelte';
	import { movementArt } from '#lib/art/index.ts';
	import { getLocale, lhref } from '#lib/i18n/index.ts';
	import { getHomeMessages } from '#lib/i18n/messages/home.ts';
	import { ArrowLeft, ArrowClockwise, House, ListChecks, SignIn } from 'phosphor-svelte';

	const restingArt = movementArt({ name: 'Butterfly Stretch' });

	const locale = $derived(getLocale());
	const t = $derived(getHomeMessages(locale).errorPage);

	const status = $derived(page.status || 500);
	const requestId = $derived(page.error?.requestId);
	const currentUser = $derived(
		(page.data as { user?: { id: string; name?: string | null; image?: string | null } | null } | undefined)
			?.user ?? null
	);

	const copy = $derived.by(() => {
		if (status === 404) {
			return {
				title: t.notFoundTitle,
				body: t.notFoundBody
			};
		}
		if (status === 401 || status === 403) {
			return {
				title: t.restrictedTitle,
				body: t.restrictedBody
			};
		}
		if (status === 429) {
			return {
				title: t.rateLimitedTitle,
				body: t.rateLimitedBody
			};
		}
		return {
			title: t.serverErrorTitle,
			body: t.serverErrorBody
		};
	});

	function goBack() {
		if (window.history.length > 1) {
			window.history.back();
		} else {
			window.location.href = lhref('/', locale);
		}
	}
</script>

<svelte:head>
	<title>{status} — Strtchy</title>
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader user={currentUser} showNav={true} />

	<main class="flex-1 flex items-center justify-center px-6 sm:px-8 lg:px-12 py-16">
		<div
			class="w-full max-w-3xl bg-surface border border-accent-track p-8 sm:p-12"
			style="box-shadow: var(--shadow-floating);"
		>
			<div class="grid sm:grid-cols-12 gap-8 items-center">
				<div class="sm:col-span-8 space-y-5">
					<span class="block font-display text-7xl sm:text-8xl text-accent-primary leading-none tracking-wide">
						{status}
					</span>

					<div class="space-y-3">
						<h1 class="font-display text-4xl sm:text-5xl text-text-primary tracking-wide leading-none">
							{copy.title}
						</h1>
						<p class="font-body text-[1rem] text-text-secondary leading-relaxed max-w-xl">
							{copy.body}
						</p>
					</div>

					<div class="pt-3 flex flex-wrap items-center gap-3">
						{#if status === 404}
							<a
								href={lhref('/', locale)}
								class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase"
							>
								<House weight="duotone" size={18} />
								<span>{t.goHome}</span>
							</a>
							<a
								href={lhref('/routines', locale)}
								class="inline-flex items-center gap-2 px-6 py-3.5 bg-inset hover:bg-surface-elevated text-text-primary hover:text-accent-primary border border-accent-track hover:border-accent-primary transition-colors font-display text-[1rem] tracking-widest uppercase"
							>
								<ListChecks weight="duotone" size={18} />
								<span>{t.browseRoutines}</span>
							</a>
							<button
								type="button"
								onclick={goBack}
								class="inline-flex items-center gap-2 px-5 py-3.5 text-text-secondary hover:text-text-primary transition-colors font-body text-xs font-semibold uppercase tracking-wider"
							>
								<ArrowLeft weight="bold" size={14} />
								<span>{t.goBack}</span>
							</button>
						{:else if status === 401 || status === 403}
							<a
								href={lhref('/login', locale)}
								class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase"
							>
								<SignIn weight="duotone" size={18} />
								<span>{t.signIn}</span>
							</a>
							<a
								href={lhref('/', locale)}
								class="inline-flex items-center gap-2 px-6 py-3.5 bg-inset hover:bg-surface-elevated text-text-primary hover:text-accent-primary border border-accent-track hover:border-accent-primary transition-colors font-display text-[1rem] tracking-widest uppercase"
							>
								<House weight="duotone" size={18} />
								<span>{t.goHome}</span>
							</a>
						{:else}
							<button
								type="button"
								onclick={() => window.location.reload()}
								class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-[1rem] tracking-widest uppercase"
							>
								<ArrowClockwise weight="bold" size={18} />
								<span>{t.tryAgain}</span>
							</button>
							<a
								href={lhref('/', locale)}
								class="inline-flex items-center gap-2 px-6 py-3.5 bg-inset hover:bg-surface-elevated text-text-primary hover:text-accent-primary border border-accent-track hover:border-accent-primary transition-colors font-display text-[1rem] tracking-widest uppercase"
							>
								<House weight="duotone" size={18} />
								<span>{t.goHome}</span>
							</a>
						{/if}
					</div>

					{#if status >= 500 && requestId}
						<p class="pt-4 border-t border-accent-track font-mono text-xs text-text-muted">
							{t.referenceLabel}: {requestId}
						</p>
					{/if}
				</div>

				{#if restingArt}
					<div class="sm:col-span-4 flex items-center justify-center bg-base border border-accent-track p-6">
						<img
							src={restingArt.icon}
							alt=""
							class="w-36 h-36 sm:w-44 sm:h-44 object-contain opacity-90"
						/>
					</div>
				{/if}
			</div>
		</div>
	</main>

	<AppFooter user={currentUser} />
</div>
