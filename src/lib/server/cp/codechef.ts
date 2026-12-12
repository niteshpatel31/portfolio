import type { ContestResult, PlatformBadge, PlatformProfile, ProviderErrorCode } from '#lib/cp/types';
import { pickBestContest } from './bestContest';

/**
 * CodeChef exposes no documented open JSON API without partner OAuth credentials.
 * This server-side adapter parses the public profile page HTML (best-effort, cached
 * via the shared snapshot cache) and falls back cleanly if markup changes or rate-limits occur.
 */
export const ENABLE_CODECHEF_ADAPTER = true;

interface CodeChefAllRatingItem {
	code?: string;
	rating?: string | number;
	rank?: string | number;
	name?: string;
	end_date?: string;
}

export function codechefProfileUrl(handle: string): string {
	return `https://www.codechef.com/users/${encodeURIComponent(handle)}`;
}

function parseIntStrict(raw: string | undefined | null): number | null {
	if (!raw) return null;
	const cleaned = raw.replace(/[^\d-]/g, '');
	if (!cleaned) return null;
	const n = Number.parseInt(cleaned, 10);
	return Number.isFinite(n) ? n : null;
}

function parseStarLabel(html: string): string | null {
	const block = html.match(/class=["']rating-star["'][^>]*>([\s\S]*?)<\/div>/i)?.[1];
	if (!block) return null;
	const entities = (block.match(/&#9733;|★/g) ?? []).length;
	if (entities > 0) return `${entities}★`;
	const text = block.replace(/<[^>]+>/g, '').trim();
	return text || null;
}

function parseCodeChefBadges(html: string): PlatformBadge[] {
	const badges: PlatformBadge[] = [];
	const seen = new Set<string>();

	const leagueBlock = html.match(/class=["']user-league-container["'][\s\S]{0,400}<\/div>/i)?.[0];
	if (leagueBlock) {
		const leagueName =
			leagueBlock.match(/class=["']tooltip["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]?.trim() ||
			leagueBlock.match(/alt=["']([^"']+)["']/i)?.[1]?.trim() ||
			'';
		const iconUrl = leagueBlock.match(/src=["']([^"']+)["']/i)?.[1]?.trim() || null;
		if (leagueName && !seen.has(leagueName.toLowerCase())) {
			seen.add(leagueName.toLowerCase());
			badges.push({ name: leagueName, iconUrl, description: 'CodeChef League' });
		}
	}

	const badgeBlocks = html.matchAll(
		/<div\s+class=["']badge["'][^>]*>([\s\S]*?)<p\s+class=["']badge__title["'][^>]*>([\s\S]*?)<\/p>(?:\s*<p\s+class=["']badge__description["'][^>]*>([\s\S]*?)<\/p>)?/gi
	);
	for (const match of badgeBlocks) {
		const title = match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
		if (!title || seen.has(title.toLowerCase())) continue;
		seen.add(title.toLowerCase());
		const iconUrl = match[1].match(/src=["']([^"']+)["']/i)?.[1]?.trim() || null;
		const description = match[3]
			? match[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
			: null;
		badges.push({ name: title, iconUrl, description });
	}

	return badges;
}

export function normalizeCodeChef(
	handle: string,
	html: string | null,
	fetchedAt: string,
	fallbackError?: ProviderErrorCode
): PlatformProfile {
	const profileUrl = codechefProfileUrl(handle);

	if (!ENABLE_CODECHEF_ADAPTER) {
		return {
			platform: 'codechef',
			handle,
			profileUrl,
			available: false,
			sourceKind: 'unavailable',
			fetchedAt: null,
			currentRating: null,
			peakRating: null,
			rankTitle: null,
			globalRank: null,
			countryRank: null,
			percentile: null,
			contestsParticipated: null,
			problemsSolved: null,
			recentContests: [],
			errorCode: 'unsupported'
		};
	}

	if (!html) {
		return {
			platform: 'codechef',
			handle,
			profileUrl,
			available: false,
			sourceKind: 'unavailable',
			fetchedAt: null,
			currentRating: null,
			peakRating: null,
			rankTitle: null,
			globalRank: null,
			countryRank: null,
			percentile: null,
			contestsParticipated: null,
			problemsSolved: null,
			recentContests: [],
			errorCode: fallbackError ?? 'upstream-error'
		};
	}

	const currentRating = parseIntStrict(
		html.match(/class=["']rating-number["'][^>]*>([\s\S]*?)<\//i)?.[1]
	);
	const peakRating = parseIntStrict(html.match(/Highest Rating\s*([0-9,]+)/i)?.[1]);
	const rankTitle = parseStarLabel(html);

	const ranksBlock = html.match(/class=["']rating-ranks["'][\s\S]{0,800}/i)?.[0] ?? '';
	const globalRank = parseIntStrict(
		ranksBlock.match(/href=["']\/ratings\/all["'][^>]*>\s*<strong>([\s\S]*?)<\/strong>/i)?.[1]
	);
	const countryRank = parseIntStrict(
		ranksBlock.match(/href=["']\/ratings\/all\?filterBy=Country[^"']*["'][^>]*>\s*<strong>([\s\S]*?)<\/strong>/i)?.[1]
	);
	const problemsSolved = parseIntStrict(
		html.match(/Total Problems Solved:\s*([0-9,]+)/i)?.[1]
	);

	let allRating: CodeChefAllRatingItem[] = [];
	const allRatingRaw = html.match(/var\s+all_rating\s*=\s*(\[[\s\S]*?\]);/)?.[1];
	if (allRatingRaw) {
		try {
			const parsed = JSON.parse(allRatingRaw);
			if (Array.isArray(parsed)) {
				allRating = parsed;
			}
		} catch {
			allRating = [];
		}
	}

	// Verify we actually extracted a valid CodeChef profile page rather than an error/challenge page.
	if (currentRating === null && problemsSolved === null && allRating.length === 0) {
		return {
			platform: 'codechef',
			handle,
			profileUrl,
			available: false,
			sourceKind: 'unavailable',
			fetchedAt: null,
			currentRating: null,
			peakRating: null,
			rankTitle: null,
			globalRank: null,
			countryRank: null,
			percentile: null,
			contestsParticipated: null,
			problemsSolved: null,
			recentContests: [],
			errorCode: 'invalid-response'
		};
	}

	// Build contest entries in chronological order first so ratingChange can be derived from previous rating.
	const chronological = allRating.map((item, idx) => {
		const newRating = parseIntStrict(item.rating !== undefined ? String(item.rating) : null);
		const prevItem = idx > 0 ? allRating[idx - 1] : null;
		const oldRating =
			prevItem && prevItem.rating !== undefined
				? parseIntStrict(String(prevItem.rating))
				: null;
		const rank = parseIntStrict(item.rank !== undefined ? String(item.rank) : null);
		const dateMatch = item.end_date?.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? null;

		return {
			platform: 'codechef' as const,
			contestName: (item.name && item.name.trim()) || item.code || 'CodeChef Contest',
			date: dateMatch,
			rank,
			ratingChange:
				newRating !== null && oldRating !== null ? newRating - oldRating : null,
			oldRating,
			newRating
		};
	});

	const recentContests: ContestResult[] = [...chronological].reverse().slice(0, 6);
	const { bestContestRank, bestContestName } = pickBestContest(
		chronological.map((c) => ({
			name: c.contestName,
			rank: c.rank
		}))
	);
	const badges = parseCodeChefBadges(html);

	return {
		platform: 'codechef',
		handle,
		profileUrl,
		available: true,
		sourceKind: 'public-endpoint',
		fetchedAt,
		currentRating,
		peakRating: peakRating ?? currentRating,
		rankTitle,
		globalRank,
		countryRank,
		percentile: null,
		contestsParticipated: allRating.length > 0 ? allRating.length : null,
		problemsSolved,
		bestContestRank,
		bestContestName,
		badges,
		recentContests
	};
}

export async function fetchCodeChef(handle: string): Promise<PlatformProfile> {
	if (!ENABLE_CODECHEF_ADAPTER) {
		return normalizeCodeChef(handle, null, new Date().toISOString(), 'unsupported');
	}

	try {
		const response = await fetch(codechefProfileUrl(handle), {
			headers: {
				'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
				accept: 'text/html'
			},
			signal: AbortSignal.timeout(8000)
		});

		if (response.status === 404) {
			return normalizeCodeChef(handle, null, new Date().toISOString(), 'not-found');
		}
		if (response.status === 429) {
			return normalizeCodeChef(handle, null, new Date().toISOString(), 'rate-limited');
		}
		if (!response.ok) {
			return normalizeCodeChef(handle, null, new Date().toISOString(), 'upstream-error');
		}

		const html = await response.text();
		return normalizeCodeChef(handle, html, new Date().toISOString());
	} catch {
		return normalizeCodeChef(handle, null, new Date().toISOString(), 'upstream-error');
	}
}
