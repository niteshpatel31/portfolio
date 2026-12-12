<script lang="ts">
	import ContactForm from '#lib/components/ContactForm.svelte';
	import ResumeSummary from '#lib/components/ResumeSummary.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import { identity } from '#lib/data/portfolio';
</script>

<svelte:head>
	<title>{identity.displayName} — [Contact]</title>
</svelte:head>

<section aria-label="Contact">
	<SectionHeading title="Contact" subtitle={identity.availability} />

	<div class="contact-grid">
		<ContactForm />
		<ResumeSummary />
	</div>
</section>

<style>
	.contact-grid {
		margin-top: 20px;
		display: grid;
		grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
		gap: 14px;
		align-items: stretch;
	}

	@media (max-width: 960px) {
		.contact-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
