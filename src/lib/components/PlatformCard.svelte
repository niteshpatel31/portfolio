<script lang="ts">
	import PlatformMark from '#lib/components/PlatformMark.svelte';
	import { getSortedOfficialBadges, getTopPlatformBadges } from '#lib/cp/badges';
	import { getBestContestInfo } from '#lib/cp/ranking';
	import { getPlatformTier, getRatingTier } from '#lib/cp/tiers';
	import type { PlatformId, PlatformProfile } from '#lib/cp/types';

	interface Props {
		profile: PlatformProfile;
	}

	let { profile }: Props = $props();

	const platformNames: Record<PlatformId, string> = {
		codeforces: 'Codeforces',
		leetcode: 'LeetCode',
		codechef: 'CodeChef',
		atcoder: 'AtCoder'
	};

	const shortPrefix: Record<PlatformId, string> = {
		codeforces: 'cf',
		leetcode: 'lc',
		codechef: 'cc',
		atcoder: 'at'
	};

	const currentTier = $derived(getPlatformTier(profile));
	const peakTier = $derived(
		profile.peakRating !== null
			? getRatingTier(profile.platform, profile.peakRating, null, null)
			: currentTier
	);

	const topBadges = $derived(getTopPlatformBadges(profile, 3));
	const allOfficialBadges = $derived(getSortedOfficialBadges(profile));
	const hiddenOfficialCount = $derived(
		Math.max(0, allOfficialBadges.length - topBadges.filter((b) => allOfficialBadges.some((o) => o.name === b.name)).length)
	);

	const hoverDetails = $derived.by(() => {
		if (!profile.available) {
			return [
				{
					label: 'Status',
					value:
						profile.errorCode === 'unsupported'
							? 'Data temporarily unavailable'
							: 'Unavailable'
				}
			];
		}

		const items: Array<{ label: string; value: string }> = [];

		if (profile.peakRating !== null) {
			items.push({ label: 'Max Rating', value: String(profile.peakRating) });
		}
		if (profile.problemsSolved !== null) {
			items.push({
				label: 'Solved',
				value: profile.problemsSolved.toLocaleString('en-US')
			});
		}
		if (profile.contestsParticipated !== null) {
			items.push({
				label: 'Contests',
				value: String(profile.contestsParticipated)
			});
		}
		if (profile.globalRank !== null) {
			items.push({
				label: 'Global',
				value: `#${profile.globalRank.toLocaleString('en-US')}`
			});
		}
		if (profile.countryRank !== null) {
			items.push({
				label: 'Country',
				value: `#${profile.countryRank.toLocaleString('en-US')}`
			});
		}
		if (profile.percentile !== null) {
			items.push({ label: 'Percentile', value: `Top ${profile.percentile}%` });
		}

		const best = getBestContestInfo(profile);
		if (best.rank !== null) {
			const contestSuffix = best.contestName ? ` (${best.contestName})` : '';
			items.push({
				label: 'Best Rank',
				value: `#${best.rank.toLocaleString('en-US')}${contestSuffix}`
			});
		}

		return items;
	});
</script>

<article
	class="platform-card"
	class:unavailable={!profile.available}
	style:--tier-color={`var(--tier-${currentTier.color})`}
	style:--tier-bg={`var(--tier-${currentTier.color}-bg)`}
	style:--tier-border={`var(--tier-${currentTier.color}-border)`}
	style:--peak-color={`var(--tier-${peakTier.color})`}
