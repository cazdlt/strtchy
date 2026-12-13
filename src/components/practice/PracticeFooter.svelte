<script lang="ts">
	import { Play, Pause, CircleNotch } from 'phosphor-svelte';

	let {
		completedSets,
		totalSets,
		onCompleteWorkout,
		isCompletingWorkout = false,
		onTogglePause = () => {},
		isPaused = false
	} = $props<{
		completedSets: number;
		totalSets: number;
		onCompleteWorkout?: () => void;
		isCompletingWorkout?: boolean;
		onTogglePause?: () => void;
		isPaused?: boolean;
	}>();

	const progress = $derived(totalSets > 0 ? (completedSets / totalSets) * 100 : 0);
</script>

<div class="fixed bottom-0 left-0 right-0 bg-surface/95 border-t border-accent-track backdrop-blur-md z-50">
	<div class="max-w-4xl mx-auto p-3 sm:p-4">
		<div class="flex items-center justify-between mb-2.5 text-xs font-mono uppercase tracking-wider">
			<span class="text-text-secondary">
				{completedSets} / {totalSets} sets · {Math.round(progress)}%
			</span>
		</div>

		<div class="h-1 bg-accent-track mb-3.5 overflow-hidden">
			<div
				class="h-full bg-accent-primary transition-all duration-300"
				style="width: {progress}%"
			></div>
		</div>

		<div class="flex gap-3">
			<!-- Pause/Resume Button -->
			<button
				type="button"
				onclick={onTogglePause}
				class="flex-shrink-0 w-14 h-14 flex items-center justify-center transition-colors {isPaused
					? 'bg-success hover:bg-success-light text-[#151515]'
					: 'bg-surface-elevated hover:bg-accent-track text-text-secondary border border-accent-track'}"
				aria-label={isPaused ? 'Resume workout' : 'Pause workout'}
			>
				{#if isPaused}
					<Play weight="fill" size={22} />
				{:else}
					<Pause weight="fill" size={22} />
				{/if}
			</button>

			<button
				type="button"
				onclick={onCompleteWorkout}
				disabled={isCompletingWorkout}
				class="flex-1 bg-accent-primary hover:bg-accent-primary-light text-white h-14 px-6 font-display text-lg tracking-widest uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
			>
				{#if isCompletingWorkout}
					<CircleNotch weight="bold" size={18} class="animate-spin" />
				{/if}
				<span>{isCompletingWorkout ? 'Completing...' : 'Finish'}</span>
			</button>
		</div>
	</div>
</div>
