<script lang="ts">
	import { onDestroy, setContext } from 'svelte';
	import { goto } from '$app/navigation';
	import { nanoid } from 'nanoid';
	import type { PageData } from './$types';
	import { PracticeSession } from '#lib/composables/PracticeSession.svelte.ts';
	import { formatTime } from '#lib/utils/formatting.ts';
	import { createAudioController } from '#lib/utils/audio.ts';
	import { trackEvent } from '#lib/analytics.ts';
	import { routineCover } from '#lib/art/index.ts';
	import {
		getLocale,
		lhref,
		tMovementEquipment,
		tRoutineName
	} from '#lib/i18n/index.ts';
	import { getPracticeMessages } from '#lib/i18n/messages/practice.ts';
	import { Plus } from 'phosphor-svelte';
	import type { InferSelectModel } from 'drizzle-orm';
	import type { routineMovements, movements, practiceData } from '#lib/db/schema.ts';

	// Components
	import PracticeHeader from '../../../components/practice/PracticeHeader.svelte';
	import InlineRestTimer from '../../../components/practice/InlineRestTimer.svelte';
	import MovementBlock from '../../../components/practice/MovementBlock.svelte';
	import PracticeFooter from '../../../components/practice/PracticeFooter.svelte';
	import PracticeSettingsModal from '../../../components/practice/PracticeSettings.svelte';
	import PracticePauseBanner from '../../../components/practice/PracticePauseBanner.svelte';
	import StartPracticeOverlay from '../../../components/practice/StartPracticeOverlay.svelte';
	import AddMovementModal from '../../../components/practice/AddMovementModal.svelte';
	import MovementDetailModal from '../../../components/practice/MovementDetailModal.svelte';

	let { data }: { data: PageData } = $props();

	const locale = $derived(getLocale());
	const pm = $derived(getPracticeMessages(locale));
	const localizedRoutineName = $derived(tRoutineName(data.practice.routine, locale));
	const localizedEquipment = $derived.by(() => {
		const set = new Set<string>();
		for (const rm of data.allRoutineMovements) {
			for (const item of tMovementEquipment(rm.movement, locale)) {
				set.add(item);
			}
		}
		return Array.from(set);
	});

	// Snapshot page data to avoid reactive warnings during initialization
	// svelte-ignore state_referenced_locally
	const initialData = $state.snapshot(data);

	// ── Build MovementSnapshots from server data ──
	function buildSnapshots() {
		return initialData.allRoutineMovements.map((rm: InferSelectModel<typeof routineMovements> & { movement: InferSelectModel<typeof movements> }) => ({
			id: rm.id,
			movementId: rm.movementId,
			name: rm.movement.name,
			type: rm.movement.type as 'timed' | 'reps' | 'weighted' | 'resistance_band',
			target: rm.target,
			sets: rm.sets,
			isBilateral: rm.isBilateral,
			switchSidesDuration: rm.switchSidesDuration || 5,
			weight: rm.weight,
			weightUnit: rm.weightUnit,
			timePerRep: rm.movement.timePerRep,
			notes: rm.notes,
			order: rm.order,
		}));
	}

	// ── Initialize PracticeSession ──
	const session = new PracticeSession();
	setContext('practice', session);

	const initialMovements = initialData.transientMovements?.length
		? initialData.transientMovements
		: buildSnapshots();

	// Load routine data
	session.loadFromRoutine(
		initialData.practice.id,
		initialData.practice.routineId,
		initialMovements,
		{
			restBetweenSets: initialData.practice.routine.restBetweenSets,
			restBetweenMovements: initialData.practice.routine.restBetweenMovements,
		},
		{
			autoPlay: initialData.practice.routine.autoAdvance ?? initialData.userPrefs?.autoAdvance ?? false,
			audioEnabled: initialData.practice.routine.audioEnabled ?? initialData.userPrefs?.audioEnabled ?? true,
			voiceEnabled: initialData.userPrefs?.voiceEnabled ?? true,
			keepAwake: initialData.practice.routine.keepAwake ?? initialData.userPrefs?.keepAwake ?? true,
		}
	);

	if (initialData.transientMovements?.length) {
		session.hasRoutineChanges = true;
	}

	// Audio controller
	const audio = createAudioController(session.settings.audioEnabled, session.settings.voiceEnabled, getLocale());
	session.setAudio(audio);

	$effect(() => {
		audio.setEnabled(session.settings.audioEnabled);
		audio.setVoiceEnabled(session.settings.voiceEnabled);
		audio.setLocale(locale);
	});

	// Hydrate from existing server data or localStorage
	if (initialData.existingPracticeData.length > 0) {
		session.hydrateFromServer(initialData.existingPracticeData.map((pd: InferSelectModel<typeof practiceData>) => ({
			movementId: pd.movementId,
			setNumber: pd.setNumber,
			side: pd.side as 'left' | 'right' | null,
			value: pd.value,
			weight: pd.weight,
			weightUnit: pd.weightUnit,
			rating: pd.rating,
			status: pd.status,
			completedAt: pd.completedAt,
		})));
	} else {
		// Try restore from localStorage
		const saved = PracticeSession.tryRestoreFromStorage(initialData.practice.id);
		if (saved) {
			session.fromJSON(saved);
		}
	}

	// ── Local UI state ──
	let showSettings = $state(false);
	let showAddMovementModal = $state(false);
	let isCompleting = $state(false);
	let isSavingSettings = $state(false);
	let settingsError = $state<string | null>(null);
	let isAddingMovement = $state(false);
	let isRemovingMovement = $state(false);
	let isReordering = $state(false);
	let isAdjustingSets = $state(false);
	let showSaveChangesModal = $state(false);
	let showGuestCompleteModal = $state(false);
	let isSavingRoutineChanges = $state(false);

	// Movement detail modal state
	let selectedMovementId = $state<string | null>(null);
	const movementDetailsMap = $derived.by(() => {
		const map = new Map<string, any>();
		for (const group of Object.values(data.groupedMovements || {}) as Array<any[]>) {
			for (const m of group) {
				map.set(m.id, m);
			}
		}
		for (const rm of initialData.allRoutineMovements as any[]) {
			map.set(rm.movementId, rm.movement);
		}
		return map;
	});
	const selectedMovement = $derived(
		selectedMovementId ? movementDetailsMap.get(selectedMovementId) ?? null : null
	);

	function showMovementDetail(movementId: string) {
		selectedMovementId = movementId;
	}
	function closeMovementDetail() {
		selectedMovementId = null;
	}

	// ── Auto-save to localStorage ──
	let saveTimeout: ReturnType<typeof setTimeout> | null = null;
	$effect(() => {
		// React to any state change
		const _deps = {
			completed: session.completedSets.size,
			skipped: session.skippedSets.size,
			hasStarted: session.hasStarted,
			timer: session.timer.durationSeconds,
			movements: session.movements.length,
		};
		if (saveTimeout) clearTimeout(saveTimeout);
		saveTimeout = setTimeout(() => {
			session.saveToStorage();
		}, 3000);
	});

	// ── Start practice ──
	function handleStartPractice() {
		audio.ensureAudioContext();
		if (!session.hasStarted) {
			if (data.isGuest && data.existingPracticeData.length === 0) {
				trackEvent('guest_practice_start', {
					routineId: data.practice.routineId,
				});
			}
			session.start();
		}
	}

	// Auto-start if already has data
	$effect(() => {
		if (data.existingPracticeData.length > 0 && !session.hasStarted) {
			handleStartPractice();
		}
	});

	// ── Wake Lock ──
	$effect(() => {
		if (session.settings.keepAwake && session.hasStarted && !session.isCompleted) {
			session.requestWakeLock();
		} else {
			session.releaseWakeLock();
		}
	});

	// ── Scroll on rest start ──
	let prevRestInfo = $state<typeof session.timer.restInfo>(null);
	$effect(() => {
		const restInfo = session.timer.restInfo;
		if (restInfo && !prevRestInfo) {
			requestAnimationFrame(() => {
				document.getElementById('active-rest-timer')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
		}
		prevRestInfo = restInfo;
	});

	// ── Scroll on active set start ──
	let prevActiveSetInfo = $state<typeof session.timer.activeSetInfo>(null);
	$effect(() => {
		const activeSetInfo = session.timer.activeSetInfo;
		if (activeSetInfo && !prevActiveSetInfo) {
			const next = session.findNextIncompleteSet();
			if (next) {
				const id = `set-${next.movementId}-${next.setNumber}-${next.side || 'none'}`;
				requestAnimationFrame(() => {
					document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
				});
			}
		}
		prevActiveSetInfo = activeSetInfo;
	});

	// ── Complete workout ──
	async function doCompleteWorkout() {
		isCompleting = true;
		const serverData = session.completeWorkout();

		const formData = new FormData();
		formData.append('duration', String(serverData.duration));
		formData.append('practiceData', JSON.stringify(serverData.practiceData));

		const response = await fetch('?/completePractice', {
			method: 'POST',
			body: formData,
		});

		if (response.ok) {
			trackEvent('practice_completed', {
				routineId: data.practice.routineId,
				durationSec: serverData.duration,
				isGuest: data.isGuest,
			});
			session.clearStorage();
			goto(lhref(`/practice/${data.practice.id}/summary`, locale));
		} else {
			isCompleting = false;
			alert(pm.player.completeError);
		}
	}

	async function handleCompleteWorkout() {
		if (session.hasRoutineChanges && !data.isGuest) {
			showSaveChangesModal = true;
			return;
		}
		if (data.isGuest) {
			showGuestCompleteModal = true;
			return;
		}
		if (!confirm(pm.player.completeConfirm)) return;
		await doCompleteWorkout();
	}

	async function handleSaveAndFinish() {
		isSavingRoutineChanges = true;
		try {
			const formData = new FormData();
			formData.append('movements', JSON.stringify(session.movements));

			const response = await fetch('?/saveRoutineChanges', {
				method: 'POST',
				body: formData,
			});

			if (!response.ok) {
				alert(pm.player.saveChangesError);
				isSavingRoutineChanges = false;
				return;
			}
		} catch {
			alert(pm.player.saveChangesError);
			isSavingRoutineChanges = false;
			return;
		}
		showSaveChangesModal = false;
		await doCompleteWorkout();
	}

	async function handleFinishWithoutSaving() {
		showSaveChangesModal = false;
		await doCompleteWorkout();
	}

	// ── Settings ──
	async function saveSettings(newSettings: { autoPlay: boolean; audioEnabled: boolean; voiceEnabled: boolean; keepAwake: boolean }) {
		isSavingSettings = true;
		settingsError = null;

		const formData = new FormData();
		formData.append('autoPlay', String(newSettings.autoPlay));
		formData.append('audioEnabled', String(newSettings.audioEnabled));
		formData.append('voiceEnabled', String(newSettings.voiceEnabled));
		formData.append('keepAwake', String(newSettings.keepAwake));
		formData.append('practiceId', data.practice.id);

		try {
			const response = await fetch('?/updatePracticeSettings', {
				method: 'POST',
				body: formData,
			});
			if (response.ok) {
				session.settings = newSettings;
				showSettings = false;
			} else {
				settingsError = pm.player.saveSettingsError;
			}
		} catch {
			settingsError = pm.player.saveSettingsError;
		} finally {
			isSavingSettings = false;
		}
	}

	// ── Structural changes with server sync ──
	function handleAddMovement(movementId: string) {
		isAddingMovement = true;

		// Find movement from grouped movements
		let movement: typeof data.groupedMovements[keyof typeof data.groupedMovements][number] | undefined = undefined;
		for (const group of Object.values(data.groupedMovements) as Array<typeof data.groupedMovements[keyof typeof data.groupedMovements]>) {
			movement = group.find((m: typeof group[number]) => m.id === movementId);
			if (movement) break;
		}

		if (!movement) {
			alert(pm.player.movementNotFound);
			isAddingMovement = false;
			return;
		}

		const targetTypeMap = {
			timed: 'time' as const,
			reps: 'reps' as const,
			weighted: 'reps' as const,
			resistance_band: 'reps' as const,
		};

		const defaultTarget = movement.metadata?.defaultTarget;

		session.addMovement({
			id: nanoid(),
			movementId: movement.id,
			name: movement.name,
			type: movement.type as 'timed' | 'reps' | 'weighted' | 'resistance_band',
			target: {
				type: targetTypeMap[movement.type as keyof typeof targetTypeMap],
				value: defaultTarget?.value || 30,
				unit: defaultTarget?.unit,
			},
			sets: 1,
			isBilateral: movement.isBilateral ?? false,
			switchSidesDuration: movement.switchSidesDuration ?? 5,
			weight: null,
			weightUnit: movement.weightUnit || null,
			timePerRep: movement.timePerRep,
			notes: null,
			order: session.movements.length,
		});

		isAddingMovement = false;
	}

	function handleRemoveMovement(routineMovementId: string) {
		if (!confirm(pm.player.removeMovementConfirm)) return;
		isRemovingMovement = true;

		// Stop any running timer and pause before structural change
		if (session.hasStarted && !session.timer.isPaused) {
			session.timer.stopAll();
			session.timer.pause();
		}

		// Update local state only (server sync deferred until finish)
		session.removeMovement(routineMovementId);
		isRemovingMovement = false;
	}

	function handleReorderMovement(routineMovementId: string, direction: 'up' | 'down') {
		isReordering = true;

		// Stop any running timer and pause before structural change
		if (session.hasStarted && !session.timer.isPaused) {
			session.timer.stopAll();
			session.timer.pause();
		}

		// Update local state only (server sync deferred until finish)
		session.reorderMovement(routineMovementId, direction);
		isReordering = false;
	}

	function handleAdjustSets(routineMovementId: string, direction: 'up' | 'down') {
		isAdjustingSets = true;
		// Update local state only (server sync deferred until finish)
		session.adjustSets(routineMovementId, direction === 'up' ? 1 : -1);
		isAdjustingSets = false;
	}

	function handleUpdateNotes(routineMovementId: string, notes: string) {
		// Update local state only (server sync deferred until finish)
		session.updateNotes(routineMovementId, notes);
	}

	// ── Cleanup ──
	onDestroy(() => {
		session.destroy();
		if (saveTimeout) clearTimeout(saveTimeout);
	});

	// ── Derived for UI ──
	let totalSets = $derived(session.totalSets);
	let completedSetsCount = $derived(session.completedCount);
	let progress = $derived(session.progress);
	let currentMovementIndex = $derived(session.currentMovementIndex);
	let isPaused = $derived(session.timer.isPaused);
	let isReadOnly = $derived(data.isReadOnly);

	// Check if first movement has any completed sets (for initial rest display)
	let firstMovementCompleted = $derived(
		session.movements.length > 0
			? session.isSetCompleted(session.movements[0].id, 1, session.movements[0].isBilateral ? 'left' : null)
			: false
	);
</script>

<svelte:head>
	<title>{pm.player.pageTitle}</title>
</svelte:head>

<div class="min-h-screen bg-base text-text-primary">
	{#if !session.hasStarted && !isReadOnly}
		<StartPracticeOverlay
			routineName={localizedRoutineName}
			totalSets={totalSets}
			settings={session.settings}
			equipment={localizedEquipment}
			routineCoverUrl={routineCover(data.practice.routine)}
			onStart={handleStartPractice}
		/>
	{/if}

	<PracticeHeader
		routineName={localizedRoutineName}
		totalSets={totalSets}
		completedSets={completedSetsCount}
		duration={session.timer.durationSeconds}
		currentMovementIndex={currentMovementIndex}
		totalMovements={session.movements.length}
		isPreview={false}
		onExit={() => {
			if (confirm(pm.player.exitConfirm)) {
				session.destroy();
				goto(lhref(isReadOnly ? `/routine/${data.practice.routineId}` : '/', locale));
			}
		}}
		onSettings={() => (showSettings = true)}
	/>

	<PracticePauseBanner
		show={isPaused}
		onResume={() => session.togglePause()}
	/>

	<main class="pt-4 pb-40 sm:pb-32 px-4 max-w-4xl mx-auto">
		{#if session.hasStarted && session.settings.autoPlay}
			{@const restInfo = session.timer.restInfo}
			{@const isRestActive = session.timer.state === 'rest' && restInfo?.type === 'get-ready'}
			{@const currentDuration = restInfo?.type === 'get-ready' ? restInfo.duration : 15}
			<InlineRestTimer
				remainingTime={isRestActive ? (restInfo?.remaining ?? currentDuration) : currentDuration}
				totalDuration={currentDuration}
				type="get-ready"
				nextExerciseName={restInfo?.nextMovementName || session.movements[0]?.name || ''}
				nextMovement={session.movements[0] ?? null}
				onSkip={isRestActive ? () => session.skipRest() : undefined}
				onAdjustTime={isRestActive ? (d) => session.adjustRestDuration(d) : undefined}
				isActive={isRestActive}
				isCompleted={firstMovementCompleted}
				isPaused={isPaused}
			/>
		{/if}

		{#if session.movements.length === 0}
			<div class="text-center py-12">
				<p class="text-text-secondary font-body">{pm.player.noMovements}</p>
			</div>
		{:else if isReadOnly}
			<div class="mb-6 p-4 bg-warning/10 border border-warning">
				<p class="text-warning font-body">
					<strong class="font-title font-bold">{pm.player.readOnlyLabel}</strong> {pm.player.readOnlyBody}
				</p>
			</div>
		{/if}

		{#each session.movements as rm, index (rm.id)}
			{@const isActive = index === currentMovementIndex && !isReadOnly && session.hasStarted}

			<div id="movement-{rm.id}">
				<MovementBlock
					movement={{
						id: rm.id,
						movementId: rm.movementId,
						name: rm.name,
						type: rm.type,
						target: rm.target,
						sets: rm.sets,
						isBilateral: rm.isBilateral,
						switchSidesDuration: rm.switchSidesDuration || 5,
						weight: rm.weight,
						weightUnit: rm.weightUnit,
						timePerRep: rm.timePerRep,
						notes: rm.notes,
						order: rm.order,
					}}
					{isActive}
					onMoveUp={() => handleReorderMovement(rm.id, 'up')}
					onMoveDown={() => handleReorderMovement(rm.id, 'down')}
					onRemove={() => handleRemoveMovement(rm.id)}
					onAdjustSets={(delta) => handleAdjustSets(rm.id, delta === 1 ? 'up' : 'down')}
					onNotesChange={(notes) => handleUpdateNotes(rm.id, notes)}
					onRepIncrement={() => audio.play('rep')}
					onShowDetails={() => showMovementDetail(rm.movementId)}
					isFirst={index === 0}
					isLast={index === session.movements.length - 1}
				/>
			</div>

			{#if index < session.movements.length - 1}
				{@const isRestActive = session.timer.state === 'rest' && session.timer.restInfo?.type === 'between-movements' && session.currentMovementIndex === index}
				{@const nextMovement = session.movements[index + 1]}
				{@const isNextMovementStarted = session.isSetCompleted(nextMovement.id, 1, nextMovement.isBilateral ? 'left' : null)}
				{@const restTotalDuration = isRestActive && session.timer.restInfo ? session.timer.restInfo.duration : data.practice.routine.restBetweenMovements}

				<InlineRestTimer
					remainingTime={isRestActive ? (session.timer.restInfo?.remaining ?? data.practice.routine.restBetweenMovements) : data.practice.routine.restBetweenMovements}
					totalDuration={restTotalDuration}
					type="between-movements"
					nextExerciseName={nextMovement.name}
					{nextMovement}
					onSkip={isRestActive ? () => session.skipRest() : undefined}
					onAdjustTime={isRestActive ? (d) => session.adjustRestDuration(d) : undefined}
					isActive={isRestActive}
					isCompleted={isNextMovementStarted}
					isPaused={isPaused}
				/>
			{/if}
		{/each}

		{#if !isReadOnly}
			<button
				onclick={() => {
					if (session.hasStarted && !isPaused) session.togglePause();
					showAddMovementModal = true;
				}}
				class="w-full p-4 bg-surface-elevated border-2 border-dashed border-accent-track text-text-secondary hover:text-text-primary hover:border-accent-primary hover:bg-surface transition-colors flex items-center justify-center gap-2 font-body"
			>
				<Plus weight="bold" size={18} />
				{pm.player.addMovement}
			</button>
		{/if}
	</main>

	{#if !isReadOnly && session.hasStarted}
		<PracticeFooter
			completedSets={completedSetsCount}
			totalSets={totalSets}
			onCompleteWorkout={handleCompleteWorkout}
			isCompletingWorkout={isCompleting}
			onTogglePause={() => session.togglePause()}
			isPaused={isPaused}
		/>
	{/if}

	<PracticeSettingsModal
		show={showSettings}
		settings={session.settings}
		onSave={saveSettings}
		onCancel={() => (showSettings = false)}
		isSaving={isSavingSettings}
		error={settingsError}
	/>

	<AddMovementModal
		isOpen={showAddMovementModal}
		isLoading={isAddingMovement}
		isPaused={isPaused}
		groupedMovements={data.groupedMovements}
		onAdd={(movementId) => {
			handleAddMovement(movementId);
			showAddMovementModal = false;
		}}
		onClose={() => (showAddMovementModal = false)}
	/>

	<MovementDetailModal
		movement={selectedMovement}
		isOpen={selectedMovement !== null}
		onClose={closeMovementDetail}
	/>

	{#if showSaveChangesModal}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
			<div class="bg-surface p-6 max-w-md w-full shadow-2xl border border-accent-track" style="box-shadow: var(--shadow-elevated);">
				<h3 class="font-display text-2xl text-text-primary tracking-wider mb-3">{pm.player.routineModifiedTitle}</h3>
				<p class="text-text-secondary font-body mb-6">
					{pm.player.routineModifiedBody}
				</p>
				<div class="flex flex-col gap-3">
					<button
						onclick={handleSaveAndFinish}
						disabled={isSavingRoutineChanges}
						class="w-full py-3 px-4 bg-accent-primary text-white font-title uppercase tracking-wider text-sm hover:bg-accent-primary-light transition-colors disabled:opacity-50"
					>
						{isSavingRoutineChanges ? pm.player.saving : pm.player.saveAndFinish}
					</button>
					<button
						onclick={handleFinishWithoutSaving}
						disabled={isSavingRoutineChanges}
						class="w-full py-3 px-4 bg-surface-elevated text-text-secondary font-title uppercase tracking-wider text-sm hover:text-text-primary transition-colors disabled:opacity-50"
					>
						{pm.player.finishWithoutSaving}
					</button>
					<button
						onclick={() => (showSaveChangesModal = false)}
						disabled={isSavingRoutineChanges}
						class="w-full py-3 px-4 border border-accent-track text-text-muted font-title uppercase tracking-wider text-sm hover:text-text-primary transition-colors disabled:opacity-50"
					>
						{pm.player.cancel}
					</button>
				</div>
			</div>
		</div>
	{/if}

	{#if showGuestCompleteModal}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
			<div class="bg-surface p-6 max-w-md w-full border border-accent-track" style="box-shadow: var(--shadow-elevated);">
				<span class="font-mono text-xs uppercase tracking-widest text-accent-warm block mb-1">{pm.player.guestPracticeLabel}</span>
				<h3 class="font-display text-3xl text-text-primary tracking-wider mb-3">{pm.player.guestFinishTitle}</h3>
				<p class="text-text-secondary font-body text-sm mb-6 leading-relaxed">
					{pm.player.guestFinishBody}
				</p>
				<div class="flex flex-col gap-3">
					<a
						href={lhref('/register', locale)}
						class="w-full py-3 px-4 bg-accent-primary hover:bg-accent-primary-light text-white font-display text-lg uppercase tracking-widest text-center transition-colors"
					>
						{pm.player.createFreeAccount}
					</a>
					<button
						onclick={() => {
							showGuestCompleteModal = false;
							doCompleteWorkout();
						}}
						disabled={isCompleting}
						class="w-full py-3 px-4 bg-surface-elevated hover:bg-accent-track text-text-primary font-title uppercase tracking-wider text-sm transition-colors disabled:opacity-50"
					>
						{isCompleting ? pm.player.finishing : pm.player.finishAndViewSummary}
					</button>
					<button
						onclick={() => (showGuestCompleteModal = false)}
						disabled={isCompleting}
						class="w-full py-3 px-4 border border-accent-track text-text-muted font-title uppercase tracking-wider text-sm hover:text-text-primary transition-colors disabled:opacity-50"
					>
						{pm.player.keepPracticing}
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	:global(body) {
		background: var(--color-base);
	}
</style>
