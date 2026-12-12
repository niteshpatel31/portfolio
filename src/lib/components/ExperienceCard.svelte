<script lang="ts">
	import TechPill from '#lib/components/TechPill.svelte';
	import type { ExperienceEntry } from '#lib/data/portfolio';

	interface Props {
		index: number;
		entry: ExperienceEntry;
	}

	let { index, entry }: Props = $props();
	const ordinal = $derived(String(index + 1).padStart(2, '0'));
</script>

<article class="exp-card">
	<div class="exp-header">
		<div class="exp-heading">
			<h2 class="exp-title">
				<span class="ordinal mono">{ordinal} /</span>
				<span>{entry.role}</span>
			</h2>
			<p class="exp-company">{entry.company}</p>
		</div>

		<div class="exp-meta mono">
			<span class="period-badge">{entry.period}</span>
			{#if entry.location}
				<span class="location">{entry.location}</span>
			{/if}
		</div>
	</div>

	<p class="exp-summary">{entry.summary}</p>

	{#if entry.highlights.length > 0}
		<ul class="exp-highlights">
			{#each entry.highlights as item}
				<li>{item}</li>
			{/each}
		</ul>
	{/if}

	{#if entry.technologies.length > 0}
		<div class="tech-row" aria-label="Skills and tools">
			{#each entry.technologies as tech}
				<TechPill label={tech} />
			{/each}
		</div>
	{/if}
</article>

<style>
	.exp-card {
		padding: 20px 24px;
		background-color: var(--surface);
		backdrop-filter: blur(8px);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		transition: border-color 150ms ease, background-color 150ms ease;
	}

	.exp-card:hover {
		background-color: var(--surface-hover);
		border-color: var(--accent-border);
	}

	.exp-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}

	.exp-heading {
		min-width: 0;
	}

	.exp-title {
		margin: 0;
		font-size: 22px;
		font-weight: 600;
		letter-spacing: -0.015em;
		line-height: 1.3;
		color: var(--wheat);
		display: flex;
		align-items: baseline;
		gap: 8px;
		flex-wrap: wrap;
	}

	.ordinal {
		color: var(--orange);
		font-size: 20px;
		font-weight: 500;
	}

	.exp-company {
		margin: 4px 0 0;
		font-size: 19px;
		font-weight: 500;
		color: var(--yellow);
	}

	.exp-meta {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 4px;
		flex-shrink: 0;
	}

	.period-badge {
		display: inline-flex;
		align-items: center;
		padding: 3px 10px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background-color: var(--surface-raised);
		color: var(--wheat);
		font-size: 16px;
	}

	.location {
		font-size: 15px;
		color: var(--muted);
	}

	.exp-summary {
		margin: 12px 0 0;
		font-size: 19.5px;
		line-height: 1.5;
		color: var(--muted-2);
	}

	.exp-highlights {
		margin: 12px 0 0;
		padding-left: 22px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-size: 18.5px;
		line-height: 1.5;
		color: var(--muted);
	}

	.exp-highlights li::marker {
		color: var(--orange);
	}

	.tech-row {
		margin-top: 16px;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	@media (max-width: 699px) {
		.exp-card {
			padding: 16px;
		}

		.exp-title {
			font-size: 19px;
		}

		.exp-company {
			font-size: 17px;
		}

		.exp-meta {
			align-items: flex-start;
		}

		.exp-summary,
		.exp-highlights {
			font-size: 17px;
		}
	}
</style>
