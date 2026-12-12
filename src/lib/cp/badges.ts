import { getBestContestInfo } from '#lib/cp/ranking';
import type { PlatformBadge, PlatformProfile } from '#lib/cp/types';

function scoreBadge(badge: PlatformBadge): number {
	const name = badge.name.toLowerCase();
	const daysMatch = name.match(/(\d+)\s*days?/);
	if (daysMatch) {
		return 1000 + Number.parseInt(daysMatch[1], 10);
	}
	if (name.includes('guardian')) return 950;
	if (name.includes('knight')) return 900;
	if (name.includes('gold')) return 800;
	if (name.includes('silver')) return 700;
	if (name.includes('league')) return 650;
	if (name.includes('bronze')) return 600;
	return 500;
}

export function getSortedOfficialBadges(profile: PlatformProfile): PlatformBadge[] {
	const list = profile.badges ?? [];
	return [...list].sort((a, b) => scoreBadge(b) - scoreBadge(a));
}

export interface DisplayBadge {
	name: string;
	iconUrl?: string | null;
	description?: string | null;
}

/**
 * Selects up to `limit` (default 3) best badges per platform for the resting card:
 * official earned badges first, then top verified achievements (best rank, solved, global rank, contests).
 */
export function getTopPlatformBadges(profile: PlatformProfile, limit = 3): DisplayBadge[] {
	if (!profile.available) return [];

	const result: DisplayBadge[] = [];
	const seen = new Set<string>();

	const push = (badge: DisplayBadge) => {
		const key = badge.name.toLowerCase();
		if (seen.has(key) || result.length >= limit) return;
		seen.add(key);
		result.push(badge);
	};

	for (const official of getSortedOfficialBadges(profile)) {
		push({
			name: official.name,
			iconUrl: official.iconUrl,
			description: official.description
		});
	}

	const best = getBestContestInfo(profile);
	if (best.rank !== null) {
		push({
			name: `Best Rank #${best.rank.toLocaleString('en-US')}`,
			description: best.contestName ?? undefined
		});
	}

	if (profile.problemsSolved !== null && profile.problemsSolved > 0) {
		push({
			name: `${profile.problemsSolved.toLocaleString('en-US')} Solved`
		});
	}

	if (profile.globalRank !== null && profile.globalRank > 0) {
		push({
			name: `Global #${profile.globalRank.toLocaleString('en-US')}`
		});
	}

	if (profile.contestsParticipated !== null && profile.contestsParticipated > 0) {
		push({
			name: `${profile.contestsParticipated} Contests`
		});
	}

	return result.slice(0, limit);
}
