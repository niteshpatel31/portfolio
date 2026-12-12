<script lang="ts">
	import TechPill from '#lib/components/TechPill.svelte';
	import { aboutMetrics, contact, identity, technologyStack } from '#lib/data/portfolio';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const derivedMetrics = $derived.by(() => {
		if (aboutMetrics.length > 0) {
			return aboutMetrics.map((m) => `${m.label}: ${m.value}`);
		}

		const items: string[] = [];
		const cf = data.cp.profiles.find((p) => p.platform === 'codeforces' && p.available);
		const lc = data.cp.profiles.find((p) => p.platform === 'leetcode' && p.available);
		const ac = data.cp.profiles.find((p) => p.platform === 'atcoder' && p.available);

		if (cf?.peakRating !== null && cf?.peakRating !== undefined) {
			items.push(`Peak ${cf.peakRating} Codeforces`);
		}
		if (data.cp.aggregate.peakGlobalRank !== null) {
			items.push(`#${data.cp.aggregate.peakGlobalRank} Global Rank`);
		}
		if (lc?.problemsSolved !== null && lc?.problemsSolved !== undefined) {
			items.push(`${lc.problemsSolved.toLocaleString('en-US')} LeetCode Solved`);
		}
		if (data.cp.aggregate.contestsParticipated !== null) {
			items.push(`${data.cp.aggregate.contestsParticipated} Platform Contests`);
		}
		if (ac?.peakRating !== null && ac?.peakRating !== undefined) {
			items.push(`Peak ${ac.peakRating} AtCoder`);
		}
		return items;
	});
</script>

<svelte:head>
	<title>{identity.displayName} — [About]</title>
</svelte:head>

<section class="about-section" aria-labelledby="hero-heading">
	<div class="hero-copy">
		<h1 id="hero-heading" class="headline">{identity.headline}</h1>
		{#if identity.subheading}
			<p class="subheading">{identity.subheading}</p>
		{/if}
		{#if identity.bio}
			<p class="bio">{identity.bio}</p>
		{/if}

		<div class="cta-row">
			<a class="btn-primary" href="/projects">
				<span>View Projects</span>
				<span aria-hidden="true">→</span>
			</a>
			<a class="btn-secondary" href={contact.resumePdf} download>
				<span>Download Resume (PDF)</span>
				<span aria-hidden="true">↓</span>
			</a>
		</div>
	</div>

	{#if derivedMetrics.length > 0}
		<hr class="divider" />
		<p class="metrics-row mono tnum" aria-label="Verified competitive programming metrics">
			{#each derivedMetrics as metric, idx}
				{#if idx > 0}
					<span class="dot" aria-hidden="true">•</span>
				{/if}
				<span>{metric}</span>
			{/each}
		</p>
	{/if}

	{#if technologyStack.length > 0}
		<hr class="divider" />
		<div class="stack-row" aria-label="Technology stack">
			{#each technologyStack as tech}
				<TechPill label={tech} />
			{/each}
		</div>
	{/if}
</section>

<style>
	.about-section {
		padding-top: 28px;
	}

	.hero-copy {
		max-width: 1320px;
	}

	.headline {
		margin: 0;
		font-size: clamp(34px, 4.3vw, 56px);
		font-weight: 650;
		line-height: 1.1;
		letter-spacing: -0.03em;
		color: var(--wheat);
		white-space: pre-line;
	}

	.subheading {
		margin: 18px 0 0;
		font-size: clamp(19px, 2.2vw, 26px);
		line-height: 1.45;
		letter-spacing: -0.012em;
		color: var(--muted-2);
		max-width: 1080px;
	}

	.bio {
		margin: 14px 0 0;
		font-size: 21px;
		line-height: 1.55;
		color: var(--muted);
		max-width: 1080px;
	}

	.cta-row {
		margin-top: 28px;
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	.btn-primary,
	.btn-secondary {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 11px 20px;
		border-radius: 7px;
		font-size: 20px;
		font-weight: 500;
		transition: opacity 120ms ease, border-color 120ms ease, background-color 120ms ease;
	}

	.btn-primary {
		background-color: var(--surface-raised);
		color: var(--wheat);
		border: 1px solid var(--accent-border);
		font-weight: 600;
	}

	.btn-primary:hover {
		border-color: var(--mint);
		color: var(--mint);
	}

	.btn-secondary {
		background-color: var(--surface);
		color: var(--muted-2);
		border: 1px solid var(--border);
	}

	.btn-secondary:hover {
		border-color: var(--accent-border);
		background-color: var(--surface-raised);
		color: var(--wheat);
	}

	.divider {
		border: 0;
		height: 1px;
		background: linear-gradient(90deg, var(--orange), var(--yellow) 24%, var(--mint) 48%, var(--border) 72%, transparent);
		margin: 34px 0 20px;
	}

	.metrics-row {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		font-size: 19px;
		color: var(--mint);
	}

	.dot {
		color: var(--orange);
		user-select: none;
	}

	.stack-row {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	@media (max-width: 599px) {
		.about-section {
			padding-top: 12px;
		}

		.bio {
			font-size: 18px;
		}

		.btn-primary,
		.btn-secondary {
			font-size: 17px;
			padding: 10px 16px;
		}

		.metrics-row {
			font-size: 16px;
		}

		.divider {
			margin: 24px 0 16px;
		}
	}
</style>
