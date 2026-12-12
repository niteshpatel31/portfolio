<script lang="ts">
	import PlatformMark from '#lib/components/PlatformMark.svelte';
	import { getBestContestInfo } from '#lib/cp/ranking';
	import type { PlatformId, PlatformProfile } from '#lib/cp/types';

	interface Props {
		profiles: PlatformProfile[];
	}

	let { profiles }: Props = $props();

	const platformNames: Record<PlatformId, string> = {
		codeforces: 'Codeforces',
		leetcode: 'LeetCode',
		codechef: 'CodeChef',
		atcoder: 'AtCoder'
	};

	const items = $derived(
		profiles.map((profile) => {
			const best = getBestContestInfo(profile);
			const peakLabel =
				profile.peakRating !== null
					? `Peak ${profile.peakRating}`
					: profile.problemsSolved !== null
						? `${profile.problemsSolved.toLocaleString('en-US')} Solved`
						: null;

			return {
				platform: profile.platform,
				name: platformNames[profile.platform],
				available: profile.available,
				rankTitle: profile.rankTitle,
				bestRank: best.rank,
				bestContestName: best.contestName,
				peakLabel,
				globalRank: profile.globalRank,
				profileUrl: profile.profileUrl
			};
		})
	);
</script>

<section class="best-card" aria-labelledby="best-ranks-heading">
	<div class="best-header">
		<h2 id="best-ranks-heading">BEST CONTEST RANKS &amp; HIGHLIGHTS</h2>
	</div>

	<div class="best-grid">
		{#each items as item (item.platform)}
			<div class="best-tile">
				<div class="tile-top">
					<div class="tile-platform">
						<PlatformMark platform={item.platform} />
						<span class="tile-name">{item.name}</span>
					</div>
					{#if item.peakLabel}
						<span class="tile-peak mono tnum">{item.peakLabel}</span>
					{/if}
				</div>

				<div class="tile-main">
					{#if !item.available}
						<p class="tile-rank muted">Unavailable</p>
					{:else if item.bestRank !== null}
						<p class="tile-rank mono tnum">
							Best Contest Rank #{item.bestRank.toLocaleString('en-US')}
						</p>
						{#if item.bestContestName}
							<p class="tile-contest" title={item.bestContestName}>{item.bestContestName}</p>
						{/if}
					{:else if item.globalRank !== null}
						<p class="tile-rank mono tnum">
							Global Rank #{item.globalRank.toLocaleString('en-US')}
						</p>
					{:else}
						<p class="tile-rank muted">No rated contests yet</p>
					{/if}
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.best-card {
		background-color: var(--surface);
		backdrop-filter: blur(8px);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		overflow: hidden;
	}

	.best-header {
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

	.best-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1px;
		background-color: var(--divider-subtle);
	}

	.best-tile {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 15px 18px;
		background-color: var(--surface);
		min-width: 0;
	}

	.tile-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.tile-platform {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.tile-name {
		font-size: 18px;
		font-weight: 600;
		color: var(--wheat);
		white-space: nowrap;
	}

	.tile-peak {
		font-size: 14.5px;
		color: var(--amber);
		white-space: nowrap;
	}

	.tile-main {
		min-width: 0;
	}

	.tile-rank {
		margin: 0;
		font-size: 17.5px;
		font-weight: 600;
		color: var(--yellow);
	}

	.tile-rank.muted {
		color: var(--muted);
		font-weight: 400;
	}

	.tile-contest {
		margin: 4px 0 0;
		font-size: 15.5px;
		line-height: 1.4;
		color: var(--muted-2);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	@media (max-width: 1120px) {
		.best-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 599px) {
		.best-grid {
			grid-template-columns: 1fr;
		}

		.tile-name {
			font-size: 17px;
		}

		.tile-rank {
			font-size: 16px;
		}

		.tile-contest {
			font-size: 14.5px;
			white-space: normal;
		}
	}
</style>
