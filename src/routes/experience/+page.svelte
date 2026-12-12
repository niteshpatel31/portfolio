<script lang="ts">
	import ExperienceCard from '#lib/components/ExperienceCard.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import { experiences, identity } from '#lib/data/portfolio';
</script>

<svelte:head>
	<title>{identity.displayName} — [Experience]</title>
</svelte:head>

<section aria-label="Experience">
	<SectionHeading
		title="Experience"
		subtitle="Engineering roles across Infosys (DSE) and internship work"
	/>

	{#if experiences.length === 0}
		<p class="empty-note">No experience entries configured yet in src/lib/data/portfolio.ts.</p>
	{:else}
		<div class="exp-list">
			{#each experiences as entry, index}
				<ExperienceCard {index} {entry} />
			{/each}
		</div>
	{/if}
</section>

<style>
	.exp-list {
		margin-top: 22px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.empty-note {
		margin-top: 20px;
		padding: 16px;
		background-color: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		font-size: 19px;
		color: var(--muted);
	}
</style>
