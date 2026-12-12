<script lang="ts">
	import { contact, summary } from '#lib/data/portfolio';

	const browserResumeUrl = contact.resumeBrowserUrl || contact.resumePdf;
</script>

<aside class="card" aria-labelledby="resume-docs-heading">
	<h2 id="resume-docs-heading" class="card-title">RESUME &amp; DOCUMENTS</h2>

	<a class="download-btn" href={contact.resumePdf} download>
		<span>Download Resume (PDF)</span>
		<span aria-hidden="true">↓</span>
	</a>

	<dl class="summary-list">
		{#if summary.education}
			<div class="summary-group">
				<dt>Education:</dt>
				<dd>{summary.education}</dd>
			</div>
		{/if}
		{#if summary.experience}
			<div class="summary-group">
				<dt>Experience:</dt>
				<dd>{summary.experience}</dd>
			</div>
		{/if}
		{#if summary.competitiveProgramming}
			<div class="summary-group">
				<dt>Competitive Programming:</dt>
				<dd>{summary.competitiveProgramming}</dd>
			</div>
		{/if}
		{#if summary.coreTools.length > 0}
			<div class="summary-group">
				<dt>Core Tools:</dt>
				<dd>{summary.coreTools.join(', ')}</dd>
			</div>
		{/if}
	</dl>

	<div class="card-footer">
		<a
			class="browser-link"
			href={browserResumeUrl}
			target="_blank"
			rel="noopener noreferrer"
		>
			<span>View Resume in Browser</span>
			<span aria-hidden="true">↗</span>
		</a>
	</div>
</aside>

<style>
	.card {
		display: flex;
		flex-direction: column;
		padding: 22px;
		background-color: var(--surface);
		backdrop-filter: blur(8px);
		border: 1px solid var(--border);
		border-top: 2px solid var(--yellow);
		border-radius: var(--radius);
	}

	.card-title {
		margin: 0 0 16px;
		font-size: 17px;
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--wheat);
	}

	.download-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		width: 100%;
		padding: 11px 16px;
		background-color: var(--surface-raised);
		border: 1px solid var(--accent-border);
		border-radius: 7px;
		font-size: 19px;
		font-weight: 500;
		color: var(--wheat);
		transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
	}

	.download-btn:hover {
		border-color: var(--yellow);
		background-color: var(--surface-hover);
		color: var(--yellow);
	}

	.summary-list {
		margin: 20px 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.summary-group dt {
		font-size: 18px;
		color: var(--amber);
		margin: 0 0 3px;
	}

	.summary-group dd {
		margin: 0;
		font-size: 20px;
		line-height: 1.45;
		color: var(--text);
	}

	.card-footer {
		margin-top: auto;
		padding-top: 16px;
		border-top: 1px solid var(--border);
	}

	.browser-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 18px;
		color: var(--muted-2);
		transition: color 120ms ease;
	}

	.browser-link:hover {
		color: var(--yellow);
	}

	@media (max-width: 599px) {
		.card {
			padding: 18px;
		}

		.download-btn {
			font-size: 17px;
		}

		.summary-group dt {
			font-size: 16px;
		}

		.summary-group dd,
		.browser-link {
			font-size: 17px;
		}
	}
</style>
