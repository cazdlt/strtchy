<script lang="ts">
	import PageHeader from '../../../components/ui/PageHeader.svelte';
	import AppFooter from '../../../components/ui/AppFooter.svelte';
	import { X, Trash } from 'phosphor-svelte';
	import { getLocale, formatMessage } from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	interface MovementData {
		name: string;
		description?: string;
		equipment?: string[];
		type: string;
		metadata?: {
			defaultTarget?: {
				value?: number;
				unit?: string;
			};
		} | null;
		weightUnit?: string;
		timePerRep?: number;
		isBilateral?: boolean;
		switchSidesDuration?: number;
		illustrationPath?: string | null;
	}

	interface Props {
		mode: 'create' | 'edit';
		initialData?: MovementData | null;
		formError?: string | null;
		formUnauthorized?: boolean;
		formMissing?: boolean;
		formDuplicateName?: string | null;
		formInvalidType?: boolean;
		formInvalidValue?: boolean;
		formInvalidFile?: boolean;
		backUrl: string;
		backText: string;
	}

	let {
		mode,
		initialData = null,
		formError,
		formUnauthorized,
		formMissing,
		formDuplicateName,
		formInvalidType,
		formInvalidValue,
		formInvalidFile,
		backUrl,
		backText
	}: Props = $props();

	const locale = $derived(getLocale());
	const lib = $derived(getLibraryMessages(locale));

	// svelte-ignore state_referenced_locally
	let name = $state(initialData?.name ?? '');
	// svelte-ignore state_referenced_locally
	let description = $state(initialData?.description ?? '');
	// svelte-ignore state_referenced_locally
	let equipment = $state(initialData?.equipment?.join(', ') ?? '');
	// svelte-ignore state_referenced_locally
	let type = $state(initialData?.type ?? 'timed');
	// svelte-ignore state_referenced_locally
	let defaultValue = $state(String(initialData?.metadata?.defaultTarget?.value ?? ''));
	// svelte-ignore state_referenced_locally
	let defaultUnit = $state(initialData?.weightUnit ?? '');
	// svelte-ignore state_referenced_locally
	let timePerRep = $state(initialData?.timePerRep ?? 3);
	// svelte-ignore state_referenced_locally
	let isBilateral = $state(initialData?.isBilateral ?? false);
	// svelte-ignore state_referenced_locally
	let switchSidesDuration = $state(initialData?.switchSidesDuration ?? 5);
	let selectedFile = $state<File | null>(null);
	// svelte-ignore state_referenced_locally
	let filePreview = $state<string | null>(initialData?.illustrationPath ?? null);
	let removeIllustration = $state(false);

	const originalIllustration = () => initialData?.illustrationPath ?? null;

	const movementTypes = $derived([
		{ value: 'timed', label: lib.movementTypes.timed, placeholder: '30', unit: lib.movementForm.unitSeconds },
		{ value: 'reps', label: lib.movementTypes.repetitions, placeholder: '10', unit: null },
		{ value: 'weighted', label: lib.movementTypes.weighted, placeholder: '10', unit: lib.movementForm.unitReps },
		{
			value: 'resistance_band',
			label: lib.movementTypes.resistance_band,
			placeholder: '10',
			unit: lib.movementForm.unitReps
		}
	]);

	const selectedType = $derived(movementTypes.find((t) => t.value === type));

	function handleFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		const file = target.files?.[0];
		if (file) {
			selectedFile = file;
			const reader = new FileReader();
			reader.onload = (e) => {
				filePreview = e.target?.result as string;
			};
			reader.readAsDataURL(file);
			removeIllustration = false;
		}
	}

	function clearFile() {
		selectedFile = null;
		filePreview = originalIllustration();
		removeIllustration = false;
		const fileInput = document.getElementById('illustration') as HTMLInputElement;
		if (fileInput) {
			fileInput.value = '';
		}
	}

	function removeCurrentIllustration() {
		filePreview = null;
		removeIllustration = true;
		const fileInput = document.getElementById('illustration') as HTMLInputElement;
		if (fileInput) {
			fileInput.value = '';
		}
		selectedFile = null;
	}
</script>

