<script lang="ts">
	import MovementForm from '#lib/components/forms/MovementForm.svelte';
	import type { PageData, ActionData } from './$types';
	import { getLocale } from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const locale = $derived(getLocale());
	const lib = $derived(getLibraryMessages(locale));

	// svelte-ignore state_referenced_locally
	const initialData = {
		name: data.movement.name,
		description: data.movement.description || '',
		equipment: data.movement.equipment || [],
		type: data.movement.type,
		metadata: data.movement.metadata,
		weightUnit: data.movement.weightUnit || '',
		timePerRep: data.movement.timePerRep ?? 3,
		isBilateral: data.movement.isBilateral ?? false,
		switchSidesDuration: data.movement.switchSidesDuration ?? 5,
		illustrationPath: data.movement.illustrationPath
	};
</script>

<svelte:head>
	<title>{lib.movementForm.editPageTitle}</title>
</svelte:head>

<MovementForm
	mode="edit"
	{initialData}
	backUrl="/movements"
	backText={lib.movementForm.backToMovements}
	formError={form?.error}
	formUnauthorized={form?.unauthorized}
	formMissing={form?.missing}
	formDuplicateName={form?.existing_name}
	formInvalidType={form?.invalid_type}
	formInvalidValue={form?.invalid_value}
	formInvalidFile={form?.invalid_file}
/>
