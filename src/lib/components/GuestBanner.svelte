<script lang="ts">
	import { getLocale, lhref } from '#lib/i18n/index.ts';
	import { getHomeMessages } from '#lib/i18n/messages/home.ts';

	const locale = $derived(getLocale());
	const t = $derived(getHomeMessages(locale).guestBanner);
</script>

<div class="bg-surface border-b border-accent-track">
	<div
		class="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
	>
		<div class="flex items-baseline gap-3 min-w-0">
			<span class="font-mono text-xs uppercase tracking-widest text-accent-warm shrink-0">
				{t.badge}
			</span>
			<p class="font-body text-sm text-text-secondary">
				{t.body}
			</p>
		</div>
		<div class="flex items-center gap-2 shrink-0">
			<a
				href={lhref('/register', locale)}
				class="px-4 py-1.5 bg-accent-primary hover:bg-accent-primary-light text-white font-display text-sm tracking-widest uppercase transition-colors whitespace-nowrap"
			>
				{t.signUp}
			</a>
			<a
				href={lhref('/login', locale)}
				class="px-4 py-1.5 border border-accent-track hover:border-accent-primary text-text-secondary hover:text-text-primary font-display text-sm tracking-widest uppercase transition-colors whitespace-nowrap"
			>
				{t.logIn}
			</a>
		</div>
	</div>
</div>
