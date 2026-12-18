<script lang="ts">
	import type { PageData } from './$types';
	import { SITE_URL, getAlternateUrls, getLocale, lhref } from '#lib/i18n/index.ts';
	import { getAccountMessages } from '#lib/i18n/messages/account.ts';
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import {
		ArrowRight,
		Check,
		Copy,
		Key,
		PlugsConnected,
		TerminalWindow,
		Wrench,
		Database,
		Sparkle,
		Play
	} from 'phosphor-svelte';

	let { data }: { data: PageData } = $props();
	const locale = $derived(getLocale());
	const t = $derived(getAccountMessages(locale));
	const alternates = $derived(getAlternateUrls('/integrations'));
	const canonicalUrl = $derived(locale === 'es' ? alternates.es : alternates.en);

	type ClientTab = 'claude-code' | 'claude-desktop' | 'cursor' | 'http';

	let activeClient = $state<ClientTab>('claude-code');
	let copiedKey = $state<string | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	const MCP_ENDPOINT = `${SITE_URL}/api/mcp`;

	const clientSnippets = $derived<
		Record<ClientTab, { label: string; filename: string; note: string; code: string }>
	>({
		'claude-code': {
			...t.integrations.mcp.clientNotes['claude-code'],
			code: `claude mcp add --transport http strtchy ${MCP_ENDPOINT} \\
  --header "Authorization: Bearer strtchy_YOUR_API_KEY"`
		},
		'claude-desktop': {
			...t.integrations.mcp.clientNotes['claude-desktop'],
			code: `{
  "mcpServers": {
    "strtchy": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "${MCP_ENDPOINT}",
        "--header",
        "Authorization: Bearer strtchy_YOUR_API_KEY"
      ]
    }
  }
}`
		},
		cursor: {
			...t.integrations.mcp.clientNotes.cursor,
			code: `{
  "mcpServers": {
    "strtchy": {
      "url": "${MCP_ENDPOINT}",
      "headers": {
        "Authorization": "Bearer strtchy_YOUR_API_KEY"
      }
    }
  }
}`
		},
		http: {
			...t.integrations.mcp.clientNotes.http,
			code: `curl -s -X POST ${MCP_ENDPOINT} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list"
  }'`
		}
	});

	const workflowPrompt = $derived(t.integrations.workflow.examplePromptText);

	const curlExamples = $derived([
		{
			id: 'curl-movements',
			title: t.integrations.rest.curlTitles.listMovements,
			method: 'GET',
			path: '/api/movements',
			code: `curl -s ${SITE_URL}/api/movements \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"`
		},
		{
			id: 'curl-create-routine',
			title: t.integrations.rest.curlTitles.createRoutine,
			method: 'POST',
			path: '/api/routines',
			code: `curl -s -X POST ${SITE_URL}/api/routines \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY" \\
  -d '{
    "name": "Post-Run Cooldown",
    "description": "Calves, hamstrings, and hips after road miles",
    "restBetweenMovements": 10,
    "restBetweenSets": 15,
    "movementsData": [
      {
        "movementId": "mv_calf-stretch",
        "order": 0,
        "target": { "type": "time", "value": 45 },
        "sets": 1,
        "isBilateral": true,
        "switchSidesDuration": 5
      }
    ]
  }'`
		},
		{
			id: 'curl-stats',
			title: t.integrations.rest.curlTitles.fetchStats,
			method: 'GET',
			path: '/api/practices/stats?range=30d',
			code: `curl -s "${SITE_URL}/api/practices/stats?range=30d" \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"`
		}
	]);

	const restEndpoints = $derived([
		{
			endpoint: '/api/movements',
			methods: 'GET, POST',
			auth: t.integrations.rest.endpointAuthBearerCookie,
			description: t.integrations.rest.endpointDescriptions.movements
		},
		{
			endpoint: '/api/movements/[id]',
			methods: 'GET, PATCH, DELETE',
			auth: t.integrations.rest.endpointAuthBearerCookie,
			description: t.integrations.rest.endpointDescriptions.movementById
		},
		{
			endpoint: '/api/routines',
			methods: 'GET, POST',
			auth: t.integrations.rest.endpointAuthBearerCookie,
			description: t.integrations.rest.endpointDescriptions.routines
		},
		{
			endpoint: '/api/routines/[id]',
			methods: 'GET, PATCH, DELETE',
			auth: t.integrations.rest.endpointAuthBearerCookie,
			description: t.integrations.rest.endpointDescriptions.routineById
		},
		{
			endpoint: '/api/practices',
			methods: 'GET, POST',
			auth: t.integrations.rest.endpointAuthBearerCookie,
			description: t.integrations.rest.endpointDescriptions.practices
		},
		{
			endpoint: '/api/practices/stats',
			methods: 'GET',
			auth: t.integrations.rest.endpointAuthBearerCookie,
			description: t.integrations.rest.endpointDescriptions.practiceStats
		},
		{
			endpoint: '/api/mcp',
			methods: 'GET, POST, DELETE',
			auth: t.integrations.rest.endpointAuthMcp,
			description: t.integrations.rest.endpointDescriptions.mcp
		}
	]);

	const mcpToolGroups = $derived([
		{
			category: t.integrations.mcp.toolCategories.movements,
			tools: [
				'list_movements',
				'get_movement',
				'create_movement',
				'update_movement',
				'delete_movement'
			]
		},
		{
			category: t.integrations.mcp.toolCategories.routines,
			tools: [
				'list_routines',
				'get_routine',
				'create_routine',
				'update_routine',
				'delete_routine'
			]
		},
		{
			category: t.integrations.mcp.toolCategories.practices,
			tools: [
				'list_practices',
				'get_practice',
				'log_practice',
				'update_practice',
				'delete_practice',
				'get_practice_stats'
			]
		}
	]);

	const mcpResources = $derived([
		{
			uri: 'strtchy://catalog/movements',
			description: t.integrations.mcp.resourceDescriptions.movements
		},
		{
			uri: 'strtchy://catalog/routines',
			description: t.integrations.mcp.resourceDescriptions.routines
		},
		{
			uri: 'strtchy://stats/summary',
			description: t.integrations.mcp.resourceDescriptions.stats
		}
	]);

	async function copyText(key: string, text: string) {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			const textarea = document.createElement('textarea');
			textarea.value = text;
			document.body.appendChild(textarea);
			textarea.select();
			document.execCommand('copy');
			document.body.removeChild(textarea);
		}
		copiedKey = key;
		if (copyTimer) clearTimeout(copyTimer);
		copyTimer = setTimeout(() => {
			copiedKey = null;
			copyTimer = null;
		}, 2000);
	}
