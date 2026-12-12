<script lang="ts">
	import { contact } from '#lib/data/portfolio';

	let name = $state('');
	let email = $state('');
	let message = $state('');
	let statusNote = $state<string | null>(null);

	const canSubmitViaMailto = Boolean(contact.mailtoEnabled && contact.email.trim());

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (!canSubmitViaMailto) {
			statusNote = 'Direct form backend is not configured yet.';
			return;
		}

		const trimmedName = name.trim();
		const trimmedEmail = email.trim();
		const trimmedMessage = message.trim();

		if (!trimmedName || !trimmedEmail || !trimmedMessage) {
			statusNote = 'Please fill in your name, email address, and message.';
			return;
		}

		const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
		const body = encodeURIComponent(
			`Name: ${trimmedName}\nReply-To: ${trimmedEmail}\n\n${trimmedMessage}`
		);
		const mailtoUrl = `mailto:${encodeURIComponent(contact.email)}?subject=${subject}&body=${body}`;

		window.location.href = mailtoUrl;
		statusNote = `Opened your email client addressed to ${contact.email}. No form backend is connected yet.`;
	}
</script>

<section class="card" aria-labelledby="send-message-heading">
	<h2 id="send-message-heading" class="card-title">SEND A MESSAGE</h2>

	<form class="contact-form" onsubmit={handleSubmit}>
		<div class="field">
			<label for="contact-name" class="sr-only">Your Name</label>
			<input
				id="contact-name"
				name="name"
				type="text"
				placeholder="Your Name"
				bind:value={name}
				required
				autocomplete="name"
			/>
		</div>

		<div class="field">
			<label for="contact-email" class="sr-only">Email Address</label>
			<input
				id="contact-email"
				name="email"
				type="email"
				placeholder="Email Address"
				bind:value={email}
				required
				autocomplete="email"
			/>
		</div>

		<div class="field">
			<label for="contact-message" class="sr-only">Message</label>
			<textarea
				id="contact-message"
				name="message"
				rows="5"
				placeholder="Message"
				bind:value={message}
				required
			></textarea>
		</div>

		<div class="submit-row">
			<button type="submit" class="submit-btn" disabled={!canSubmitViaMailto}>
				<span>{canSubmitViaMailto ? 'Send Message' : 'Form Submission Disabled'}</span>
				{#if canSubmitViaMailto}
					<span aria-hidden="true">→</span>
				{/if}
			</button>
			{#if statusNote}
				<p class="status-note" role="status">{statusNote}</p>
			{:else if !canSubmitViaMailto}
				<p class="status-note">No form backend configured. Use the direct links below.</p>
			{/if}
		</div>
	</form>

	<div class="links-footer mono">
		{#if contact.email}
			<a class="footer-link" href={`mailto:${contact.email}`}>
				<svg class="site-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<rect x="2" y="4" width="20" height="16" rx="2" />
					<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
				</svg>
				<span>{contact.email}</span>
			</a>
		{/if}
		{#each contact.socials as social}
			<span class="dot" aria-hidden="true">•</span>
			<a class="footer-link" href={social.url} target="_blank" rel="noopener noreferrer">
				{#if social.label.toLowerCase() === 'github'}
					<svg class="site-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
					</svg>
				{:else if social.label.toLowerCase() === 'linkedin'}
					<svg class="site-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
					</svg>
				{:else}
					<svg class="site-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<circle cx="12" cy="12" r="10" />
						<path d="M2 12h20" />
						<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
					</svg>
				{/if}
				<span>{social.label}</span>
			</a>
		{/each}
	</div>
</section>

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

	.contact-form {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-bottom: 20px;
	}

	input,
	textarea {
		width: 100%;
		padding: 12px 14px;
		background-color: var(--bg);
		border: 1px solid var(--border);
		border-radius: 7px;
		font-size: 20px;
		color: var(--text);
		transition: border-color 120ms ease;
	}

	input::placeholder,
	textarea::placeholder {
		color: var(--muted);
	}

	input:focus,
	textarea:focus {
		border-color: var(--focus-border);
	}

	textarea {
		resize: vertical;
		min-height: 136px;
	}

	.submit-row {
		margin-top: 4px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
	}

	.submit-btn {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 11px 18px;
		border: 1px solid var(--accent-border);
		border-radius: 7px;
		background-color: var(--surface-raised);
		color: var(--wheat);
		font-size: 19px;
		font-weight: 600;
		cursor: pointer;
		transition: border-color 120ms ease, color 120ms ease;
	}

	.submit-btn:hover:not(:disabled) {
		border-color: var(--yellow);
		color: var(--yellow);
	}

	.submit-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.status-note {
		margin: 0;
		font-size: 17px;
		color: var(--muted);
	}

	.links-footer {
		margin-top: auto;
		padding-top: 16px;
		border-top: 1px solid var(--border);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 12px;
		font-size: 17px;
		color: var(--muted-2);
	}

	.footer-link {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		transition: color 120ms ease;
	}

	.site-logo {
		width: 18px;
		height: 18px;
		color: var(--amber);
		flex-shrink: 0;
		transition: color 120ms ease;
	}

	.footer-link:hover {
		color: var(--wheat);
	}

	.footer-link:hover .site-logo {
		color: var(--yellow);
	}

	.dot {
		color: var(--orange);
		user-select: none;
	}

	@media (max-width: 599px) {
		.card {
			padding: 18px;
		}

		input,
		textarea {
			font-size: 17px;
		}

		.submit-btn {
			font-size: 17px;
		}

		.links-footer,
		.status-note {
			font-size: 15px;
		}
	}
</style>
