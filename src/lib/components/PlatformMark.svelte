<script lang="ts">
	import type { PlatformId } from '#lib/cp/types';

	interface Props {
		platform: PlatformId;
	}

	let { platform }: Props = $props();

	const logoPaths: Record<PlatformId, string> = {
		codeforces: '/assets/platforms/codeforces.svg',
		leetcode: '/assets/platforms/leetcode.svg',
		codechef: '/assets/platforms/codechef.svg',
		atcoder: '/assets/platforms/atcoder.svg'
	};
</script>

<span class="mark" aria-hidden="true">
	<img src={logoPaths[platform]} alt="" width="24" height="24" loading="lazy" />
</span>

<style>
	.mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 38px;
		height: 38px;
		padding: 6px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background-color: #eef0f4;
		flex-shrink: 0;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
</style>
