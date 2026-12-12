<script lang="ts">
	import BestAchievementsCard from '#lib/components/BestAchievementsCard.svelte';
	import PlatformCard from '#lib/components/PlatformCard.svelte';
	import RecentContestLogs from '#lib/components/RecentContestLogs.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import {
		CP_SORT_OPTIONS,
		shufflePlatforms,
		sortProfiles,
		type CpSortMode
	} from '#lib/cp/ranking';
	import type { CompetitiveProgrammingResponse, ContestResult, PlatformId } from '#lib/cp/types';
	import { identity } from '#lib/data/portfolio';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let cpOverride = $state<CompetitiveProgrammingResponse | null>(null);
	let refreshing = $state(false);
	let refreshError = $state<string | null>(null);
	let sortMode = $state<CpSortMode>('rating');
	let sortMenuOpen = $state(false);
	let sortMenuEl = $state<HTMLDivElement | null>(null);
	let shuffledOrder = $state<PlatformId[] | null>(null);

	const cp = $derived(cpOverride ?? data.cp);

	const reducedMotion = $derived(
		typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);

	const activeSortLabel = $derived(
		CP_SORT_OPTIONS.find((opt) => opt.value === sortMode)?.label ?? 'Default Order'
	);

	const displayedProfiles = $derived.by(() => {
		if (shuffledOrder) {
			const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
			return [...cp.profiles].sort(
				(a, b) => (orderMap.get(a.platform) ?? 99) - (orderMap.get(b.platform) ?? 99)
			);
		}
		return sortProfiles(cp.profiles, sortMode);
	});

	const aggregateSummary = $derived.by(() => {
		const parts: string[] = [];
		if (cp.aggregate.contestsParticipated !== null) {
			parts.push(`${cp.aggregate.contestsParticipated} Platform Contest Participations`);
		}
		if (cp.aggregate.peakGlobalRank !== null) {
			parts.push(`Peak Global Rank #${cp.aggregate.peakGlobalRank.toLocaleString('en-US')}`);
		}
		if (cp.aggregate.problemsSolved !== null) {
			parts.push(`${cp.aggregate.problemsSolved.toLocaleString('en-US')} Platform Solves`);
		}
		return parts.length > 0 ? parts.join(' • ') : 'Public profile snapshots across configured judges';
	});

	const recentContests = $derived.by(() => {
		const all: ContestResult[] = cp.profiles
			.filter((p) => p.available)
			.flatMap((p) => p.recentContests);

		return all
			.sort((a, b) => {
				const da = a.date ? Date.parse(a.date) : 0;
				const db = b.date ? Date.parse(b.date) : 0;
				return db - da;
			})
			.slice(0, 8);
	});

	function formatFetchedAt(iso: string | null): string {
		if (!iso) return 'Not yet fetched';
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return 'Unknown update time';
		return d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
	}

	function selectSortMode(mode: CpSortMode) {
		sortMode = mode;
		sortMenuOpen = false;
	}

	function handleWindowClick(event: MouseEvent) {
		if (!sortMenuOpen || !sortMenuEl) return;
		if (!sortMenuEl.contains(event.target as Node)) {
			sortMenuOpen = false;
		}
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && sortMenuOpen) {
			sortMenuOpen = false;
		}
	}

	async function handleRefresh() {
		if (refreshing) return;
		refreshing = true;
		refreshError = null;
		sortMenuOpen = false;

		shuffledOrder = shufflePlatforms(displayedProfiles.map((p) => p.platform));
		const stopShuffleTimer = setTimeout(() => {
			shuffledOrder = null;
		}, 320);

		try {
			const res = await fetch('/api/competitive-programming?refresh=1');
			if (!res.ok) {
				refreshError = 'Refresh failed; showing previous snapshot.';
				return;
			}
			const next = (await res.json()) as CompetitiveProgrammingResponse;
			cpOverride = next;
			if (sortMode === 'default') {
				sortMode = 'rating';
			}
			if (next.refreshStatus?.attempted && next.refreshStatus.updatedCount === 0) {
				refreshError = 'Live refresh failed (judges unreachable); showing previous snapshot.';
			} else if (next.refreshStatus && next.refreshStatus.failedPlatforms.length > 0) {
				refreshError = `Refreshed live data; kept cached snapshot for ${next.refreshStatus.failedPlatforms.join(', ')}.`;
			}
		} catch {
			refreshError = 'Network error while refreshing.';
		} finally {
			clearTimeout(stopShuffleTimer);
			shuffledOrder = null;
			if (sortMode === 'default') {
				sortMode = 'rating';
			}
			refreshing = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<svelte:head>
	<title>{identity.displayName} — [Competitive Programming]</title>
</svelte:head>

<section aria-label="Competitive Programming">
	<SectionHeading title="Competitive Programming" subtitle={aggregateSummary}>
		{#snippet aside()}
			<div class="meta-bar mono">
				<div class="sort-dropdown" bind:this={sortMenuEl}>
					<button
						type="button"
						class="sort-pill"
						class:active={sortMode !== 'default'}
						aria-haspopup="listbox"
						aria-expanded={sortMenuOpen}
						onclick={() => (sortMenuOpen = !sortMenuOpen)}
					>
						<span>Sort: {activeSortLabel}</span>
						<span class="caret" aria-hidden="true">{sortMenuOpen ? '▴' : '▾'}</span>
					</button>

					{#if sortMenuOpen}
						<ul class="sort-menu" role="listbox" aria-label="Sort platforms by">
							{#each CP_SORT_OPTIONS as option}
								<li role="option" aria-selected={sortMode === option.value}>
									<button
										type="button"
										class="sort-option"
										class:selected={sortMode === option.value}
										onclick={() => selectSortMode(option.value)}
									>
										<span>{option.label}</span>
										{#if sortMode === option.value}
											<span class="check" aria-hidden="true">✓</span>
										{/if}
									</button>
								</li>
							{/each}
						</ul>
					{/if}
				</div>

				<span class="updated-label" title={cp.fetchedAt ?? undefined}>
					Updated {formatFetchedAt(cp.fetchedAt)}
				</span>
				<button
					type="button"
					class="refresh-btn"
					onclick={handleRefresh}
					disabled={refreshing}
				>
					{refreshing ? 'Refreshing…' : 'Refresh'}
				</button>
			</div>
		{/snippet}
	</SectionHeading>

	{#if refreshError}
		<p class="refresh-error" role="status">{refreshError}</p>
	{/if}

	<div class="platforms-list">
		{#each displayedProfiles as profile (profile.platform)}
			<div
				class="platform-slot"
				animate:flip={{ duration: reducedMotion ? 0 : 200, easing: cubicOut }}
			>
				<PlatformCard {profile} />
			</div>
		{/each}
	</div>

	<div class="best-wrap">
		<BestAchievementsCard profiles={displayedProfiles} />
	</div>

	<div class="logs-wrap">
		<RecentContestLogs contests={recentContests} loading={refreshing && recentContests.length === 0} />
	</div>
</section>

<style>
	.meta-bar {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px 12px;
		font-size: 17px;
		color: var(--muted);
	}

	.sort-dropdown {
		position: relative;
	}

	.sort-pill {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 4px 11px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background-color: var(--surface);
		color: var(--muted-2);
		font-size: 14.5px;
		cursor: pointer;
		transition: border-color 120ms ease, color 120ms ease;
	}

	.sort-pill.active,
	.sort-pill:hover {
		border-color: var(--accent-border);
		color: var(--yellow);
	}

	.caret {
		color: var(--amber);
		font-size: 12px;
	}

	.sort-menu {
		position: absolute;
		right: 0;
		top: calc(100% + 6px);
		z-index: 30;
		min-width: 230px;
		margin: 0;
		padding: 6px;
		list-style: none;
		background-color: var(--surface-solid);
		border: 1px solid var(--accent-border);
		border-radius: 8px;
		box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28);
	}

	.sort-option {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 7px 10px;
		border: 0;
		border-radius: 5px;
		background: transparent;
		color: var(--muted-2);
		font-size: 14.5px;
		text-align: left;
		cursor: pointer;
		transition: background-color 120ms ease, color 120ms ease;
	}

	.sort-option:hover {
		background-color: var(--surface-raised);
		color: var(--wheat);
	}

	.sort-option.selected {
		background-color: var(--surface-raised);
		color: var(--yellow);
		font-weight: 600;
	}

	.check {
		color: var(--yellow);
	}

	.refresh-btn {
		padding: 5px 12px;
		background-color: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
		color: var(--wheat);
		font-size: 17px;
		cursor: pointer;
		transition: border-color 120ms ease, color 120ms ease;
	}

	.refresh-btn:hover:not(:disabled) {
		border-color: var(--accent-border);
		color: var(--yellow);
	}

	.refresh-btn:disabled {
		opacity: 0.6;
		cursor: wait;
	}

	.refresh-error {
		margin: 12px 0 0;
		font-size: 18px;
		color: var(--amber);
	}

	.platforms-list {
		margin-top: 22px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.platform-slot {
		min-width: 0;
	}

	.best-wrap,
	.logs-wrap {
		margin-top: 16px;
	}

	@media (max-width: 599px) {
		.meta-bar,
		.refresh-btn {
			font-size: 14px;
		}

		.sort-pill,
		.sort-option {
			font-size: 13px;
		}

		.sort-menu {
			left: 0;
			right: auto;
		}
	}
</style>
