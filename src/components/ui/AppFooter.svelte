<script lang="ts">
	import { getLocale, getMessages, lhref } from '#lib/i18n/index.ts';
	import FeedbackModal from './FeedbackModal.svelte';

	let {
		user = null,
		maxWidth = 'max-w-5xl'
	}: {
		user?: { id: string; email?: string | null } | null;
		maxWidth?: 'max-w-4xl' | 'max-w-5xl' | 'max-w-6xl';
	} = $props();

	let feedbackOpen = $state(false);
	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));
</script>

<footer class="border-t-2 border-accent-track bg-base mt-auto">
	<div
		class="{maxWidth} mx-auto px-6 sm:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-center justify-between gap-6"
	>
		<div class="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
			<span class="font-display text-xl tracking-wider text-text-primary">STRTCHY</span>
			<span class="text-accent-track" aria-hidden="true">|</span>
			<span class="text-text-muted text-xs font-body">{m.footer.tagline}</span>
		</div>

		<nav
			class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-body font-semibold uppercase tracking-wider text-text-muted"
		>
			<a href={lhref('/routines', locale)} class="hover:text-accent-primary transition-colors">
				{m.nav.routines}
			</a>
			<a href={lhref('/movements', locale)} class="hover:text-accent-primary transition-colors">
				{m.nav.movements}
			</a>
			<a href={lhref('/integrations', locale)} class="hover:text-accent-primary transition-colors">
				{m.nav.integrations}
			</a>
			{#if user}
				<a href={lhref('/practices', locale)} class="hover:text-accent-primary transition-colors">
					{m.nav.history}
				</a>
				<a href={lhref('/profile', locale)} class="hover:text-accent-primary transition-colors">
					{m.nav.profile}
				</a>
			{:else}
				<a href={lhref('/login', locale)} class="hover:text-accent-primary transition-colors">
					{m.nav.login}
				</a>
				<a href={lhref('/register', locale)} class="hover:text-accent-primary transition-colors">
					{m.nav.signUp}
				</a>
			{/if}
			<button
				type="button"
				onclick={() => (feedbackOpen = true)}
				class="hover:text-accent-primary transition-colors uppercase cursor-pointer"
			>
				{m.nav.feedback}
			</button>
			<a href={lhref('/terms', locale)} class="hover:text-accent-primary transition-colors">
				{m.nav.terms}
			</a>
			<a href={lhref('/privacy', locale)} class="hover:text-accent-primary transition-colors">
				{m.nav.privacy}
			</a>
		</nav>
	</div>
</footer>

<FeedbackModal bind:open={feedbackOpen} defaultEmail={user?.email ?? ''} />