</script>

<svelte:head>
	<title>{t.integrations.metaTitle}</title>
	<meta
		name="description"
		content={t.integrations.metaDescription}
	/>
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Strtchy" />
	<meta property="og:title" content={t.integrations.metaTitle} />
	<meta
		property="og:description"
		content={t.integrations.metaDescription}
	/>
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={`${SITE_URL}/og-image.png`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={t.integrations.metaTitle} />
	<meta
		name="twitter:description"
		content={t.integrations.metaDescription}
	/>
	<meta name="twitter:image" content={`${SITE_URL}/og-image.png`} />
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader user={data.user} showNav={true} maxWidth="max-w-5xl" />

	<main class="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10 sm:py-14">
		<!-- Hero -->
		<section class="pb-10 border-b-2 border-accent-track">
			<div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
				<div class="max-w-2xl">
					<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
						{t.integrations.hero.heading}
					</h1>
					<p class="mt-4 font-body text-[1rem] sm:text-lg text-text-secondary leading-relaxed">
						{t.integrations.hero.subtitle}
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-3 shrink-0">
					{#if data.user}
						<a
							href={lhref('/profile', locale)}
							class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>{t.integrations.hero.manageKey}</span>
						</a>
					{:else}
						<a
							href={lhref('/register', locale)}
							class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>{t.integrations.hero.getKey}</span>
						</a>
					{/if}
					<a
						href="#mcp-setup"
						class="inline-flex items-center gap-2 px-6 py-3.5 bg-surface text-text-primary hover:text-accent-primary border-2 border-accent-track hover:border-accent-primary transition-colors font-display text-lg tracking-widest uppercase"
					>
						<span>{t.integrations.hero.mcpSetup}</span>
						<ArrowRight weight="bold" size={16} />
					</a>
				</div>
			</div>

			<!-- Capabilities Strip -->
			<div
				class="mt-8 bg-surface border border-accent-track grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-accent-track"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<Wrench weight="duotone" size={16} class="text-accent-primary" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">{t.integrations.stats.mcpTools}</span>
					</div>
					<div class="font-display text-3xl text-text-primary">16</div>
				</div>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<Database weight="duotone" size={16} class="text-accent-secondary" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">{t.integrations.stats.resources}</span>
					</div>
					<div class="font-display text-3xl text-text-primary">3</div>
				</div>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<Sparkle weight="duotone" size={16} class="text-accent-warm" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">{t.integrations.stats.prompt}</span>
					</div>
					<div class="font-display text-3xl text-text-primary">1</div>
				</div>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<PlugsConnected weight="duotone" size={16} class="text-text-muted" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">{t.integrations.stats.endpoint}</span>
					</div>
					<div class="font-mono text-sm text-accent-primary pt-1">/api/mcp</div>
				</div>
			</div>
		</section>

		<!-- MCP Setup Section -->
		<section id="mcp-setup" class="py-12 border-b border-accent-track">
			<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-accent-track">
				<div>
					<h2 class="font-display text-3xl text-text-primary tracking-wider">{t.integrations.mcp.heading}</h2>
					<p class="mt-1 font-body text-sm text-text-secondary">
						{t.integrations.mcp.subtitlePrefix}
						<code class="font-mono text-accent-primary bg-surface px-1.5 py-0.5 border border-accent-track">
							{MCP_ENDPOINT}
						</code>
					</p>
				</div>
				<button
					type="button"
					onclick={() => copyText('mcp-url', MCP_ENDPOINT)}
					class="inline-flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-elevated border border-accent-track hover:border-accent-primary text-xs font-mono uppercase tracking-wider transition-colors self-start sm:self-auto"
				>
					{#if copiedKey === 'mcp-url'}
						<Check weight="bold" size={14} class="text-success" />
						<span class="text-success">{t.integrations.mcp.copiedUrl}</span>
					{:else}
						<Copy weight="duotone" size={14} class="text-accent-primary" />
						<span>{t.integrations.mcp.copyEndpoint}</span>
					{/if}
				</button>
			</div>

			<!-- Client Tabs + Code Panel -->
			<div
				class="bg-surface border border-accent-track"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="flex flex-wrap border-b border-accent-track bg-inset" role="tablist">
					{#each Object.entries(clientSnippets) as [key, item]}
						{@const tabKey = key as ClientTab}
						<button
							type="button"
							role="tab"
							aria-selected={activeClient === tabKey}
							onclick={() => (activeClient = tabKey)}
							class="px-5 py-3.5 font-body text-xs font-semibold uppercase tracking-wider transition-colors border-r border-accent-track {activeClient ===
							tabKey
								? 'bg-surface text-text-primary border-t-4 border-t-accent-primary'
								: 'text-text-muted hover:text-text-primary hover:bg-surface-elevated border-t-4 border-t-transparent'}"
						>
							{item.label}
						</button>
					{/each}
				</div>

				<div class="p-5 sm:p-6">
					<div class="flex flex-wrap items-center justify-between gap-3 mb-3">
						<div>
							<span class="font-mono text-xs text-accent-primary uppercase tracking-wider">
								{clientSnippets[activeClient].filename}
							</span>
							<p class="mt-1 font-body text-sm text-text-secondary">
								{clientSnippets[activeClient].note}
							</p>
						</div>
						<button
							type="button"
							onclick={() => copyText(`snippet-${activeClient}`, clientSnippets[activeClient].code)}
							class="inline-flex items-center gap-2 px-3.5 py-2 bg-inset hover:bg-surface-elevated border border-accent-track hover:border-accent-primary text-xs font-mono uppercase tracking-wider transition-colors shrink-0"
						>
							{#if copiedKey === `snippet-${activeClient}`}
								<Check weight="bold" size={14} class="text-success" />
								<span class="text-success">{t.integrations.mcp.copied}</span>
							{:else}
								<Copy weight="duotone" size={14} class="text-accent-primary" />
								<span>{t.integrations.mcp.copy}</span>
							{/if}
						</button>
					</div>

					<pre
						class="bg-inset border border-accent-track p-4 overflow-x-auto font-mono text-xs sm:text-sm text-text-primary leading-relaxed"
					><code>{clientSnippets[activeClient].code}</code></pre>

					<p class="mt-4 font-body text-xs text-text-muted leading-relaxed">
						{t.integrations.mcp.authNotePrefix}
						<code class="font-mono text-text-secondary">Authorization: Bearer strtchy_...</code>,
						<code class="font-mono text-text-secondary">x-api-key: strtchy_...</code>, {t.integrations.mcp.authNoteOr}
						<code class="font-mono text-text-secondary">?apiKey=strtchy_...</code>. {t.integrations.mcp.authNoteMiddle}<code class="font-mono text-text-secondary">list_movements</code>,
						<code class="font-mono text-text-secondary">list_routines</code>{t.integrations.mcp.authNoteSuffix}
					</p>
				</div>
			</div>

			<!-- Tools / Resources / Prompt Breakdown -->
			<div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
				{#each mcpToolGroups as group}
					<div
						class="bg-surface border border-accent-track p-5"
						style="box-shadow: var(--shadow-elevated);"
					>
						<h3 class="font-display text-xl tracking-wider text-text-primary mb-3 pb-2 border-b border-accent-track">
							{group.category}
						</h3>
						<ul class="space-y-1.5">
							{#each group.tools as toolName}
								<li class="font-mono text-xs text-text-secondary">{toolName}</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>

			<div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
				<div
					class="bg-surface border border-accent-track p-5"
					style="box-shadow: var(--shadow-elevated);"
				>
					<h3 class="font-display text-xl tracking-wider text-text-primary mb-3 pb-2 border-b border-accent-track">
						{t.integrations.mcp.resourcesHeading}
					</h3>
					<ul class="space-y-3">
						{#each mcpResources as resource}
							<li>
								<div class="font-mono text-xs text-accent-primary">{resource.uri}</div>
								<div class="font-body text-xs text-text-secondary mt-0.5">
									{resource.description}
								</div>
							</li>
						{/each}
					</ul>
				</div>

				<div
					class="bg-surface border border-accent-track p-5"
					style="box-shadow: var(--shadow-elevated);"
				>
					<h3 class="font-display text-xl tracking-wider text-text-primary mb-3 pb-2 border-b border-accent-track">
						{t.integrations.mcp.promptHeading}
					</h3>
					<div class="font-mono text-xs text-accent-warm">design-recovery-routine</div>
					<p class="font-body text-sm text-text-secondary mt-2 leading-relaxed">
						{t.integrations.mcp.promptBodyPart1}
						<code class="font-mono text-xs text-text-primary">focus</code> {t.integrations.mcp.promptBodyRequired}
						<code class="font-mono text-xs text-text-primary">durationMinutes</code> {t.integrations.mcp.promptBodyOptional}
						<code class="font-mono text-xs text-text-primary">list_movements</code> {t.integrations.mcp.promptBodyAnd}
						<code class="font-mono text-xs text-text-primary">get_practice_stats</code> {t.integrations.mcp.promptBodyBeforeSaving}
						<code class="font-mono text-xs text-text-primary">create_routine</code>.
					</p>
				</div>
			</div>
		</section>

		<!-- AI + Fitness Workflow Showcase -->
		<section class="py-12 border-b border-accent-track">
			<div class="mb-6 pb-4 border-b border-accent-track">
				<h2 class="font-display text-3xl text-text-primary tracking-wider">
					{t.integrations.workflow.heading}
				</h2>
				<p class="mt-1 font-body text-sm text-text-secondary">
					{t.integrations.workflow.subtitle}
				</p>
			</div>

			<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
				<div
					class="bg-surface border border-accent-track p-5 flex flex-col gap-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<div class="w-10 h-10 bg-surface-elevated border border-accent-track flex items-center justify-center">
						<span class="font-mono text-sm text-accent-primary">01</span>
					</div>
					<h3 class="font-title text-lg text-text-primary">{t.integrations.workflow.step1Title}</h3>
					<p class="font-body text-sm text-text-secondary leading-relaxed">
						{t.integrations.workflow.step1Body}
					</p>
				</div>

				<div
					class="bg-surface border border-accent-track p-5 flex flex-col gap-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<div class="w-10 h-10 bg-surface-elevated border border-accent-track flex items-center justify-center">
						<span class="font-mono text-sm text-accent-warm">02</span>
					</div>
					<h3 class="font-title text-lg text-text-primary">{t.integrations.workflow.step2Title}</h3>
					<p class="font-body text-sm text-text-secondary leading-relaxed">
						{t.integrations.workflow.step2Part1} <code class="font-mono text-xs text-accent-primary">design-recovery-routine</code>{t.integrations.workflow.step2Part2} <code class="font-mono text-xs text-text-primary">list_movements</code>{t.integrations.workflow.step2Part3} <code class="font-mono text-xs text-text-primary">create_routine</code>.
					</p>
				</div>

				<div
					class="bg-surface border border-accent-track p-5 flex flex-col gap-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<div class="w-10 h-10 bg-surface-elevated border border-accent-track flex items-center justify-center">
						<span class="font-mono text-sm text-accent-secondary">03</span>
					</div>
					<h3 class="font-title text-lg text-text-primary">{t.integrations.workflow.step3Title}</h3>
					<p class="font-body text-sm text-text-secondary leading-relaxed">
						{t.integrations.workflow.step3Part1}
						<code class="font-mono text-xs text-text-primary">/routine/&lt;id&gt;/play</code>.
					</p>
				</div>
			</div>

			<!-- Example Prompt Box -->
			<div
				class="mt-6 bg-surface border border-accent-track p-5 sm:p-6"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="flex flex-wrap items-center justify-between gap-3 mb-3">
					<div class="flex items-center gap-2">
						<Play weight="fill" size={14} class="text-accent-warm" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">
							{t.integrations.workflow.examplePromptHeading}
						</span>
					</div>
					<button
						type="button"
						onclick={() => copyText('workflow-prompt', workflowPrompt)}
						class="inline-flex items-center gap-2 px-3 py-1.5 bg-inset hover:bg-surface-elevated border border-accent-track hover:border-accent-primary text-xs font-mono uppercase tracking-wider transition-colors"
					>
						{#if copiedKey === 'workflow-prompt'}
							<Check weight="bold" size={13} class="text-success" />
							<span class="text-success">{t.integrations.mcp.copied}</span>
						{:else}
							<Copy weight="duotone" size={13} class="text-accent-primary" />
							<span>{t.integrations.workflow.copyPrompt}</span>
						{/if}
					</button>
				</div>
				<p class="font-body text-[1rem] text-text-primary bg-inset border border-accent-track p-4 leading-relaxed">
					"{workflowPrompt}"
				</p>
			</div>
		</section>

		<!-- REST API Quick Reference -->
		<section class="py-12 border-b border-accent-track">
			<div class="mb-6 pb-4 border-b border-accent-track">
				<h2 class="font-display text-3xl text-text-primary tracking-wider">
					{t.integrations.rest.heading}
				</h2>
				<p class="mt-1 font-body text-sm text-text-secondary">
					{t.integrations.rest.subtitlePart1}
					<code class="font-mono text-xs text-accent-primary">Authorization: Bearer strtchy_...</code>.
					{t.integrations.rest.subtitlePart2}
				</p>
			</div>

			<!-- Endpoint Table -->
			<div
				class="bg-surface border border-accent-track overflow-x-auto mb-8"
				style="box-shadow: var(--shadow-elevated);"
			>
				<table class="w-full text-left border-collapse">
					<thead>
						<tr class="border-b border-accent-track bg-inset">
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								{t.integrations.rest.tableEndpoint}
							</th>
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								{t.integrations.rest.tableMethods}
							</th>
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								{t.integrations.rest.tableAuth}
							</th>
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								{t.integrations.rest.tableDescription}
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-accent-track">
						{#each restEndpoints as row}
							<tr class="hover:bg-surface-elevated transition-colors">
								<td class="px-4 py-3 font-mono text-xs text-accent-primary whitespace-nowrap">
									{row.endpoint}
								</td>
								<td class="px-4 py-3 font-mono text-xs text-text-primary whitespace-nowrap">
									{row.methods}
								</td>
								<td class="px-4 py-3 font-mono text-xs text-text-muted whitespace-nowrap">
									{row.auth}
								</td>
								<td class="px-4 py-3 font-body text-sm text-text-secondary">
									{row.description}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- cURL Examples -->
			<div class="space-y-4">
				{#each curlExamples as example}
					<div
						class="bg-surface border border-accent-track p-5"
						style="box-shadow: var(--shadow-elevated);"
					>
						<div class="flex flex-wrap items-center justify-between gap-3 mb-3">
							<div class="flex items-center gap-2.5 flex-wrap">
								<TerminalWindow weight="duotone" size={16} class="text-accent-primary" />
								<span class="font-title text-sm text-text-primary">{example.title}</span>
								<span class="px-2 py-0.5 bg-inset border border-accent-track font-mono text-xs text-accent-warm">
									{example.method}
								</span>
								<code class="font-mono text-xs text-text-muted">{example.path}</code>
							</div>
							<button
								type="button"
								onclick={() => copyText(example.id, example.code)}
								class="inline-flex items-center gap-2 px-3 py-1.5 bg-inset hover:bg-surface-elevated border border-accent-track hover:border-accent-primary text-xs font-mono uppercase tracking-wider transition-colors"
							>
								{#if copiedKey === example.id}
									<Check weight="bold" size={13} class="text-success" />
									<span class="text-success">{t.integrations.mcp.copied}</span>
								{:else}
									<Copy weight="duotone" size={13} class="text-accent-primary" />
									<span>{t.integrations.mcp.copy}</span>
								{/if}
							</button>
						</div>
						<pre
							class="bg-inset border border-accent-track p-4 overflow-x-auto font-mono text-xs sm:text-sm text-text-primary leading-relaxed"
						><code>{example.code}</code></pre>
					</div>
				{/each}
			</div>
		</section>

		<!-- Bottom API Key CTA -->
		<section class="pt-12">
			<div
				class="bg-surface border border-accent-track p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="max-w-xl">
					<h2 class="font-display text-3xl text-text-primary tracking-wider leading-none">
						{t.integrations.cta.heading}
					</h2>
					<p class="mt-2 font-body text-[1rem] text-text-secondary leading-relaxed">
						{#if data.user}
							{t.integrations.cta.loggedInPart1} <code class="font-mono text-sm text-accent-primary">strtchy_</code> {t.integrations.cta.loggedInPart2}
						{:else}
							{t.integrations.cta.loggedOutPart1} <code class="font-mono text-sm text-accent-primary">strtchy_</code> {t.integrations.cta.loggedOutPart2}
						{/if}
					</p>
				</div>

				<div class="shrink-0">
					{#if data.user}
						<a
							href={lhref('/profile', locale)}
							class="inline-flex items-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>{t.integrations.cta.openProfile}</span>
							<ArrowRight weight="bold" size={18} />
						</a>
					{:else}
						<a
							href={lhref('/register', locale)}
							class="inline-flex items-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>{t.integrations.cta.createAccount}</span>
							<ArrowRight weight="bold" size={18} />
						</a>
					{/if}
				</div>
			</div>
		</section>
	</main>

	<AppFooter user={data.user} maxWidth="max-w-5xl" />
</div>
