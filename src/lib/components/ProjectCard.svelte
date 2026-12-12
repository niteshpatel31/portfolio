<script lang="ts">
	import TechPill from '#lib/components/TechPill.svelte';
	import type { ProjectEntry } from '#lib/data/portfolio';

	interface Props {
		index: number;
		project: ProjectEntry;
	}

	let { index, project }: Props = $props();
	let playingVideo = $state(false);

	const ordinal = $derived(String(index + 1).padStart(2, '0'));
	const liveDemoUrl = $derived(
		project.liveDemoUrl ??
			project.links.find((l) => /demo/i.test(l.label))?.url ??
			project.links[0]?.url ??
			null
	);
	const details = $derived(project.details ?? []);

	function extractYouTubeId(rawUrl: string | undefined): string | null {
		if (!rawUrl) return null;
		const trimmed = rawUrl.trim();
		if (!trimmed) return null;
		try {
			const url = new URL(trimmed);
			if (url.hostname === 'youtu.be') {
				return url.pathname.replace(/^\//, '').split('/')[0] || null;
			}
			if (url.hostname.includes('youtube.com')) {
				const v = url.searchParams.get('v');
				if (v) return v;
				const match = url.pathname.match(/^\/(?:embed|shorts)\/([^/?]+)/);
				if (match) return match[1];
			}
		} catch {
			return null;
		}
		return null;
	}

	const youtubeId = $derived(extractYouTubeId(project.youtubeUrl));
</script>

<article class="project-card">
	<div class="card-top">
		<div class="project-main">
			<h2 class="project-title">
				<span class="ordinal mono">{ordinal} /</span>
				{#if liveDemoUrl}
					<a
						class="project-name-link"
						href={liveDemoUrl}
						target="_blank"
						rel="noopener noreferrer"
						title={`Open live demo for ${project.name}`}
					>
						<span>{project.name}</span>
						<span class="title-arrow" aria-hidden="true">↗</span>
					</a>
				{:else}
					<span>{project.name}</span>
				{/if}
			</h2>
			<p class="project-desc">{project.description}</p>
			{#if project.technologies.length > 0}
				<div class="tech-row" aria-label="Technologies">
					{#each project.technologies as tech}
						<TechPill label={tech} />
					{/each}
				</div>
			{/if}
		</div>

		{#if project.links.length > 0}
			<div class="project-links">
				{#each project.links as link, idx}
					{#if idx > 0}
						<span class="dot" aria-hidden="true">•</span>
					{/if}
					<a
						class="ext-link"
						href={link.url}
						target="_blank"
						rel="noopener noreferrer"
					>
						<span>{link.label}</span>
						<span aria-hidden="true">↗</span>
					</a>
				{/each}
			</div>
		{/if}
	</div>

	<div class="more-info-wrap">
		<div class="more-info-inner">
			<div class="expanded-grid">
				{#if details.length > 0}
					<ul class="more-info-list">
						{#each details as item}
							<li>{item}</li>
						{/each}
					</ul>
				{/if}

				<div class="video-slot">
					{#if youtubeId}
						{#if playingVideo}
							<iframe
								class="video-frame"
								src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
								title={`${project.name} walkthrough video`}
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
								allowfullscreen
							></iframe>
						{:else}
							<button
								type="button"
								class="video-thumb-btn"
								onclick={() => (playingVideo = true)}
								aria-label={`Play walkthrough video for ${project.name}`}
							>
								<img
									class="video-thumb-img"
									src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
									alt={`${project.name} walkthrough preview`}
									loading="lazy"
								/>
								<span class="play-pill">
									<svg class="yt-icon" viewBox="0 0 24 24" aria-hidden="true">
										<path fill="#ff0033" d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81Z" />
										<path fill="#ffffff" d="M10 15.2V8.8L15.6 12 10 15.2Z" />
									</svg>
									<span>Watch Explanation</span>
								</span>
							</button>
						{/if}
					{:else}
						<div class="video-placeholder" aria-label={`YouTube video placeholder for ${project.name}`}>
							<svg class="yt-icon" viewBox="0 0 24 24" aria-hidden="true">
								<path fill="#ff0033" d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45A2.75 2.75 0 0 0 2.42 7.2 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81Z" />
								<path fill="#ffffff" d="M10 15.2V8.8L15.6 12 10 15.2Z" />
							</svg>
							<span class="placeholder-title">YouTube Walkthrough</span>
							<span class="placeholder-sub mono">Add youtubeUrl in portfolio.ts</span>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>
</article>

<style>
	.project-card {
		display: flex;
		flex-direction: column;
		padding: 18px 22px;
		background-color: var(--surface);
		backdrop-filter: blur(8px);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		transition: border-color 150ms ease, background-color 150ms ease;
	}

	.project-card:hover,
	.project-card:focus-within {
		background-color: var(--surface-hover);
		border-color: var(--accent-border);
	}

	.card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
	}

	.project-main {
		min-width: 0;
		flex: 1;
	}

	.project-title {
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

	.project-name-link {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
		color: var(--wheat);
		transition: color 120ms ease;
	}

	.project-name-link:hover {
		color: var(--yellow);
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1.5px;
	}

	.title-arrow {
		font-size: 17px;
		color: var(--amber);
		opacity: 0.72;
		transition: opacity 120ms ease, transform 120ms ease;
	}

	.project-name-link:hover .title-arrow {
		opacity: 1;
		transform: translate(1px, -1px);
	}

	.project-desc {
		margin: 6px 0 0;
		font-size: 20px;
		line-height: 1.48;
		color: var(--muted);
	}

	.tech-row {
		margin-top: 14px;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.project-links {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px;
		flex-shrink: 0;
	}

	.dot {
		color: var(--dot);
		font-size: 14px;
		user-select: none;
	}

	.ext-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 19px;
		color: var(--muted-2);
		white-space: nowrap;
		transition: color 120ms ease;
	}

	.ext-link:hover {
		color: var(--yellow);
	}

	.more-info-wrap {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		margin-top: 0;
		transition: grid-template-rows 220ms ease, opacity 180ms ease, margin-top 220ms ease;
	}

	.project-card:hover .more-info-wrap,
	.project-card:focus-within .more-info-wrap {
		grid-template-rows: 1fr;
		opacity: 1;
		margin-top: 14px;
	}

	.more-info-inner {
		overflow: hidden;
		min-height: 0;
	}

	.expanded-grid {
		padding-top: 14px;
		border-top: 1px solid var(--divider-subtle);
		display: grid;
		grid-template-columns: minmax(0, 1fr) 290px;
		align-items: start;
		gap: 18px;
	}

	.more-info-list {
		margin: 0;
		padding-left: 20px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-size: 17.5px;
		line-height: 1.48;
		color: var(--muted-2);
	}

	.more-info-list li::marker {
		color: var(--orange);
	}

	.video-slot {
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: 7px;
		overflow: hidden;
		border: 1px dashed rgba(255, 0, 51, 0.42);
		background-color: var(--surface-raised);
		transition: border-color 150ms ease;
	}

	.video-slot:hover {
		border-color: rgba(255, 0, 51, 0.72);
	}

	.video-frame {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
	}

	.video-thumb-btn {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}

	.video-thumb-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		filter: brightness(0.75);
		transition: filter 150ms ease;
	}

	.video-thumb-btn:hover .video-thumb-img {
		filter: brightness(0.9);
	}

	.play-pill {
		position: absolute;
		inset: 0;
		margin: auto;
		width: fit-content;
		height: fit-content;
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 6px 13px;
		border-radius: 999px;
		border: 1px solid rgba(255, 0, 51, 0.6);
		background-color: rgba(15, 15, 15, 0.9);
		color: #ffffff;
		font-size: 14px;
		font-weight: 500;
		transition: border-color 150ms ease, background-color 150ms ease;
	}

	.video-thumb-btn:hover .play-pill {
		border-color: #ff0033;
		background-color: rgba(15, 15, 15, 0.96);
	}

	.video-placeholder {
		width: 100%;
		height: 100%;
		padding: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: 5px;
		background: radial-gradient(circle at center, rgba(255, 0, 51, 0.09) 0%, transparent 72%);
	}

	.yt-icon {
		width: 34px;
		height: 34px;
		flex-shrink: 0;
	}

	.play-pill .yt-icon {
		width: 22px;
		height: 22px;
	}

	.placeholder-title {
		font-size: 15px;
		font-weight: 600;
		color: var(--text);
	}

	.placeholder-sub {
		font-size: 12.5px;
		color: var(--muted);
	}

	@media (hover: none) {
		.more-info-wrap {
			grid-template-rows: 1fr;
			opacity: 1;
			margin-top: 14px;
		}
	}

	@media (max-width: 820px) {
		.expanded-grid {
			grid-template-columns: 1fr;
		}

		.video-slot {
			max-width: 340px;
		}
	}

	@media (max-width: 759px) {
		.project-card {
			padding: 16px;
		}

		.card-top {
			flex-direction: column;
			align-items: flex-start;
			gap: 14px;
		}

		.project-title {
			font-size: 19px;
		}

		.ordinal {
			font-size: 17px;
		}

		.project-desc {
			font-size: 17px;
		}

		.ext-link {
			font-size: 16px;
		}

		.project-links {
			justify-content: flex-start;
		}

		.more-info-list {
			font-size: 15.5px;
		}
	}
</style>
