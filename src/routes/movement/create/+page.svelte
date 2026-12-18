<script lang="ts">
	import MovementForm from '#lib/components/forms/MovementForm.svelte';
	import type { ActionData } from './$types';
	import { getLocale } from '#lib/i18n/index.ts';
	import { getLibraryMessages } from '#lib/i18n/messages/library.ts';

	let { form }: { form: ActionData } = $props();

	const locale = $derived(getLocale());
	const lib = $derived(getLibraryMessages(locale));
</script>

<svelte:head>
	<title>{lib.movementForm.createPageTitle}</title>
</svelte:head>

<MovementForm
	mode="create"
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
