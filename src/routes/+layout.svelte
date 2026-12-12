<script lang="ts">
	import '@fontsource-variable/inter';
	import '@fontsource-variable/jetbrains-mono';
	import { page } from '$app/state';
	import { cubicOut } from 'svelte/easing';
	import { fade, fly } from 'svelte/transition';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { identity } from '#lib/data/portfolio';
	import '#lib/styles/tokens.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const reducedMotion = $derived(
		typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
</script>

<svelte:head>
	<link rel="icon" type="image/jpeg" href="/assets/profile.jpg" />
	<title>{identity.displayName} — [About]</title>
</svelte:head>

<div class="app-shell">
	<SiteHeader />
	<main class="page-main">
		<div class="shell">
			<div class="transition-stage">
				{#key page.url.pathname}
					<div
						class="page-layer"
						in:fly={{ y: reducedMotion ? 0 : 10, duration: reducedMotion ? 0 : 220, delay: reducedMotion ? 0 : 40, easing: cubicOut }}
						out:fade={{ duration: reducedMotion ? 0 : 110 }}
					>
						{@render children()}
					</div>
				{/key}
			</div>
		</div>
	</main>
</div>

<style>
	.app-shell {
		position: relative;
		isolation: isolate;
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		background-color: var(--bg);
		background-image:
			radial-gradient(var(--pattern-dot) 1px, transparent 1px),
			var(--bg-scrim);
		background-size: 28px 28px, 100% 100%;
		background-position: 0 0, 0 0;
	}

	.app-shell::before {
		content: '';
		position: fixed;
		inset: 0;
		z-index: -1;
		background-image: url('/assets/bg.jpg');
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		pointer-events: none;
		transition: filter 200ms ease, opacity 200ms ease;
	}

	:global(:root[data-theme='light']) .app-shell::before {
		filter: invert(0.92) contrast(1.12) brightness(1.02);
		opacity: 0.62;
	}

	.page-main {
		flex: 1;
		padding-top: 32px;
		padding-bottom: 56px;
	}

	.transition-stage {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.page-layer {
		grid-area: 1 / 1;
		min-width: 0;
	}

	@media (max-width: 599px) {
		.page-main {
			padding-top: 24px;
			padding-bottom: 40px;
		}
	}
</style>
