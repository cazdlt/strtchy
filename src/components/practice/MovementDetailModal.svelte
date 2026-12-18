<script lang="ts">
	import {
		ArrowsLeftRight,
		Barbell,
		PersonSimple,
		Stack,
		Timer,
		X
	} from 'phosphor-svelte';
	import MovementArt from '../ui/MovementArt.svelte';
	import { movementArt } from '#lib/art/index.ts';
	import {
		getLocale,
		tMovementDescription,
		tMovementEquipment,
		tMovementName
	} from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';

	interface Movement {
		id: string;
		name: string;
		description: string | null;
		type: string;
		isBilateral: boolean | null;
		isCustom: boolean | null;
		illustrationPath: string | null;
		equipment: string[] | null;
		metadata: {
			defaultTarget?: {
				value: number;
				unit?: string;
			} | null;
		} | null;
		weightUnit: string | null;
		timePerRep: number | null;
		switchSidesDuration: number | null;
	}

	let {
		movement,
		isOpen,
		onClose
	}: {
		movement: Movement | null;
		isOpen: boolean;
		onClose: () => void;
	} = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));

	const displayName = $derived(movement ? tMovementName(movement, locale) : '');
	const displayDescription = $derived(movement ? tMovementDescription(movement, locale) : null);
	const displayEquipment = $derived(movement ? tMovementEquipment(movement, locale) : []);

	function formatUnit(unit?: string | null) {
		if (!unit) return '';
		if (unit === 'seconds') return pm.summary.secondsUnit;
		if (unit === 'reps') return pm.summary.repsUnit;
		return unit;
	}

	function formatTarget(m: Movement) {
		if (!m.metadata?.defaultTarget) return null;
		const { value, unit } = m.metadata.defaultTarget;
		return `${value} ${formatUnit(unit)}`;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (isOpen && e.key === 'Escape') onClose();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen && movement}
	<div
		class="fixed inset-0 bg-base/90 backdrop-blur-sm z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
	>
		<div
			class="bg-surface border border-accent-track max-w-2xl w-full my-4 sm:my-0 flex flex-col"
			style="box-shadow: var(--shadow-floating);"
			role="dialog"
			aria-modal="true"
			aria-labelledby="movement-detail-title"
		>
			<!-- Header -->
			<div class="flex items-center justify-between px-6 py-4 border-b border-accent-track">
				<h2
					id="movement-detail-title"
					class="font-display text-3xl text-text-primary tracking-wide leading-none"
				>
					{displayName.toUpperCase()}
				</h2>
				<button
					type="button"
					onclick={onClose}
					class="p-2 hover:bg-surface-elevated text-text-secondary hover:text-text-primary transition-colors shrink-0"
					aria-label={pm.detailModal.close}
				>
					<X weight="bold" size={18} />
				</button>
			</div>

			<!-- Content -->
			<div class="p-6 space-y-6 overflow-y-auto">
				<!-- Animated 3D preview (built-in movements) -->
				{#if movementArt(movement)}
					<div class="bg-base border border-accent-track">
						<MovementArt {movement} animated class="w-full max-h-72 aspect-square mx-auto" />
					</div>
				{:else if movement.illustrationPath}
					<div class="bg-inset border border-accent-track p-6 flex items-center justify-center">
						{#if movement.illustrationPath.startsWith('<svg')}
							<div class="w-32 h-32 text-text-muted">
								{@html movement.illustrationPath}
							</div>
						{:else}
							<img
								src={movement.illustrationPath}
								alt={displayName}
								class="w-32 h-32 object-contain"
							/>
						{/if}
					</div>
				{/if}

				<!-- Description -->
				{#if displayDescription}
					<section class="bg-inset p-4 border border-accent-track">
						<h3 class="font-mono text-xs text-text-muted tracking-widest mb-2 uppercase">
							{pm.detailModal.formAndCues}
						</h3>
						<p class="font-body text-text-secondary leading-relaxed text-sm">
							{displayDescription}
						</p>
					</section>
				{/if}

				<!-- Details Grid -->
				<section class="border-t border-accent-track pt-4">
					<h3 class="font-mono text-xs text-text-muted tracking-widest mb-3 uppercase">
						{pm.detailModal.details}
					</h3>
					<div class="divide-y divide-accent-track">
						<div class="flex items-center justify-between py-2.5">
							<span class="font-body text-text-muted uppercase tracking-wider text-xs">{pm.detailModal.type}</span>
							<span class="inline-flex items-center gap-1.5 px-2 py-0.5 bg-inset text-text-secondary text-xs font-mono uppercase tracking-wider border border-accent-track">
								{#if movement.type === 'timed'}
									<Timer weight="duotone" size={12} class="text-accent-primary" />
								{:else if movement.type === 'reps'}
									<Stack weight="duotone" size={12} class="text-accent-primary" />
								{:else if movement.type === 'weighted'}
									<Barbell weight="duotone" size={12} class="text-accent-primary" />
								{:else}
									<PersonSimple weight="duotone" size={12} class="text-accent-primary" />
								{/if}
								{pm.movementTypes[movement.type as keyof typeof pm.movementTypes] ?? movement.type}
							</span>
						</div>

						{#if formatTarget(movement)}
							<div class="flex items-center justify-between py-2.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs">
									{pm.detailModal.defaultTarget}
								</span>
								<div class="flex items-baseline gap-1">
									<span class="font-display text-xl text-accent-primary">
										{movement.metadata?.defaultTarget?.value}
									</span>
									<span class="font-mono text-xs text-text-secondary">
										{formatUnit(movement.metadata?.defaultTarget?.unit)}
									</span>
								</div>
							</div>
						{/if}

						{#if movement.isBilateral}
							<div class="flex items-center justify-between py-2.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs">
									{pm.detailModal.switchSides}
								</span>
								<div class="flex items-baseline gap-1">
									<span class="font-display text-xl text-accent-warm">
										{movement.switchSidesDuration ?? 5}
									</span>
									<span class="font-mono text-xs text-text-secondary">s</span>
								</div>
							</div>
						{/if}

						{#if movement.type === 'weighted' && movement.weightUnit}
							<div class="flex items-center justify-between py-2.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs">
									{pm.detailModal.weightUnit}
								</span>
								<span class="font-mono text-xs text-accent-primary uppercase">
									{movement.weightUnit}
								</span>
							</div>
						{/if}

						{#if movement.timePerRep && movement.type !== 'timed'}
							<div class="flex items-center justify-between py-2.5">
								<span class="font-body text-text-muted uppercase tracking-wider text-xs">
									{pm.detailModal.timePerRep}
								</span>
								<div class="flex items-baseline gap-1">
									<span class="font-display text-xl text-accent-secondary">
										{movement.timePerRep}
									</span>
									<span class="font-mono text-xs text-text-secondary">s</span>
								</div>
							</div>
						{/if}
					</div>
				</section>

				<!-- Equipment -->
				{#if displayEquipment.length > 0}
					<section class="border-t border-accent-track pt-4">
						<h3 class="font-mono text-xs text-text-muted tracking-widest mb-3 uppercase">
							{pm.detailModal.equipment}
						</h3>
						<div class="flex flex-wrap gap-2">
							{#each displayEquipment as item}
								<span class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-inset border border-accent-track text-text-secondary text-sm font-body">
									<Barbell weight="duotone" size={12} class="text-accent-primary" />
									{item}
								</span>
							{/each}
						</div>
					</section>
				{/if}

				<!-- Tags -->
				{#if movement.isBilateral || movement.isCustom}
					<div class="flex flex-wrap gap-2 pt-2">
						{#if movement.isBilateral}
							<span class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-inset border border-accent-track text-text-secondary text-xs font-mono uppercase tracking-wider">
								<ArrowsLeftRight weight="duotone" size={12} class="text-accent-secondary" />
								{pm.detailModal.bilateral}
							</span>
						{/if}
						{#if movement.isCustom}
							<span class="inline-flex items-center px-3 py-1.5 bg-surface-elevated border border-accent-primary/30 text-accent-primary text-xs font-mono uppercase tracking-wider">
								{pm.detailModal.custom}
							</span>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}
