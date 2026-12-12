<script lang="ts">
	interface Props {
		label: string;
	}

	let { label }: Props = $props();
</script>

<span class="tech-pill">{label}</span>

<style>
	.tech-pill {
		display: inline-flex;
		align-items: center;
		padding: 4px 11px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background-color: var(--surface-raised);
		color: var(--muted-2);
		font-family: var(--font-mono);
		font-size: 17px;
		line-height: 1.4;
		white-space: nowrap;
		transition: border-color 120ms ease, color 120ms ease;
	}

	.tech-pill:hover {
		border-color: var(--accent-border);
		color: var(--wheat);
	}

	@media (max-width: 599px) {
		.tech-pill {
			font-size: 15px;
		}
	}
</style>
