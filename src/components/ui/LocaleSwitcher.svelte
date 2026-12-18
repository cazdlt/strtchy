<script lang="ts">
	import { getLocale, getMessages, switchLocale, type Locale } from '#lib/i18n/index.ts';

	let {
		compact = false
	}: {
		compact?: boolean;
	} = $props();

	const locale = $derived(getLocale());
	const m = $derived(getMessages(locale));

	function handleSwitch(target: Locale) {
		if (target === locale) return;
		void switchLocale(target);
	}
</script>

<div
	class="inline-flex items-center border border-accent-track bg-surface font-mono text-xs uppercase tracking-wider shrink-0"
	role="group"
	aria-label={m.common.switchLanguage}
>
	<button
		type="button"
		onclick={() => handleSwitch('en')}
		aria-pressed={locale === 'en'}
		class="{compact
			? 'px-1.5 py-1'
			: 'px-2 py-1.5'} transition-colors duration-150 cursor-pointer {locale === 'en'
			? 'bg-accent-primary text-white font-semibold'
			: 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'}"
	>
		EN
	</button>
	<span class="w-px h-3.5 bg-accent-track" aria-hidden="true"></span>
	<button
		type="button"
		onclick={() => handleSwitch('es')}
		aria-pressed={locale === 'es'}
		class="{compact
			? 'px-1.5 py-1'
			: 'px-2 py-1.5'} transition-colors duration-150 cursor-pointer {locale === 'es'
			? 'bg-accent-primary text-white font-semibold'
			: 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'}"
	>
		ES
	</button>
</div>
