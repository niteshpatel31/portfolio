<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		subtitle?: string;
		aside?: Snippet;
	}

	let { title, subtitle, aside }: Props = $props();
</script>

<div class="section-heading">
	<div class="heading-main">
		<h1>{title}</h1>
		{#if subtitle}
			<p class="subtitle">{subtitle}</p>
		{/if}
	</div>
	{#if aside}
		<div class="heading-aside">
			{@render aside()}
		</div>
	{/if}
</div>

<style>
	.section-heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
	}

	.heading-main {
		min-width: 0;
	}

	h1 {
		margin: 0;
		font-size: clamp(30px, 3.2vw, 38px);
		font-weight: 650;
		letter-spacing: -0.025em;
		line-height: 1.18;
		color: var(--wheat);
		padding-left: 14px;
		border-left: 3px solid transparent;
		border-image: var(--warm-stripe-v) 1;
	}

	.subtitle {
		margin: 8px 0 0;
		font-size: 20px;
		line-height: 1.45;
		color: var(--muted);
	}

	@media (max-width: 599px) {
		.subtitle {
			font-size: 17px;
		}
	}

	.heading-aside {
		max-width: 100%;
		min-width: 0;
	}
</style>
