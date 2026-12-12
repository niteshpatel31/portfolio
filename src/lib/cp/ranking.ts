import type { PlatformId, PlatformProfile } from '#lib/cp/types';

export type CpSortMode = 'default' | 'rating' | 'solved' | 'best-rank' | 'contests';

export const CP_SORT_OPTIONS: Array<{ value: CpSortMode; label: string }> = [
	{ value: 'rating', label: 'Rating (Percentile)' },
	{ value: 'solved', label: 'Questions Solved' },
	{ value: 'best-rank', label: 'Best Contest Rank' },
	{ value: 'contests', label: 'Contests Participated' },
	{ value: 'default', label: 'Default Order' }
];

function logisticPercentile(value: number, midpoint: number, scale: number): number {
	const raw = 100 / (1 + Math.exp(-(value - midpoint) / scale));
	return Math.max(1, Math.min(99.9, Math.round(raw * 10) / 10));
}

/**
 * Estimates a 0..100 performance score (higher = stronger) so different
 * competitive programming platforms can be ranked fairly by percentile / rating tier.
 */
export function getProfilePercentileScore(profile: PlatformProfile): number {
	if (!profile.available) return -1;

	if (typeof profile.percentile === 'number' && Number.isFinite(profile.percentile)) {
		return Math.max(0, Math.min(100, Math.round((100 - profile.percentile) * 10) / 10));
	}

	const bestRating = Math.max(
		typeof profile.currentRating === 'number' ? profile.currentRating : -Infinity,
		typeof profile.peakRating === 'number' ? profile.peakRating : -Infinity
	);

	if (Number.isFinite(bestRating)) {
		switch (profile.platform) {
			case 'codeforces':
				return logisticPercentile(bestRating, 1200, 320);
			case 'codechef':
				return logisticPercentile(bestRating, 1420, 240);
			case 'leetcode':
				return logisticPercentile(bestRating, 1500, 200);
			case 'atcoder':
				return logisticPercentile(bestRating, 600, 320);
		}
	}

	if (typeof profile.problemsSolved === 'number' && profile.problemsSolved > 0) {
		return Math.min(45, Math.round((profile.problemsSolved / 10) * 10) / 10);
	}

	if (typeof profile.contestsParticipated === 'number' && profile.contestsParticipated > 0) {
		return Math.min(20, profile.contestsParticipated * 2);
	}

	return 0;
}

export function getBestContestInfo(profile: PlatformProfile): {
	rank: number | null;
	contestName: string | null;
} {
	if (typeof profile.bestContestRank === 'number' && profile.bestContestRank > 0) {
		return {
			rank: profile.bestContestRank,
			contestName: profile.bestContestName ?? null
		};
	}

	let bestRank: number | null = null;
	let bestName: string | null = null;

	for (const contest of profile.recentContests) {
		if (typeof contest.rank === 'number' && contest.rank > 0) {
			if (bestRank === null || contest.rank < bestRank) {
				bestRank = contest.rank;
				bestName = contest.contestName;
			}
		}
	}

	return { rank: bestRank, contestName: bestName };
}

export function sortProfiles(profiles: PlatformProfile[], mode: CpSortMode): PlatformProfile[] {
	if (mode === 'default') return profiles;

	return [...profiles].sort((a, b) => {
		if (a.available !== b.available) return a.available ? -1 : 1;

		switch (mode) {
			case 'rating': {
				const diff = getProfilePercentileScore(b) - getProfilePercentileScore(a);
				if (diff !== 0) return diff;
				break;
			}
			case 'solved': {
				const sa = typeof a.problemsSolved === 'number' ? a.problemsSolved : -1;
				const sb = typeof b.problemsSolved === 'number' ? b.problemsSolved : -1;
				if (sb !== sa) return sb - sa;
				break;
			}
			case 'best-rank': {
				const ra = getBestContestInfo(a).rank ?? Number.POSITIVE_INFINITY;
				const rb = getBestContestInfo(b).rank ?? Number.POSITIVE_INFINITY;
				if (ra !== rb) return ra - rb;
				break;
			}
			case 'contests': {
				const ca = typeof a.contestsParticipated === 'number' ? a.contestsParticipated : -1;
				const cb = typeof b.contestsParticipated === 'number' ? b.contestsParticipated : -1;
				if (cb !== ca) return cb - ca;
				break;
			}
		}

		const fallback = getProfilePercentileScore(b) - getProfilePercentileScore(a);
		if (fallback !== 0) return fallback;
		return a.platform.localeCompare(b.platform);
	});
}

export function sortProfilesByBestRating(profiles: PlatformProfile[]): PlatformProfile[] {
	return sortProfiles(profiles, 'rating');
}

export function shufflePlatforms(order: PlatformId[]): PlatformId[] {
	const copy = [...order];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	if (copy.length > 1 && copy.every((id, idx) => id === order[idx])) {
		[copy[0], copy[1]] = [copy[1], copy[0]];
	}
	return copy;
}
