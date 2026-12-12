<script lang="ts">
	import ProjectCard from '#lib/components/ProjectCard.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import { identity, projects } from '#lib/data/portfolio';
</script>

<svelte:head>
	<title>{identity.displayName} — [Projects]</title>
</svelte:head>

<section aria-label="Projects">
	<SectionHeading
		title="Projects"
		subtitle="Selected software engineering & systems work (placeholder entries)"
	/>

	{#if projects.length === 0}
		<p class="empty-note">No projects configured yet in src/lib/data/portfolio.ts.</p>
	{:else}
		<div class="projects-list">
			{#each projects as project, index}
				<ProjectCard {index} {project} />
			{/each}
		</div>
	{/if}
</section>

<style>
	.projects-list {
		margin-top: 20px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.empty-note {
		margin-top: 20px;
		padding: 14px 16px;
		background-color: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		font-size: 12.5px;
		color: var(--muted);
	}
</style>