>
	<div class="card-top">
		<div class="col-platform">
			<PlatformMark platform={profile.platform} />
			<span class="platform-name">{platformNames[profile.platform]}</span>
		</div>

		<div class="col-badge">
			<span class="rank-badge">
				{#if profile.rankBadgeIconUrl}
					<img class="tier-icon" src={profile.rankBadgeIconUrl} alt="" width="18" height="18" loading="lazy" />
				{/if}
				<span>{currentTier.label}</span>
			</span>
		</div>

		<div class="col-rating mono tnum">
			<span class="mobile-label">Rating</span>
			<span class="rating-pair">
				{#if !profile.available}
					<span class="muted-val">—</span>
				{:else if profile.currentRating !== null}
					<span class="rating-current">{profile.currentRating}</span>
					{#if profile.peakRating !== null}
						<span class="rating-max">
							(Max: <span class="rating-max-val">{profile.peakRating}</span>)
						</span>
					{/if}
				{:else if profile.problemsSolved !== null}
					<span class="muted-val">{profile.problemsSolved.toLocaleString('en-US')} Solved</span>
				{:else}
					<span class="muted-val">Unrated</span>
				{/if}
			</span>
		</div>

		<div class="col-link">
			{#if profile.profileUrl}
				<a
					class="profile-link mono"
					href={profile.profileUrl}
					target="_blank"
					rel="noopener noreferrer"
				>
					<span>{shortPrefix[profile.platform]}/{profile.handle}</span>
					<span aria-hidden="true">↗</span>
				</a>
			{/if}
		</div>
	</div>

	{#if topBadges.length > 0}
		<div class="badges-strip" aria-label="Top platform badges">
			{#each topBadges as badge}
				<span class="platform-badge" title={badge.description ?? badge.name}>
					{#if badge.iconUrl}
						<img class="badge-icon" src={badge.iconUrl} alt="" width="18" height="18" loading="lazy" />
					{/if}
					<span>{badge.name}</span>
				</span>
			{/each}
			{#if hiddenOfficialCount > 0}
				<span class="more-chip mono">+{hiddenOfficialCount} more</span>
			{/if}
		</div>
	{/if}

	{#if hoverDetails.length > 0 || allOfficialBadges.length > 0}
		<div class="extra-wrap">
			<div class="extra-inner">
				<div class="extra-content">
					{#if hoverDetails.length > 0}
						<div class="extra-badges mono tnum" aria-label="Full platform stats">
							{#each hoverDetails as item}
								<span class="info-badge">
									<span class="info-label">{item.label}</span>
									<span class="info-value">{item.value}</span>
								</span>
							{/each}
						</div>
					{/if}

					{#if allOfficialBadges.length > 0}
						<div class="all-badges-row" aria-label="All earned platform badges">
							<span class="all-badges-label mono">All Badges:</span>
							{#each allOfficialBadges as badge}
								<span class="platform-badge" title={badge.description ?? badge.name}>
									{#if badge.iconUrl}
										<img class="badge-icon" src={badge.iconUrl} alt="" width="18" height="18" loading="lazy" />
									{/if}
									<span>{badge.name}</span>
									{#if badge.description}
										<span class="badge-desc mono">• {badge.description}</span>
									{/if}
								</span>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</div>
	{/if}
</article>

<style>
	.platform-card {
		display: flex;
		flex-direction: column;
		padding: 15px 18px;
		background-color: var(--surface);
		backdrop-filter: blur(8px);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		transition: border-color 150ms ease, background-color 150ms ease;
	}

	.platform-card:hover,
	.platform-card:focus-within {
		background-color: var(--surface-hover);
		border-color: var(--accent-border);
	}

	.card-top {
		display: grid;
		grid-template-columns: 200px 140px minmax(200px, 1fr) auto;
		align-items: center;
		gap: 16px;
	}

	.col-platform {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}

	.platform-name {
		font-size: 22px;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: var(--wheat);
		white-space: nowrap;
	}

	.col-badge {
		display: flex;
		align-items: center;
	}

	.rank-badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 3px 11px;
		border: 1px solid var(--tier-border);
		border-radius: 6px;
		background-color: var(--tier-bg);
		color: var(--tier-color);
		font-size: 17px;
		font-weight: 600;
		line-height: 1.4;
		white-space: nowrap;
	}

	.tier-icon {
		width: 18px;
		height: 18px;
		object-fit: contain;
		flex-shrink: 0;
	}

	.col-rating {
		font-size: 19px;
		white-space: nowrap;
	}

	.rating-pair {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		flex-wrap: wrap;
	}

	.rating-current {
		font-weight: 650;
		color: var(--tier-color);
	}

	.rating-max {
		font-size: 16.5px;
		color: var(--muted);
	}

	.rating-max-val {
		font-weight: 600;
		color: var(--peak-color);
	}

	.muted-val {
		color: var(--muted-2);
	}

	.col-link {
		justify-self: end;
	}

	.profile-link {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-size: 18px;
		color: var(--muted-2);
		white-space: nowrap;
		transition: color 120ms ease;
	}

	.profile-link:hover {
		color: var(--yellow);
	}

	.mobile-label {
		display: none;
	}

	.badges-strip {
		margin-top: 11px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.platform-badge {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 4px 10px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background-color: var(--surface-raised);
		color: var(--text);
		font-size: 14.5px;
		line-height: 1.3;
	}

	.more-chip {
		padding: 3px 8px;
		border: 1px dashed var(--accent-border);
		border-radius: 6px;
		color: var(--yellow);
		font-size: 13.5px;
	}

	.badge-icon {
		width: 18px;
		height: 18px;
		object-fit: contain;
		flex-shrink: 0;
	}

	.badge-desc {
		font-size: 13px;
		color: var(--muted);
	}

	.extra-wrap {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		margin-top: 0;
		transition: grid-template-rows 210ms ease, opacity 170ms ease, margin-top 210ms ease;
	}

	.platform-card:hover .extra-wrap,
	.platform-card:focus-within .extra-wrap {
		grid-template-rows: 1fr;
		opacity: 1;
		margin-top: 12px;
	}

	.extra-inner {
		overflow: hidden;
		min-height: 0;
	}

	.extra-content {
		padding-top: 12px;
		border-top: 1px solid var(--divider-subtle);
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.extra-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.all-badges-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.all-badges-label {
		font-size: 13.5px;
		color: var(--amber);
		font-weight: 600;
	}

	.info-badge {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 4px 10px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background-color: var(--surface-raised);
		font-size: 15px;
		line-height: 1.35;
	}

	.info-label {
		color: var(--muted);
	}

	.info-value {
		color: var(--wheat);
		font-weight: 500;
	}

	@media (hover: none) {
		.extra-wrap {
			grid-template-rows: 1fr;
			opacity: 1;
			margin-top: 12px;
		}
	}

	@media (max-width: 960px) {
		.card-top {
			grid-template-columns: 1fr auto;
			gap: 10px 14px;
		}

		.col-platform {
			grid-column: 1;
		}

		.col-link {
			grid-column: 2;
			grid-row: 1;
		}

		.col-badge {
			grid-column: 1;
		}

		.col-rating {
			grid-column: 2;
			justify-self: end;
		}
	}

	@media (max-width: 599px) {
		.platform-card {
			padding: 15px;
		}

		.card-top {
			grid-template-columns: 1fr;
			gap: 10px;
		}

		.platform-name {
			font-size: 19px;
		}

		.rank-badge {
			font-size: 15px;
		}

		.col-rating {
			font-size: 17px;
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			width: 100%;
			gap: 12px;
		}

		.rating-max {
			font-size: 15px;
		}

		.profile-link {
			font-size: 16px;
		}

		.col-platform,
		.col-badge,
		.col-rating,
		.col-link {
			grid-column: 1;
			grid-row: auto;
			justify-self: start;
		}

		.mobile-label {
			display: inline;
			font-family: var(--font-sans);
			font-size: 15px;
			color: var(--muted);
			flex-shrink: 0;
		}

		.platform-badge,
		.info-badge {
			font-size: 13.5px;
		}
	}
</style>
