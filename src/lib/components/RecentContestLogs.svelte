<script lang="ts">
	import type { ContestResult, PlatformId } from '#lib/cp/types';

	interface Props {
		contests: ContestResult[];
		loading?: boolean;
	}

	let { contests, loading = false }: Props = $props();

	const shortPlatform: Record<PlatformId, string> = {
		codeforces: 'CF',
		leetcode: 'LC',
		codechef: 'CC',
		atcoder: 'AC'
	};

	function formatDelta(delta: number | null): string {
		if (delta === null) return '';
		return delta >= 0 ? `+${delta}` : `${delta}`;
	}
</script>

<section class="logs-card" aria-labelledby="recent-logs-heading">
	<div class="logs-header">
		<h2 id="recent-logs-heading">RECENT CONTEST LOGS</h2>
	</div>

	{#if loading}
		<p class="empty-state">Loading recent contest history…</p>
	{:else if contests.length === 0}
		<p class="empty-state">No recent contest records available from active providers.</p>
	{:else}
		<ul class="logs-grid">
			{#each contests as entry}
				<li class="log-item">
					<div class="log-left">
						<span class="log-platform mono">{shortPlatform[entry.platform]}</span>
						<span class="log-name">{entry.contestName}</span>
					</div>
					<div class="log-right mono tnum">
						{#if entry.date}
							<span class="log-date">{entry.date}</span>
						{/if}
						{#if entry.rank !== null}
							<span class="log-rank">Rank #{entry.rank.toLocaleString('en-US')}</span>
						{/if}
						{#if entry.ratingChange !== null}
							<span
								class="log-delta"
								class:positive={entry.ratingChange > 0}
								class:negative={entry.ratingChange < 0}
							>
								({formatDelta(entry.ratingChange)})
							</span>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.logs-card {
		background-color: var(--surface);
		backdrop-filter: blur(8px);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		overflow: hidden;
	}

	.logs-header {
		padding: 13px 18px;
		background-color: var(--surface-raised);
		border-top: 2px solid var(--yellow);
		border-bottom: 1px solid var(--border);
	}

	h2 {
		margin: 0;
		font-size: 17px;
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--wheat);
	}

	.empty-state {
		margin: 0;
		padding: 18px;
		font-size: 19px;
		color: var(--muted);
	}

	.logs-grid {
		list-style: none;
		margin: 0;
		padding: 10px 18px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 6px 32px;
	}

	.log-item {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 0;
		border-bottom: 1px solid var(--divider-subtle);
		min-width: 0;
	}

	.log-item:nth-last-child(-n + 2) {
		border-bottom: none;
	}

	.log-left {
		display: flex;
		align-items: baseline;
		gap: 8px;
		min-width: 0;
	}

	.log-platform {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 1px 7px;
		border-radius: 4px;
		border: 1px solid var(--border);
		background-color: var(--surface-raised);
		font-size: 15px;
		font-weight: 600;
		color: var(--amber);
		flex-shrink: 0;
	}

	.log-name {
		font-size: 19px;
		color: var(--text);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.log-right {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		font-size: 17px;
		color: var(--muted);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.log-rank {
		color: var(--muted-2);
	}

	.log-delta.positive {
		color: var(--positive);
	}

	.log-delta.negative {
		color: var(--negative);
	}

	@media (max-width: 1040px) {
		.logs-grid {
			grid-template-columns: 1fr;
			gap: 0;
		}

		.log-item:nth-last-child(2) {
			border-bottom: 1px solid var(--divider-subtle);
		}

		.log-item:last-child {
			border-bottom: none;
		}
	}

	@media (max-width: 599px) {
		.log-item {
			flex-direction: column;
			align-items: flex-start;
			gap: 4px;
		}

		.log-name {
			font-size: 17px;
			white-space: normal;
		}

		.log-platform,
		.log-right {
			font-size: 15px;
		}
	}
</style>