<div class="min-h-screen bg-base flex flex-col">
	<PageHeader user={null} showNav={false} {backUrl} {backText} maxWidth="max-w-4xl" />

	<main class="flex-1 w-full max-w-3xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<!-- Title Section -->
		<section class="mb-8 pb-6 border-b-2 border-accent-track">
			<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
				{mode === 'create' ? lib.movementForm.createHeading : lib.movementForm.editHeading}
			</h1>
			<p class="mt-2 font-body text-sm sm:text-[1rem] text-text-secondary">
				{mode === 'create'
					? lib.movementForm.createSubtitle
					: lib.movementForm.editSubtitle}
			</p>
		</section>

		<!-- Form Card -->
		<div
			class="bg-surface border border-accent-track p-6 sm:p-8"
			style="box-shadow: var(--shadow-elevated);"
		>
			<form id="movement-form" method="POST" enctype="multipart/form-data" class="space-y-6">
				{#if formError}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{formError}
					</div>
				{/if}

				{#if formUnauthorized}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{mode === 'create' ? lib.movementForm.unauthorizedCreate : lib.movementForm.unauthorizedEdit}
					</div>
				{/if}

				{#if formMissing}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{lib.movementForm.missingFields}
					</div>
				{/if}

				{#if formDuplicateName}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{formatMessage(lib.movementForm.duplicateName, { name: formDuplicateName })}
					</div>
				{/if}

				{#if formInvalidType}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{lib.movementForm.invalidType}
					</div>
				{/if}

				{#if formInvalidValue}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{lib.movementForm.invalidValue}
					</div>
				{/if}

				{#if formInvalidFile}
					<div class="p-4 bg-error/10 border border-error text-error text-sm font-body">
						{lib.movementForm.invalidFile}
					</div>
				{/if}

				<!-- Name -->
				<div class="space-y-2">
					<label
						for="name"
						class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
					>
						{lib.movementForm.nameLabel} <span class="text-error">*</span>
					</label>
					<input
						id="name"
						name="name"
						type="text"
						bind:value={name}
						class="w-full px-4 py-3 bg-inset text-text-primary placeholder-text-muted border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
						placeholder={lib.movementForm.namePlaceholder}
						required
					/>
				</div>

				<!-- Description -->
				<div class="space-y-2">
					<label
						for="description"
						class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
					>
						{lib.movementForm.descriptionLabel}
					</label>
					<textarea
						id="description"
						name="description"
						bind:value={description}
						rows="3"
						class="w-full px-4 py-3 bg-inset text-text-primary placeholder-text-muted border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors resize-none font-body"
						placeholder={lib.movementForm.descriptionPlaceholder}
					></textarea>
				</div>

				<!-- Equipment -->
				<div class="space-y-2">
					<label
						for="equipment"
						class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
					>
						{lib.movementForm.equipmentLabel}
					</label>
					<input
						id="equipment"
						name="equipment"
						type="text"
						bind:value={equipment}
						class="w-full px-4 py-3 bg-inset text-text-primary placeholder-text-muted border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
						placeholder={lib.movementForm.equipmentPlaceholder}
					/>
				</div>

				<div class="grid sm:grid-cols-2 gap-5">
					<!-- Type -->
					<div class="space-y-2">
						<label
							for="type"
							class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
						>
							{lib.movementForm.typeLabel} <span class="text-error">*</span>
						</label>
						<select
							id="type"
							name="type"
							bind:value={type}
							class="w-full px-4 py-3 bg-inset text-text-primary border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
							required
						>
							{#each movementTypes as t}
								<option value={t.value}>{t.label}</option>
							{/each}
						</select>
					</div>

					<!-- Default Target Value -->
					<div class="space-y-2">
						<label
							for="default_value"
							class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
						>
							{lib.movementForm.defaultTargetLabel} {#if selectedType?.unit}
								<span class="text-text-muted">({selectedType.unit})</span>
							{/if}
							<span class="text-error">*</span>
						</label>
						<input
							id="default_value"
							name="default_value"
							type="number"
							bind:value={defaultValue}
							min="1"
							class="w-full px-4 py-3 bg-inset text-text-primary placeholder-text-muted border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
							placeholder={selectedType?.placeholder}
							required
						/>
					</div>
				</div>

				<!-- Illustration -->
				<div class="space-y-3">
					<label
						for="illustration"
						class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
					>
						{lib.movementForm.illustrationLabel}
					</label>
					<input
						id="illustration"
						name="illustration"
						type="file"
						accept="image/svg+xml,image/jpeg,image/png,image/webp"
						oninput={handleFileSelect}
						class="w-full px-4 py-3 bg-inset text-text-primary border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body text-sm file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-xs file:font-body file:font-semibold file:uppercase file:tracking-wider file:bg-accent-primary file:text-white hover:file:bg-accent-primary-light"
					/>
					{#if filePreview}
						<div class="relative inline-block">
							<img
								src={filePreview}
								alt={lib.movementForm.previewAlt}
								class="w-32 h-32 object-contain bg-inset border border-accent-track"
							/>
							<div class="absolute top-1 right-1 flex gap-1">
								{#if selectedFile}
									<button
										type="button"
										onclick={clearFile}
										class="w-6 h-6 flex items-center justify-center bg-surface-elevated hover:bg-text-muted text-text-primary transition-colors"
										aria-label={lib.movementForm.removeNewFileAria}
									>
										<X weight="bold" size={14} />
									</button>
								{/if}
								{#if mode === 'edit' && originalIllustration()}
									<button
										type="button"
										onclick={removeCurrentIllustration}
										class="w-6 h-6 flex items-center justify-center bg-error hover:bg-error/80 text-white transition-colors"
										aria-label={lib.movementForm.removeIllustrationAria}
										title={lib.movementForm.removeIllustrationAria}
									>
										<Trash weight="bold" size={14} />
									</button>
								{/if}
							</div>
						</div>
					{:else}
						<p class="text-xs text-text-muted font-body">{lib.movementForm.supportedFormats}</p>
					{/if}
					<input
						type="hidden"
						name="remove_illustration"
						value={removeIllustration ? 'true' : ''}
					/>
				</div>

				<!-- Time per Rep (non-timed only) -->
				{#if type !== 'timed'}
					<div class="space-y-2">
						<label
							for="time_per_rep"
							class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
						>
							{lib.movementForm.timePerRepLabel}
						</label>
						<input
							id="time_per_rep"
							name="time_per_rep"
							type="number"
							bind:value={timePerRep}
							min="0"
							max="60"
							class="w-full px-4 py-3 bg-inset text-text-primary placeholder-text-muted border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
						/>
						<p class="text-xs text-text-muted font-body">{lib.movementForm.timePerRepHint}</p>
					</div>
				{/if}

				<!-- Weight Unit (weighted/resistance only) -->
				{#if type === 'weighted' || type === 'resistance_band'}
					<div class="space-y-2">
						<label
							for="weight_unit"
							class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
						>
							{lib.movementForm.weightUnitLabel} <span class="text-error">*</span>
						</label>
						<select
							id="weight_unit"
							name="weight_unit"
							bind:value={defaultUnit}
							class="w-full px-4 py-3 bg-inset text-text-primary border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
							required
						>
							<option value="">{lib.movementForm.selectUnit}</option>
							<option value="lbs">lbs</option>
							<option value="kg">kg</option>
							<option value="bodyweight">{lib.movementForm.bodyweight}</option>
						</select>
					</div>
				{/if}

				<!-- Bilateral Section -->
				<div class="border-t border-accent-track pt-6 mt-6">
					<div class="space-y-1 mb-4">
						<h2 class="font-display text-2xl text-text-primary tracking-wider">
							{lib.movementForm.bilateralHeading}
						</h2>
						<p class="text-text-secondary text-sm font-body">
							{lib.movementForm.bilateralDescription}
						</p>
					</div>

					<label class="flex items-center gap-3 cursor-pointer">
						<input
							type="checkbox"
							name="is_bilateral"
							bind:checked={isBilateral}
							class="w-5 h-5 border-2 border-accent-track bg-inset text-accent-primary focus:ring-accent-primary"
						/>
						<span class="text-text-primary font-body">{lib.movementForm.bilateralCheckbox}</span>
					</label>

					{#if isBilateral}
						<div class="mt-4 space-y-2">
							<label
								for="switch_sides_duration"
								class="block font-body font-semibold text-xs uppercase tracking-wider text-text-secondary"
							>
								{lib.movementForm.switchSidesDurationLabel}
							</label>
							<input
								id="switch_sides_duration"
								name="switch_sides_duration"
								type="number"
								bind:value={switchSidesDuration}
								min="0"
								class="w-full px-4 py-3 bg-inset text-text-primary border-2 border-accent-track focus:border-accent-primary focus:outline-none transition-colors font-body"
							/>
						</div>
					{/if}
				</div>
			</form>
		</div>
	</main>

	<div class="mb-24">
		<AppFooter maxWidth="max-w-4xl" />
	</div>

	<!-- Fixed Bottom Button -->
	<div
		class="fixed bottom-0 left-0 right-0 p-4 bg-base/95 backdrop-blur-md border-t-2 border-accent-track z-30"
	>
		<div class="max-w-3xl mx-auto">
			<button
				type="submit"
				form="movement-form"
				class="w-full bg-accent-primary hover:bg-accent-primary-light text-white py-4 px-6 transition-colors font-display text-lg tracking-widest uppercase"
			>
				{mode === 'create' ? lib.movementForm.createSubmit : lib.movementForm.editSubmit}
			</button>
		</div>
	</div>
</div>

<style>
	form {
		display: contents;
	}
</style>
