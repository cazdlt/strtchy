<script lang="ts">
	import { enhance } from '$app/forms';
	import PageHeader from '../../components/ui/PageHeader.svelte';
	import AppFooter from '../../components/ui/AppFooter.svelte';
	import {
		ShieldCheck,
		Users,
		ChatText,
		Pulse,
		Trash,
		MagnifyingGlass,
		Prohibit,
		CheckCircle,
		CaretLeft,
		CaretRight
	} from 'phosphor-svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let confirmingDeleteId = $state<string | null>(null);
	let searchValue = $state('');

	$effect(() => {
		searchValue = data.search;
	});

	const categories: Array<{ value: string; label: string }> = [
		{ value: 'all', label: 'All' },
		{ value: 'bug', label: 'Bug' },
		{ value: 'friction', label: 'Friction' },
		{ value: 'idea', label: 'Idea' },
		{ value: 'other', label: 'Other' }
	];

	function formatDate(dateInput: Date | string): string {
		const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
		return date.toLocaleString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function pageHref(targetPage: number): string {
		const params = new URLSearchParams();
		params.set('tab', data.tab);
		if (data.tab === 'feedback' && data.category !== 'all') {
			params.set('category', data.category);
		}
		if (data.tab === 'users' && data.search) {
			params.set('q', data.search);
		}
		if (targetPage > 1) {
			params.set('page', String(targetPage));
		}
		return `/admin?${params.toString()}`;
	}
</script>

<svelte:head>
	<title>Admin Console — Strtchy</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="min-h-screen bg-base text-text-primary flex flex-col">
	<PageHeader user={data.user} showNav={true} maxWidth="max-w-5xl" />

	<main class="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10">
		<!-- Header -->
		<section class="pb-6 mb-8 border-b-2 border-accent-track flex flex-col sm:flex-row sm:items-end justify-between gap-4">
			<div>
				<div class="flex items-center gap-3">
					<ShieldCheck weight="duotone" size={32} class="text-accent-primary shrink-0" />
					<h1 class="font-display text-5xl sm:text-6xl text-text-primary tracking-wide leading-none">
						ADMIN CONSOLE
					</h1>
				</div>
				<p class="mt-2 font-body text-sm sm:text-[1rem] text-text-secondary">
					Operational metrics, feedback triage, and account access control.
				</p>
			</div>
			<span class="font-mono text-xs uppercase tracking-wider text-accent-primary bg-surface border border-accent-track px-3 py-1.5 shrink-0">
				Signed in as {data.user.email}
			</span>
		</section>

		{#if form?.error}
			<div class="mb-6 bg-surface border border-error p-4 text-sm font-body text-error">
				{form.error}
			</div>
		{/if}

		<!-- KPI Strip -->
		<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
			<div
				class="bg-surface border border-accent-track p-5"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="flex items-center justify-between mb-2">
					<span class="font-body text-xs uppercase tracking-wider text-text-muted">Total Users</span>
					<Users weight="duotone" size={18} class="text-accent-primary" />
				</div>
				<p class="font-display text-4xl text-text-primary leading-none">
					{data.overview.totalUsers}
				</p>
				<p class="mt-2 font-mono text-xs text-text-muted">
					{data.overview.activeUsers7d} active (7d)
				</p>
			</div>

			<div
				class="bg-surface border border-accent-track p-5"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="flex items-center justify-between mb-2">
					<span class="font-body text-xs uppercase tracking-wider text-text-muted">Active (30d)</span>
					<Pulse weight="duotone" size={18} class="text-success" />
				</div>
				<p class="font-display text-4xl text-text-primary leading-none">
					{data.overview.activeUsers30d}
				</p>
				<p class="mt-2 font-mono text-xs text-text-muted">
					{data.overview.guestPractices30d} guest sessions
				</p>
			</div>

			<div
				class="bg-surface border border-accent-track p-5"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="flex items-center justify-between mb-2">
					<span class="font-body text-xs uppercase tracking-wider text-text-muted">Practices (30d)</span>
					<CheckCircle weight="duotone" size={18} class="text-accent-warm" />
				</div>
				<p class="font-display text-4xl text-text-primary leading-none">
					{data.overview.practices30d}
				</p>
				<p class="mt-2 font-mono text-xs text-text-muted">
					{data.overview.practices7d} in last 7d
				</p>
			</div>

			<div
				class="bg-surface border border-accent-track p-5"
				style="box-shadow: var(--shadow-elevated);"
			>
				<div class="flex items-center justify-between mb-2">
					<span class="font-body text-xs uppercase tracking-wider text-text-muted">Feedback</span>
					<ChatText weight="duotone" size={18} class="text-accent-primary" />
				</div>
				<p class="font-display text-4xl text-text-primary leading-none">
					{data.overview.totalFeedback}
				</p>
				<p class="mt-2 font-mono text-xs text-text-muted">
					Inbox items
				</p>
			</div>
		</section>

		<!-- Tabs -->
		<div class="flex items-center gap-2 border-b border-accent-track mb-6">
			<a
				href="/admin?tab=feedback"
				class="px-5 py-3 font-display text-lg tracking-widest uppercase transition-colors border border-b-0 {data.tab === 'feedback'
					? 'bg-surface border-accent-track border-t-4 border-t-accent-primary text-text-primary'
					: 'bg-transparent border-transparent text-text-muted hover:text-text-primary'}"
			>
				Feedback ({data.feedbackTotal})
			</a>
			<a
				href="/admin?tab=users"
				class="px-5 py-3 font-display text-lg tracking-widest uppercase transition-colors border border-b-0 {data.tab === 'users'
					? 'bg-surface border-accent-track border-t-4 border-t-accent-primary text-text-primary'
					: 'bg-transparent border-transparent text-text-muted hover:text-text-primary'}"
			>
				Users ({data.usersTotal})
			</a>
		</div>

		<!-- Feedback Tab -->
		{#if data.tab === 'feedback'}
			<div class="flex flex-wrap items-center gap-2 mb-6">
				{#each categories as cat}
					<a
						href="/admin?tab=feedback&category={cat.value}"
						class="px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider border transition-colors {data.category === cat.value
							? 'bg-accent-primary text-white border-accent-primary'
							: 'bg-surface text-text-secondary border-accent-track hover:border-accent-primary hover:text-text-primary'}"
					>
						{cat.label}
					</a>
				{/each}
			</div>

			{#if data.feedback.length === 0}
				<div
					class="bg-surface border border-accent-track p-10 text-center"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="font-body text-text-secondary">No feedback entries match this filter.</p>
				</div>
			{:else}
				<div
					class="bg-surface border border-accent-track divide-y divide-accent-track"
					style="box-shadow: var(--shadow-elevated);"
				>
					{#each data.feedback as item (item.id)}
						<div class="p-5 space-y-3">
							<div class="flex flex-wrap items-center justify-between gap-3">
								<div class="flex flex-wrap items-center gap-2.5">
									<span class="font-mono text-xs uppercase tracking-wider px-2 py-0.5 border border-accent-track bg-surface-elevated text-accent-primary">
										{item.category}
									</span>
									<span class="font-mono text-xs text-text-muted">
										{formatDate(item.createdAt)}
									</span>
									{#if item.userEmail || item.email}
										<span class="font-mono text-xs text-text-secondary">
											{item.userEmail || item.email}
										</span>
									{:else}
										<span class="font-mono text-xs text-text-muted">
											Guest ({item.guestId ? item.guestId.slice(0, 8) : 'anon'})
										</span>
									{/if}
								</div>

								<div class="flex items-center gap-2">
									{#if confirmingDeleteId === item.id}
										<form method="POST" action="?/deleteFeedback" use:enhance class="flex items-center gap-2">
											<input type="hidden" name="feedbackId" value={item.id} />
											<button
												type="submit"
												class="px-3 py-1 bg-error text-white font-mono text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
											>
												Confirm
											</button>
											<button
												type="button"
												onclick={() => (confirmingDeleteId = null)}
												class="px-3 py-1 bg-surface-elevated border border-accent-track text-text-secondary font-mono text-xs uppercase tracking-wider hover:text-text-primary"
											>
												Cancel
											</button>
										</form>
									{:else}
										<button
											type="button"
											onclick={() => (confirmingDeleteId = item.id)}
											class="p-1.5 text-text-muted hover:text-error transition-colors"
											aria-label="Delete feedback"
											title="Delete feedback"
										>
											<Trash weight="duotone" size={18} />
										</button>
									{/if}
								</div>
							</div>

							<p class="font-body text-[1rem] text-text-primary whitespace-pre-wrap leading-relaxed">
								{item.message}
							</p>

							{#if item.pageUrl}
								<p class="font-mono text-xs text-text-muted truncate">
									Page: {item.pageUrl}
								</p>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		{:else}
			<!-- Users Tab -->
			<form method="GET" action="/admin" class="flex gap-2 mb-6">
				<input type="hidden" name="tab" value="users" />
				<div class="relative flex-1">
					<MagnifyingGlass
						weight="duotone"
						size={18}
						class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
					/>
					<input
						type="search"
						name="q"
						bind:value={searchValue}
						placeholder="Search by email, name, or username..."
						class="w-full bg-inset text-text-primary border-2 border-accent-track pl-10 pr-4 py-2.5 font-body text-sm focus:border-accent-primary focus:outline-none"
					/>
				</div>
				<button
					type="submit"
					class="px-5 py-2.5 bg-accent-primary hover:bg-accent-primary-light text-white font-display tracking-widest uppercase text-sm transition-colors"
				>
					Search
				</button>
			</form>

			{#if data.users.length === 0}
				<div
					class="bg-surface border border-accent-track p-10 text-center"
					style="box-shadow: var(--shadow-elevated);"
				>
					<p class="font-body text-text-secondary">No users match your search.</p>
				</div>
			{:else}
				<div
					class="bg-surface border border-accent-track divide-y divide-accent-track"
					style="box-shadow: var(--shadow-elevated);"
				>
					{#each data.users as account (account.id)}
						{@const isSelf = account.id === data.user.id}
						<div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
							<div class="min-w-0 space-y-1">
								<div class="flex flex-wrap items-center gap-2">
									<p class="font-title text-text-primary truncate">
										{account.name || account.username || account.email}
									</p>
									<span
										class="font-mono text-xs uppercase tracking-wider px-2 py-0.5 border {account.role === 'admin'
											? 'border-accent-primary text-accent-primary bg-accent-primary/10'
											: 'border-accent-track text-text-muted bg-surface-elevated'}"
									>
										{account.role}
									</span>
									{#if account.banned}
										<span class="font-mono text-xs uppercase tracking-wider px-2 py-0.5 border border-error text-error bg-error/10">
											banned
										</span>
									{/if}
									{#if isSelf}
										<span class="font-mono text-xs text-text-muted">(you)</span>
									{/if}
								</div>
								<p class="font-mono text-xs text-text-secondary truncate">
									{account.email} · {account.completedPractices} practices · joined {formatDate(account.createdAt)}
								</p>
							</div>

							<div class="flex items-center gap-2 shrink-0">
								<form method="POST" action="?/setRole" use:enhance>
									<input type="hidden" name="userId" value={account.id} />
									<input
										type="hidden"
										name="role"
										value={account.role === 'admin' ? 'user' : 'admin'}
									/>
									<button
										type="submit"
										disabled={isSelf}
										class="px-3 py-1.5 border border-accent-track bg-surface-elevated hover:border-accent-primary text-xs font-mono uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
									>
										{account.role === 'admin' ? 'Make user' : 'Make admin'}
									</button>
								</form>

								<form method="POST" action="?/toggleBan" use:enhance>
									<input type="hidden" name="userId" value={account.id} />
									<input type="hidden" name="banned" value={account.banned ? 'false' : 'true'} />
									<button
										type="submit"
										disabled={isSelf}
										class="inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-mono uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed {account.banned
											? 'border-success text-success hover:bg-success/10'
											: 'border-accent-track text-text-secondary hover:border-error hover:text-error'}"
									>
										<Prohibit weight="duotone" size={14} />
										<span>{account.banned ? 'Unban' : 'Ban'}</span>
									</button>
								</form>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		{/if}

		<!-- Pagination -->
		{#if data.pagination.totalPages > 1}
			<div class="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-accent-track">
				{#if data.pagination.hasPrev}
					<a
						href={pageHref(data.pagination.page - 1)}
						class="flex items-center gap-1.5 px-4 py-2 bg-surface border border-accent-track hover:border-accent-primary hover:bg-surface-elevated transition-colors font-body text-sm text-text-secondary hover:text-text-primary"
					>
						<CaretLeft weight="bold" size={14} />
						<span>Previous</span>
					</a>
				{:else}
					<span class="flex items-center gap-1.5 px-4 py-2 bg-surface/50 border border-accent-track text-text-muted font-body text-sm cursor-not-allowed">
						<CaretLeft weight="bold" size={14} />
						<span>Previous</span>
					</span>
				{/if}

				<span class="font-mono text-sm text-text-muted px-3">
					{data.pagination.page} / {data.pagination.totalPages}
				</span>

				{#if data.pagination.hasNext}
					<a
						href={pageHref(data.pagination.page + 1)}
						class="flex items-center gap-1.5 px-4 py-2 bg-surface border border-accent-track hover:border-accent-primary hover:bg-surface-elevated transition-colors font-body text-sm text-text-secondary hover:text-text-primary"
					>
						<span>Next</span>
						<CaretRight weight="bold" size={14} />
					</a>
				{:else}
					<span class="flex items-center gap-1.5 px-4 py-2 bg-surface/50 border border-accent-track text-text-muted font-body text-sm cursor-not-allowed">
						<span>Next</span>
						<CaretRight weight="bold" size={14} />
					</span>
				{/if}
			</div>
		{/if}
	</main>

	<AppFooter user={data.user} maxWidth="max-w-5xl" />
</div>
