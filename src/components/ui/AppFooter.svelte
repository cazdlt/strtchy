<script lang="ts">
	import FeedbackModal from './FeedbackModal.svelte';

	let {
		user = null,
		maxWidth = 'max-w-5xl'
	}: {
		user?: { id: string; email?: string | null } | null;
		maxWidth?: 'max-w-4xl' | 'max-w-5xl' | 'max-w-6xl';
	} = $props();

	let feedbackOpen = $state(false);
</script>

<footer class="border-t-2 border-accent-track bg-base mt-auto">
	<div
		class="{maxWidth} mx-auto px-6 sm:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-center justify-between gap-6"
	>
		<div class="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
			<span class="font-display text-xl tracking-wider text-text-primary">STRTCHY</span>
			<span class="text-accent-track" aria-hidden="true">|</span>
			<span class="text-text-muted text-xs font-body">Move better, every day.</span>
		</div>

		<nav
			class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-body font-semibold uppercase tracking-wider text-text-muted"
		>
			<a href="/routines" class="hover:text-accent-primary transition-colors">Routines</a>
			<a href="/movements" class="hover:text-accent-primary transition-colors">Movements</a>
			<a href="/integrations" class="hover:text-accent-primary transition-colors">Integrations</a>
			{#if user}
				<a href="/practices" class="hover:text-accent-primary transition-colors">History</a>
				<a href="/profile" class="hover:text-accent-primary transition-colors">Profile</a>
			{:else}
				<a href="/login" class="hover:text-accent-primary transition-colors">Log in</a>
				<a href="/register" class="hover:text-accent-primary transition-colors">Sign up</a>
			{/if}
			<button
				type="button"
				onclick={() => (feedbackOpen = true)}
				class="hover:text-accent-primary transition-colors uppercase cursor-pointer"
			>
				Feedback
			</button>
			<a href="/terms" class="hover:text-accent-primary transition-colors">Terms</a>
			<a href="/privacy" class="hover:text-accent-primary transition-colors">Privacy</a>
		</nav>
	</div>
</footer>

<FeedbackModal bind:open={feedbackOpen} defaultEmail={user?.email ?? ''} />
