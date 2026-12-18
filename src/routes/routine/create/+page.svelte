<script lang="ts">
	import RoutineForm from '#lib/components/forms/RoutineForm.svelte';
	import type { PageData, ActionData } from './$types';
	import { getLocale } from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const locale = $derived(getLocale());
	const lib = $derived(getLibraryMessages(locale));
</script>

<svelte:head>
	<title>{lib.routineForm.createPageTitle}</title>
</svelte:head>

<RoutineForm
	mode="create"
	availableMovements={data.movements}
	backUrl="/routines"
	backText={lib.routineForm.backToRoutines}
	formError={form?.error}
	formMissingFields={form?.missingFields}
	formInvalidValues={form?.invalid_values}
	formDuplicateName={form?.existing_name}
	formNoMovements={form?.no_movements}
/>
