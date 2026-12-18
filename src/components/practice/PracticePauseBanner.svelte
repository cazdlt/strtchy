<script lang="ts">
	import { Pause, Play } from 'phosphor-svelte';
	import { getLocale } from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';

	interface Props {
		show: boolean;
		onResume: () => void;
	}

	let { show, onResume }: Props = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
</script>

{#if show}
	<div
		class="bg-warning border-b border-accent-track text-[#151515]"
		style="box-shadow: var(--shadow-elevated);"
	>
		<div class="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
			<div class="flex items-center gap-3">
				<Pause weight="fill" size={18} />
				<span class="font-title font-bold text-[1rem]">{pm.pauseBanner.paused}</span>
			</div>
			<button
				type="button"
				onclick={onResume}
				class="px-4 py-1.5 bg-[#151515] hover:bg-[#2a2a2a] text-white text-xs font-body font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
			>
				<Play weight="fill" size={13} />
				<span>{pm.pauseBanner.resume}</span>
			</button>
		</div>
	</div>
{/if}
