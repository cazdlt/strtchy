<script lang="ts">
	import { PencilSimple, Trash, Clock, Play } from 'phosphor-svelte';
	import { routineCover } from '$lib/art';

	interface Routine {
		id: string;
		name: string;
		description: string | null;
		estimatedDuration?: number | null;
		movementsCount: number;
		restBetweenMovements?: number | null;
		restBetweenSets?: number | null;
		autoAdvance?: boolean | null;
		isCustom: boolean | null;
		userId?: string | null;
	}

	let {
		routine,
		showActions = false,
		onDelete
	}: {
		routine: Routine;
		showActions?: boolean;
		onDelete?: (id: string) => void;
	} = $props();

	const cover = $derived(routineCover(routine));
	const durationLabel = $derived.by(() => {
		if (!routine.estimatedDuration) return null;
		return routine.estimatedDuration >= 60
			? `~${Math.round(routine.estimatedDuration / 60)}m`
			: `~${routine.estimatedDuration}s`;
	});
</script>

<article
	class="group bg-surface border border-accent-track hover:border-accent-primary/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
	style="box-shadow: var(--shadow-elevated);"
>
	{#if cover}
		<a
			href="/routine/{routine.id}"
			class="block aspect-[16/10] bg-inset overflow-hidden border-b border-accent-track relative"
			tabindex="-1"
			aria-hidden="true"
		>
			<img
				src={cover}
				alt=""
				loading="lazy"
				class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
				style="object-position: 50% 68%;"
			/>
		</a>
	{/if}

	<div class="p-5 flex-1 flex flex-col justify-between gap-4">
		<div>
			<div class="flex items-start justify-between gap-3 mb-2">
				<h3 class="font-title text-lg leading-snug min-w-0 flex-1">
					<a
						href="/routine/{routine.id}"
						class="text-text-primary group-hover:text-accent-primary transition-colors block"
					>
						{routine.name}
					</a>
				</h3>

				<div class="flex items-center gap-1 shrink-0">
					{#if routine.isCustom}
						<span
							class="inline-flex items-center px-2 py-0.5 text-xs font-mono uppercase tracking-wider bg-surface-elevated text-text-muted border border-accent-track"
						>
							Yours
						</span>
					{/if}
					{#if showActions}
						<a
							href="/routine/{routine.id}/edit"
							class="p-1.5 text-text-muted hover:text-accent-primary hover:bg-surface-elevated transition-colors"
							title="Edit routine"
							aria-label="Edit {routine.name}"
						>
							<PencilSimple weight="duotone" size={16} />
						</a>
						{#if onDelete}
							<button
								type="button"
								class="p-1.5 text-text-muted hover:text-error hover:bg-error/10 transition-colors"
								title="Delete routine"
								aria-label="Delete {routine.name}"
								onclick={() => onDelete(routine.id)}
							>
								<Trash weight="duotone" size={16} />
							</button>
						{/if}
					{/if}
				</div>
			</div>

			{#if routine.description}
				<p class="text-text-secondary text-sm font-body line-clamp-2 leading-relaxed">
					{routine.description}
				</p>
			{/if}
		</div>

		<a
			href="/routine/{routine.id}"
			class="flex items-center justify-between pt-3 border-t border-accent-track"
		>
			<div class="flex items-center gap-3 text-xs font-mono text-text-muted uppercase tracking-wider">
				<span>{routine.movementsCount} {routine.movementsCount === 1 ? 'move' : 'moves'}</span>
				{#if durationLabel}
					<span class="inline-flex items-center gap-1">
						<Clock weight="duotone" size={12} class="text-accent-primary" />
						{durationLabel}
					</span>
				{/if}
			</div>
			<span
				class="w-8 h-8 flex items-center justify-center bg-accent-primary/10 group-hover:bg-accent-primary transition-colors shrink-0"
			>
				<Play
					weight="fill"
					size={14}
					class="text-accent-primary group-hover:text-white transition-colors"
				/>
			</span>
		</a>
	</div>
</article>
