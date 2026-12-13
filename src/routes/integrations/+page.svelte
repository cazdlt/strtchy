<script lang="ts">
	import type { PageData } from './$types';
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

	type ClientTab = 'claude-code' | 'claude-desktop' | 'cursor' | 'http';

	let activeClient = $state<ClientTab>('claude-code');
	let copiedKey = $state<string | null>(null);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	const MCP_ENDPOINT = 'https://strtchy.kolibrika.com/api/mcp';

	const clientSnippets: Record<
		ClientTab,
		{ label: string; filename: string; note: string; code: string }
	> = {
		'claude-code': {
			label: 'Claude Code',
			filename: 'Terminal',
			note: 'Register Strtchy once with the Claude Code CLI using Streamable HTTP transport.',
			code: `claude mcp add --transport http strtchy ${MCP_ENDPOINT} \\
  --header "Authorization: Bearer strtchy_YOUR_API_KEY"`
		},
		'claude-desktop': {
			label: 'Claude Desktop',
			filename: 'claude_desktop_config.json',
			note: 'Add Strtchy under mcpServers via mcp-remote or native remote HTTP MCP support.',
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
			label: 'Cursor',
			filename: '.cursor/mcp.json',
			note: 'Drop into your workspace or global Cursor MCP configuration.',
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
			label: 'Generic HTTP',
			filename: 'JSON-RPC 2.0 (Streamable HTTP)',
			note: 'Any MCP client supporting Streamable HTTP (protocol 2025-03-26 / 2024-11-05) can call /api/mcp directly.',
			code: `curl -s -X POST ${MCP_ENDPOINT} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list"
  }'`
		}
	};

	const workflowPrompt = `Look at my last Hevy leg day (or Garmin 10K run). Run design-recovery-routine in Strtchy for a 10-minute lower-body recovery session, reuse existing movements where possible, and save the routine so I can open it right now.`;

	const curlExamples = [
		{
			id: 'curl-movements',
			title: 'List movements',
			method: 'GET',
			path: '/api/movements',
			code: `curl -s https://strtchy.kolibrika.com/api/movements \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"`
		},
		{
			id: 'curl-create-routine',
			title: 'Create a custom routine',
			method: 'POST',
			path: '/api/routines',
			code: `curl -s -X POST https://strtchy.kolibrika.com/api/routines \\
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
			title: 'Fetch 30-day practice stats',
			method: 'GET',
			path: '/api/practices/stats?days=30',
			code: `curl -s "https://strtchy.kolibrika.com/api/practices/stats?days=30" \\
  -H "Authorization: Bearer strtchy_YOUR_API_KEY"`
		}
	];

	const restEndpoints = [
		{
			endpoint: '/api/movements',
			methods: 'GET, POST',
			auth: 'Bearer / Cookie',
			description: 'List built-in + custom movements or create a custom movement.'
		},
		{
			endpoint: '/api/movements/[id]',
			methods: 'GET, PATCH, DELETE',
			auth: 'Bearer / Cookie',
			description: 'Inspect, update, or delete a user-owned movement.'
		},
		{
			endpoint: '/api/routines',
			methods: 'GET, POST',
			auth: 'Bearer / Cookie',
			description: 'List routines with movement counts or create a routine with movementsData.'
		},
		{
			endpoint: '/api/routines/[id]',
			methods: 'GET, PATCH, DELETE',
			auth: 'Bearer / Cookie',
			description: 'Fetch ordered movements, replace movementsData, or delete a custom routine.'
		},
		{
			endpoint: '/api/practices',
			methods: 'GET, POST',
			auth: 'Bearer / Cookie',
			description: 'Paginated practice history (limit, offset, routineId, completedOnly, from, to) and session logging.'
		},
		{
			endpoint: '/api/practices/stats',
			methods: 'GET',
			auth: 'Bearer / Cookie',
			description: 'Aggregated stretching totals, streak context, top routines, and most practiced movements (?days=30).'
		},
		{
			endpoint: '/api/mcp',
			methods: 'GET, POST, DELETE',
			auth: 'Optional reads · Required writes',
			description: 'Streamable HTTP MCP server (JSON-RPC 2.0) exposing 16 tools, 3 resources, and 1 prompt.'
		}
	];

	const mcpToolGroups = [
		{
			category: 'Movements (5)',
			tools: [
				'list_movements',
				'get_movement',
				'create_movement',
				'update_movement',
				'delete_movement'
			]
		},
		{
			category: 'Routines (5)',
			tools: [
				'list_routines',
				'get_routine',
				'create_routine',
				'update_routine',
				'delete_routine'
			]
		},
		{
			category: 'Practices & Stats (6)',
			tools: [
				'list_practices',
				'get_practice',
				'log_practice',
				'update_practice',
				'delete_practice',
				'get_practice_stats'
			]
		}
	];

	const mcpResources = [
		{
			uri: 'strtchy://catalog/movements',
			description: 'Complete catalog of built-in and user custom movements.'
		},
		{
			uri: 'strtchy://catalog/routines',
			description: 'All routines with ordered movement configurations.'
		},
		{
			uri: 'strtchy://stats/summary',
			description: '30-day and all-time practice stats summary (auth required).'
		}
	];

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
	<title>REST API & MCP Integrations — Strtchy</title>
	<meta
		name="description"
		content="Connect Claude, Cursor, and custom scripts to Strtchy via our Streamable HTTP MCP server (16 tools, 3 resources, 1 prompt) and REST API."
	/>
	<link rel="canonical" href="https://strtchy.kolibrika.com/integrations" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Strtchy" />
	<meta property="og:title" content="REST API & MCP Integrations — Strtchy" />
	<meta
		property="og:description"
		content="Connect Claude, Cursor, and custom scripts to Strtchy via our Streamable HTTP MCP server (16 tools, 3 resources, 1 prompt) and REST API."
	/>
	<meta property="og:url" content="https://strtchy.kolibrika.com/integrations" />
	<meta property="og:image" content="https://strtchy.kolibrika.com/og-image.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="REST API & MCP Integrations — Strtchy" />
	<meta
		name="twitter:description"
		content="Connect Claude, Cursor, and custom scripts to Strtchy via our Streamable HTTP MCP server (16 tools, 3 resources, 1 prompt) and REST API."
	/>
	<meta name="twitter:image" content="https://strtchy.kolibrika.com/og-image.png" />
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader user={data.user} showNav={true} maxWidth="max-w-5xl" />

	<main class="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10 sm:py-14">
		<!-- Hero -->
		<section class="pb-10 border-b-2 border-accent-track">
			<div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
				<div class="max-w-2xl">
					<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
						REST API & MCP INTEGRATIONS
					</h1>
					<p class="mt-4 font-body text-[1rem] sm:text-lg text-text-secondary leading-relaxed">
						Connect Claude, Cursor, or your own training scripts directly to Strtchy. Design custom
						recovery routines from recent workouts, inspect your movement library, and log practices
						over our Streamable HTTP MCP server or JSON REST API.
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-3 shrink-0">
					{#if data.user}
						<a
							href="/profile"
							class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>Manage API Key</span>
						</a>
					{:else}
						<a
							href="/register"
							class="inline-flex items-center gap-2 px-6 py-3.5 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>Get API Key</span>
						</a>
					{/if}
					<a
						href="#mcp-setup"
						class="inline-flex items-center gap-2 px-6 py-3.5 bg-surface text-text-primary hover:text-accent-primary border-2 border-accent-track hover:border-accent-primary transition-colors font-display text-lg tracking-widest uppercase"
					>
						<span>MCP Setup</span>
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
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">MCP Tools</span>
					</div>
					<div class="font-display text-3xl text-text-primary">16</div>
				</div>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<Database weight="duotone" size={16} class="text-accent-secondary" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">Resources</span>
					</div>
					<div class="font-display text-3xl text-text-primary">3</div>
				</div>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<Sparkle weight="duotone" size={16} class="text-accent-warm" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">Prompt</span>
					</div>
					<div class="font-display text-3xl text-text-primary">1</div>
				</div>
				<div class="p-4 sm:p-5">
					<div class="flex items-center gap-2 mb-1">
						<PlugsConnected weight="duotone" size={16} class="text-text-muted" />
						<span class="font-mono text-xs uppercase tracking-wider text-text-muted">Endpoint</span>
					</div>
					<div class="font-mono text-sm text-accent-primary pt-1">/api/mcp</div>
				</div>
			</div>
		</section>

		<!-- MCP Setup Section -->
		<section id="mcp-setup" class="py-12 border-b border-accent-track">
			<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-accent-track">
				<div>
					<h2 class="font-display text-3xl text-text-primary tracking-wider">MCP SERVER SETUP</h2>
					<p class="mt-1 font-body text-sm text-text-secondary">
						Streamable HTTP (JSON-RPC 2.0) at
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
						<span class="text-success">Copied URL</span>
					{:else}
						<Copy weight="duotone" size={14} class="text-accent-primary" />
						<span>Copy Endpoint</span>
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
								<span class="text-success">Copied!</span>
							{:else}
								<Copy weight="duotone" size={14} class="text-accent-primary" />
								<span>Copy</span>
							{/if}
						</button>
					</div>

					<pre
						class="bg-inset border border-accent-track p-4 overflow-x-auto font-mono text-xs sm:text-sm text-text-primary leading-relaxed"
					><code>{clientSnippets[activeClient].code}</code></pre>

					<p class="mt-4 font-body text-xs text-text-muted leading-relaxed">
						Auth headers accepted:
						<code class="font-mono text-text-secondary">Authorization: Bearer strtchy_...</code>,
						<code class="font-mono text-text-secondary">x-api-key: strtchy_...</code>, or
						<code class="font-mono text-text-secondary">?apiKey=strtchy_...</code>. Read-only catalog
						tools (<code class="font-mono text-text-secondary">list_movements</code>,
						<code class="font-mono text-text-secondary">list_routines</code>) work without a key; all
						write and practice tools require your personal API key.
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
						MCP RESOURCES (3)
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
						BUILT-IN PROMPT (1)
					</h3>
					<div class="font-mono text-xs text-accent-warm">design-recovery-routine</div>
					<p class="font-body text-sm text-text-secondary mt-2 leading-relaxed">
						Guided workflow prompt taking
						<code class="font-mono text-xs text-text-primary">focus</code> (required) and
						<code class="font-mono text-xs text-text-primary">durationMinutes</code> (optional).
						Instructs your assistant to inspect
						<code class="font-mono text-xs text-text-primary">list_movements</code> and
						<code class="font-mono text-xs text-text-primary">get_practice_stats</code> before
						saving a balanced routine with
						<code class="font-mono text-xs text-text-primary">create_routine</code>.
					</p>
				</div>
			</div>
		</section>

		<!-- AI + Fitness Workflow Showcase -->
		<section class="py-12 border-b border-accent-track">
			<div class="mb-6 pb-4 border-b border-accent-track">
				<h2 class="font-display text-3xl text-text-primary tracking-wider">
					AI + FITNESS WORKFLOW
				</h2>
				<p class="mt-1 font-body text-sm text-text-secondary">
					Pair Strtchy MCP with Hevy, Garmin, Strava, or your training log to turn hard workouts
					into ready-to-play mobility sessions.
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
					<h3 class="font-title text-lg text-text-primary">Bring your workout context</h3>
					<p class="font-body text-sm text-text-secondary leading-relaxed">
						Finish a heavy squat session in Hevy or a 10K tempo run on Garmin. Share the workout
						summary with Claude or Cursor alongside Strtchy MCP.
					</p>
				</div>

				<div
					class="bg-surface border border-accent-track p-5 flex flex-col gap-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<div class="w-10 h-10 bg-surface-elevated border border-accent-track flex items-center justify-center">
						<span class="font-mono text-sm text-accent-warm">02</span>
					</div>
					<h3 class="font-title text-lg text-text-primary">Generate & save via MCP</h3>
					<p class="font-body text-sm text-text-secondary leading-relaxed">
						Your assistant runs <code class="font-mono text-xs text-accent-primary">design-recovery-routine</code>,
						matches existing movements via <code class="font-mono text-xs text-text-primary">list_movements</code>,
						and saves a calibrated routine with <code class="font-mono text-xs text-text-primary">create_routine</code>.
					</p>
				</div>

				<div
					class="bg-surface border border-accent-track p-5 flex flex-col gap-3"
					style="box-shadow: var(--shadow-elevated);"
				>
					<div class="w-10 h-10 bg-surface-elevated border border-accent-track flex items-center justify-center">
						<span class="font-mono text-sm text-accent-secondary">03</span>
					</div>
					<h3 class="font-title text-lg text-text-primary">Press play on the mat</h3>
					<p class="font-body text-sm text-text-secondary leading-relaxed">
						Open the new routine in Strtchy with hands-free timers, bilateral switch cues, and
						voice guidance — or jump straight into the player via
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
							Example Assistant Prompt
						</span>
					</div>
					<button
						type="button"
						onclick={() => copyText('workflow-prompt', workflowPrompt)}
						class="inline-flex items-center gap-2 px-3 py-1.5 bg-inset hover:bg-surface-elevated border border-accent-track hover:border-accent-primary text-xs font-mono uppercase tracking-wider transition-colors"
					>
						{#if copiedKey === 'workflow-prompt'}
							<Check weight="bold" size={13} class="text-success" />
							<span class="text-success">Copied!</span>
						{:else}
							<Copy weight="duotone" size={13} class="text-accent-primary" />
							<span>Copy Prompt</span>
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
					REST API QUICK REFERENCE
				</h2>
				<p class="mt-1 font-body text-sm text-text-secondary">
					Standard JSON endpoints authenticated via
					<code class="font-mono text-xs text-accent-primary">Authorization: Bearer strtchy_...</code>.
					Rate limit: 60 requests / minute per IP.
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
								Endpoint
							</th>
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								Methods
							</th>
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								Auth
							</th>
							<th class="px-4 py-3 font-mono text-xs uppercase tracking-wider text-text-muted">
								Description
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
									<span class="text-success">Copied!</span>
								{:else}
									<Copy weight="duotone" size={13} class="text-accent-primary" />
									<span>Copy</span>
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
						READY TO CONNECT YOUR TOOLS?
					</h2>
					<p class="mt-2 font-body text-[1rem] text-text-secondary leading-relaxed">
						{#if data.user}
							Generate or rotate your personal <code class="font-mono text-sm text-accent-primary">strtchy_</code> API key in seconds from your profile settings.
						{:else}
							Create a free Strtchy account to generate your personal <code class="font-mono text-sm text-accent-primary">strtchy_</code> API key for MCP and REST API access.
						{/if}
					</p>
				</div>

				<div class="shrink-0">
					{#if data.user}
						<a
							href="/profile"
							class="inline-flex items-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>Open Profile Settings</span>
							<ArrowRight weight="bold" size={18} />
						</a>
					{:else}
						<a
							href="/register"
							class="inline-flex items-center gap-2 px-8 py-4 bg-accent-primary text-white hover:bg-accent-primary-light transition-colors font-display text-lg tracking-widest uppercase"
						>
							<Key weight="duotone" size={18} />
							<span>Create Account</span>
							<ArrowRight weight="bold" size={18} />
						</a>
					{/if}
				</div>
			</div>
		</section>
	</main>

	<AppFooter user={data.user} maxWidth="max-w-5xl" />
</div>
