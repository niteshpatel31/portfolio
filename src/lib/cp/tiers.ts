import type { PlatformId, PlatformProfile } from '#lib/cp/types';

export type TierColor =
	| 'grey'
	| 'brown'
	| 'green'
	| 'cyan'
	| 'blue'
	| 'violet'
	| 'yellow'
	| 'orange'
	| 'red';

export interface PlatformTier {
	label: string;
	color: TierColor;
}

function formatTitleCase(text: string): string {
	return text
		.split(/\s+/)
		.filter(Boolean)
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(' ');
}

function codeforcesTier(rating: number | null, rankTitle: string | null): PlatformTier {
	const label = rankTitle ? formatTitleCase(rankTitle) : rating === null ? 'Unrated' : 'Rated';
	if (rating === null) return { label, color: 'grey' };
	if (rating < 1200) return { label: rankTitle ? label : 'Newbie', color: 'grey' };
	if (rating < 1400) return { label: rankTitle ? label : 'Pupil', color: 'green' };
	if (rating < 1600) return { label: rankTitle ? label : 'Specialist', color: 'cyan' };
	if (rating < 1900) return { label: rankTitle ? label : 'Expert', color: 'blue' };
	if (rating < 2100) return { label: rankTitle ? label : 'Candidate Master', color: 'violet' };
	if (rating < 2400) return { label: rankTitle ? label : 'Master', color: 'orange' };
	return { label: rankTitle ? label : 'Grandmaster', color: 'red' };
}

function codechefTier(rating: number | null, rankTitle: string | null): PlatformTier {
	if (rating === null && !rankTitle) return { label: 'Unrated', color: 'grey' };
	const starMatch = rankTitle?.match(/(\d)/)?.[1];
	const stars = starMatch ? Number.parseInt(starMatch, 10) : null;

	if (stars !== null) {
		const label = `${stars}★`;
		if (stars <= 1) return { label, color: 'grey' };
		if (stars === 2) return { label, color: 'green' };
		if (stars === 3) return { label, color: 'blue' };
		if (stars === 4) return { label, color: 'violet' };
		if (stars === 5) return { label, color: 'yellow' };
		if (stars === 6) return { label, color: 'orange' };
		return { label, color: 'red' };
	}

	const r = rating ?? 0;
	if (r < 1400) return { label: '1★', color: 'grey' };
	if (r < 1600) return { label: '2★', color: 'green' };
	if (r < 1800) return { label: '3★', color: 'blue' };
	if (r < 2000) return { label: '4★', color: 'violet' };
	if (r < 2200) return { label: '5★', color: 'yellow' };
	if (r < 2500) return { label: '6★', color: 'orange' };
	return { label: '7★', color: 'red' };
}

function atcoderTier(rating: number | null, rankTitle: string | null): PlatformTier {
	if (rating === null) return { label: 'Unrated', color: 'grey' };
	const label = rankTitle ? formatTitleCase(rankTitle) : null;
	if (rating < 400) return { label: label ?? 'Gray', color: 'grey' };
	if (rating < 800) return { label: label ?? 'Brown', color: 'brown' };
	if (rating < 1200) return { label: label ?? 'Green', color: 'green' };
	if (rating < 1600) return { label: label ?? 'Cyan', color: 'cyan' };
	if (rating < 2000) return { label: label ?? 'Blue', color: 'blue' };
	if (rating < 2400) return { label: label ?? 'Yellow', color: 'yellow' };
	if (rating < 2800) return { label: label ?? 'Orange', color: 'orange' };
	return { label: label ?? 'Red', color: 'red' };
}

function leetcodeTier(
	rating: number | null,
	percentile: number | null,
	rankTitle: string | null
): PlatformTier {
	const normalizedTitle = rankTitle?.trim().toLowerCase();
	if (normalizedTitle === 'guardian') {
		return { label: 'Guardian', color: 'blue' };
	}
	if (normalizedTitle === 'knight') {
		return { label: 'Knight', color: 'green' };
	}
	if (rating === null) {
		return rankTitle ? { label: formatTitleCase(rankTitle), color: 'grey' } : { label: 'Unrated', color: 'grey' };
	}
	if ((percentile !== null && percentile <= 5) || rating >= 2150) {
		return { label: 'Guardian', color: 'blue' };
	}
	if ((percentile !== null && percentile <= 25) || rating >= 1850) {
		return { label: 'Knight', color: 'green' };
	}
	return { label: 'Rated', color: 'grey' };
}

export function getRatingTier(
	platform: PlatformId,
	rating: number | null,
	rankTitle: string | null = null,
	percentile: number | null = null
): PlatformTier {
	switch (platform) {
		case 'codeforces':
			return codeforcesTier(rating, rankTitle);
		case 'codechef':
			return codechefTier(rating, rankTitle);
		case 'atcoder':
			return atcoderTier(rating, rankTitle);
		case 'leetcode':
			return leetcodeTier(rating, percentile, rankTitle);
	}
}

export function getPlatformTier(profile: PlatformProfile): PlatformTier {
	if (!profile.available) {
		return { label: 'Unavailable', color: 'grey' };
	}

	return getRatingTier(profile.platform, profile.currentRating, profile.rankTitle, profile.percentile);
}
