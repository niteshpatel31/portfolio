import type { ContestResult, PlatformProfile, ProviderErrorCode } from '#lib/cp/types';
import { pickBestContest } from './bestContest';
import { fetchJson } from './fetchJson';

export interface AtCoderHistoryRecord {
	IsRated: boolean;
	Place: number;
	OldRating: number;
	NewRating: number;
	Performance: number;
	ContestScreenName: string;
	ContestName: string;
	ContestNameEn?: string;
	StartTime: string;
	EndTime: string;
}

export function atcoderProfileUrl(handle: string): string {
	return `https://atcoder.jp/users/${encodeURIComponent(handle)}`;
}

function parseAtCoderProfileHtml(html: string | null): {
	globalRank: number | null;
	percentile: number | null;
	rankTitle: string | null;
} {
	if (!html) return { globalRank: null, percentile: null, rankTitle: null };

	const rankRow = html.match(/<th[^>]*>\s*Rank\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '';
	const rankText = rankRow.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
	const rankNumMatch = rankText.match(/([0-9,]+)(?:st|nd|rd|th)/i)?.[1];
	const globalRank = rankNumMatch ? Number.parseInt(rankNumMatch.replace(/,/g, ''), 10) : null;
	const pctMatch = rankText.match(/Top\s+([0-9.]+)%/i)?.[1];
	const percentile = pctMatch ? Number.parseFloat(pctMatch) : null;

	const highestRow =
		html.match(/<th[^>]*>\s*Highest Rating\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '';
	const highestText = highestRow.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
	const kyuDanMatch = highestText.match(/(\d+\s*(?:Kyu|Dan))/i)?.[1] ?? null;

	return {
		globalRank: globalRank !== null && Number.isFinite(globalRank) ? globalRank : null,
		percentile: percentile !== null && Number.isFinite(percentile) ? percentile : null,
		rankTitle: kyuDanMatch
	};
}

export function normalizeAtCoder(
	handle: string,
	records: AtCoderHistoryRecord[] | null,
	fetchedAt: string,
	fallbackError?: ProviderErrorCode,
	profileHtml: string | null = null
): PlatformProfile {
	const profileUrl = atcoderProfileUrl(handle);

	if (!Array.isArray(records)) {
		return {
			platform: 'atcoder',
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
			errorCode: fallbackError ?? 'invalid-response'
		};
	}

	const rated = records.filter(
		(r) => r && r.IsRated === true && typeof r.NewRating === 'number' && Number.isFinite(r.NewRating)
	);

	const sortedByTimeDesc = [...records].sort((a, b) => {
		const ta = Date.parse(a.EndTime || a.StartTime || '') || 0;
		const tb = Date.parse(b.EndTime || b.StartTime || '') || 0;
		return tb - ta;
	});

	const ratedDesc = [...rated].sort((a, b) => {
		const ta = Date.parse(a.EndTime || a.StartTime || '') || 0;
		const tb = Date.parse(b.EndTime || b.StartTime || '') || 0;
		return tb - ta;
	});

	const currentRating = ratedDesc.length > 0 ? ratedDesc[0].NewRating : null;
	const peakRating =
		rated.length > 0 ? Math.max(...rated.map((r) => r.NewRating)) : null;

	const recentContests: ContestResult[] = sortedByTimeDesc.slice(0, 6).map((c) => {
		const rawDate = c.EndTime || c.StartTime;
		const parsedMs = rawDate ? Date.parse(rawDate) : NaN;
		const isRated = c.IsRated === true;
		return {
			platform: 'atcoder',
			contestName: (c.ContestNameEn && c.ContestNameEn.trim()) || c.ContestName,
			date: Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString().slice(0, 10) : null,
			rank: typeof c.Place === 'number' && c.Place > 0 ? c.Place : null,
			ratingChange:
				isRated && typeof c.NewRating === 'number' && typeof c.OldRating === 'number'
					? c.NewRating - c.OldRating
					: null,
			oldRating: isRated && typeof c.OldRating === 'number' ? c.OldRating : null,
			newRating: isRated && typeof c.NewRating === 'number' ? c.NewRating : null
		};
	});

	const { bestContestRank, bestContestName } = pickBestContest(
		records.map((c) => ({
			name: (c.ContestNameEn && c.ContestNameEn.trim()) || c.ContestName,
			rank: typeof c.Place === 'number' && c.Place > 0 ? c.Place : null
		}))
	);

	const parsedHtml = parseAtCoderProfileHtml(profileHtml);

	return {
		platform: 'atcoder',
		handle,
		profileUrl,
		available: true,
		sourceKind: 'public-endpoint',
		fetchedAt,
		currentRating,
		peakRating,
		rankTitle: parsedHtml.rankTitle,
		globalRank: parsedHtml.globalRank,
		countryRank: null,
		percentile: parsedHtml.percentile,
		contestsParticipated: records.length,
		problemsSolved: null,
		bestContestRank,
		bestContestName,
		badges: [],
		recentContests
	};
}

async function fetchAtCoderHtml(handle: string): Promise<string | null> {
	try {
		const res = await fetch(atcoderProfileUrl(handle), {
			headers: {
				'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
				accept: 'text/html'
			},
			signal: AbortSignal.timeout(8000)
		});
		if (!res.ok) return null;
		return await res.text();
	} catch {
		return null;
	}
}

export async function fetchAtCoder(handle: string): Promise<PlatformProfile> {
	const [res, html] = await Promise.all([
		fetchJson<AtCoderHistoryRecord[]>(
			`https://atcoder.jp/users/${encodeURIComponent(handle)}/history/json`,
			{ headers: { accept: 'application/json' } }
		),
		fetchAtCoderHtml(handle)
	]);

	return normalizeAtCoder(handle, res.data, new Date().toISOString(), res.errorCode, html);
}
