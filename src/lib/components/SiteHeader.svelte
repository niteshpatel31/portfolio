<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { contact, identity } from '#lib/data/portfolio';

	let theme = $state<'dark' | 'light'>('dark');

	onMount(() => {
		const current = document.documentElement.dataset.theme;
		if (current === 'light' || current === 'dark') {
			theme = current;
		}
	});

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem('theme', theme);
		} catch {}
	}

	const navItems = [
		{ label: 'About', href: '/' },
		{ label: 'Experience', href: '/experience' },
		{ label: 'Projects', href: '/projects' },
		{ label: 'Competitive Programming', href: '/competitive-programming' },
		{ label: 'Contact', href: '/contact' }
	];

	function isActive(href: string, pathname: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname === href || pathname.startsWith(`${href}/`);
	}
</script>

<header class="site-header">
	<div class="shell header-inner">
		<a class="brand" href="/">{identity.displayName}</a>

		<nav class="primary-nav" aria-label="Primary">
			{#each navItems as item, idx}
				{#if idx > 0}
					<span class="sep" aria-hidden="true">•</span>
				{/if}
				{@const active = isActive(item.href, page.url.pathname)}
				<a
					href={item.href}
					class="nav-link"
					class:active
					aria-current={active ? 'page' : undefined}
				>
					{#if active}<span class="bracket mono" aria-hidden="true">[</span>{/if}{item.label}{#if active}<span class="bracket mono" aria-hidden="true">]</span>{/if}
				</a>
			{/each}
		</nav>

		<div class="header-actions">
			<button
				type="button"
				class="theme-toggle"
				onclick={toggleTheme}
				aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
				title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
			>
				{#if theme === 'dark'}
					<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<circle cx="12" cy="12" r="4" />
						<path d="M12 2v2" />
						<path d="M12 20v2" />
						<path d="m4.93 4.93 1.41 1.41" />
						<path d="m17.66 17.66 1.41 1.41" />
						<path d="M2 12h2" />
						<path d="M20 12h2" />
						<path d="m6.34 17.66-1.41 1.41" />
						<path d="m19.07 4.93-1.41 1.41" />
					</svg>
				{:else}
					<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
					</svg>
				{/if}
			</button>

			<a class="resume-control" href={contact.resumePdf} download>
				<span>Resume</span>
				<span aria-hidden="true">↓</span>
			</a>
		</div>
	</div>
</header>

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 20;
		background-color: var(--bg-header);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--border);
		transition: border-color 180ms ease;
	}

	.header-inner {
		max-width: none;
		width: 100%;
		padding-inline: clamp(20px, 3vw, 48px);
		min-height: 78px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
	}

	.brand {
		font-size: 22px;
		font-weight: 650;
		letter-spacing: -0.025em;
		color: var(--text);
		white-space: nowrap;
		flex-shrink: 0;
		transition: color 120ms ease;
	}

	.brand:hover {
		color: var(--wheat);
	}

	.primary-nav {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		min-width: 0;
	}

	.sep {
		color: var(--dot);
		font-size: 14px;
		user-select: none;
	}

	.nav-link {
		position: relative;
		font-size: 19px;
		color: var(--muted);
		padding-block: 6px;
		white-space: nowrap;
		transition: color 120ms ease;
	}

	.nav-link:hover {
		color: var(--wheat);
	}

	.nav-link.active {
		color: var(--wheat);
		font-weight: 500;
	}

	.bracket {
		color: var(--orange);
		font-weight: 500;
	}

	.nav-link.active::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: -2px;
		height: 2px;
		background: var(--warm-gradient);
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
	}

	.theme-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 42px;
		height: 42px;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 7px;
		background-color: var(--surface);
		color: var(--wheat);
		cursor: pointer;
		transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
	}

	.theme-toggle:hover {
		border-color: var(--accent-border);
		background-color: var(--surface-raised);
		color: var(--yellow);
	}

	.theme-icon {
		width: 19px;
		height: 19px;
	}

	.resume-control {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 8px 16px;
		border: 1px solid var(--border);
		border-radius: 7px;
		background-color: var(--surface);
		color: var(--text);
		font-size: 18px;
		font-weight: 500;
		white-space: nowrap;
		flex-shrink: 0;
		transition: border-color 150ms ease, background-color 150ms ease;
	}

	.resume-control:hover {
		border-color: var(--accent-border);
		background-color: var(--surface-raised);
		color: var(--wheat);
	}

	@media (max-width: 1220px) {
		.header-inner {
			flex-wrap: wrap;
			padding-block: 12px;
			row-gap: 10px;
		}

		.brand {
			order: 1;
			font-size: 20px;
		}

		.header-actions {
			order: 2;
		}

		.theme-toggle {
			width: 36px;
			height: 36px;
		}

		.theme-icon {
			width: 17px;
			height: 17px;
		}

		.resume-control {
			font-size: 16px;
			padding: 6px 12px;
		}

		.primary-nav {
			order: 3;
			width: 100%;
			justify-content: flex-start;
			flex-wrap: wrap;
			gap: 8px 18px;
			padding-top: 6px;
			border-top: 1px solid var(--border);
		}

		.sep {
			display: none;
		}

		.nav-link {
			font-size: 17px;
			padding-block: 4px;
		}

		.nav-link.active::after {
			bottom: 0;
		}
	}
</style>
