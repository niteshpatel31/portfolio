import type { ContestResult, PlatformBadge, PlatformProfile, ProviderErrorCode } from '#lib/cp/types';
import { pickBestContest } from './bestContest';
import { fetchJson } from './fetchJson';

export interface LeetCodeGraphQLBody {
	data?: {
		matchedUser?: {
			username: string;
			profile?: { ranking?: number | null };
			submitStatsGlobal?: {
				acSubmissionNum?: Array<{ difficulty: string; count: number }>;
			};
			badges?: Array<{
				id?: string;
				displayName?: string;
				shortName?: string;
				icon?: string | null;
				creationDate?: string | null;
			}> | null;
		} | null;
		userContestRanking?: {
			attendedContestsCount?: number | null;
			rating?: number | null;
			globalRanking?: number | null;
			totalParticipants?: number | null;
			topPercentage?: number | null;
			badge?: {
				name?: string | null;
				icon?: string | null;
			} | null;
		} | null;
		userContestRankingHistory?: Array<{
			attended: boolean;
			rating: number;
			ranking: number;
			trendDirection: string;
			contest?: { title: string; startTime: number } | null;
		}> | null;
	};
	errors?: unknown[];
}

export const ENABLE_LEETCODE_ADAPTER = true;

const LEETCODE_QUERY = `query getUserProfile($username: String!) {
  matchedUser(username: $username) {
    username
    profile { ranking }
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    badges { id displayName shortName icon creationDate }
  }
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    globalRanking
    totalParticipants
    topPercentage
    badge { name icon }
  }
  userContestRankingHistory(username: $username) {
    attended
    rating
    ranking
    trendDirection
    contest { title startTime }
  }
}`;

export function leetcodeProfileUrl(handle: string): string {
	return `https://leetcode.com/u/${encodeURIComponent(handle)}`;
}

export function normalizeLeetCode(
	handle: string,
	body: LeetCodeGraphQLBody | null,
	fetchedAt: string,
	fallbackError?: ProviderErrorCode
): PlatformProfile {
	const profileUrl = leetcodeProfileUrl(handle);

	if (!ENABLE_LEETCODE_ADAPTER) {
		return {
			platform: 'leetcode',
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

	const user = body?.data?.matchedUser;
	if (!user) {
		return {
			platform: 'leetcode',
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
			errorCode: body?.data && body.data.matchedUser === null ? 'not-found' : (fallbackError ?? 'invalid-response')
		};
	}

	const solvedAll = user.submitStatsGlobal?.acSubmissionNum?.find((x) => x.difficulty === 'All')?.count;
	const contest = body?.data?.userContestRanking ?? null;
	const history = Array.isArray(body?.data?.userContestRankingHistory)
		? body.data.userContestRankingHistory.filter((h) => h && h.attended === true)
		: [];

	const currentRating =
		contest && typeof contest.rating === 'number' ? Math.round(contest.rating) : null;

	const validHistoryRatings = history
		.map((h) => (typeof h.rating === 'number' ? Math.round(h.rating) : null))
		.filter((r): r is number => r !== null);

	// Only report peakRating when official contest ranking exists (unrated histories default to 1500).
	const peakRating =
		currentRating !== null && validHistoryRatings.length > 0
			? Math.max(currentRating, ...validHistoryRatings)
			: currentRating;

	const sortedHistory = [...history].sort(
		(a, b) => (b.contest?.startTime ?? 0) - (a.contest?.startTime ?? 0)
	);

	const recentContests: ContestResult[] = sortedHistory.slice(0, 6).map((h) => ({
		platform: 'leetcode',
		contestName: h.contest?.title ?? 'LeetCode Contest',
		date: h.contest?.startTime
			? new Date(h.contest.startTime * 1000).toISOString().slice(0, 10)
			: null,
		rank: typeof h.ranking === 'number' && h.ranking > 0 ? h.ranking : null,
		ratingChange: null,
		oldRating: null,
		newRating: currentRating !== null && typeof h.rating === 'number' ? Math.round(h.rating) : null
	}));

	const { bestContestRank, bestContestName } = pickBestContest(
		history.map((h) => ({
			name: h.contest?.title ?? 'LeetCode Contest',
			rank: typeof h.ranking === 'number' && h.ranking > 0 ? h.ranking : null
		}))
	);

	const badges: PlatformBadge[] = Array.isArray(user.badges)
		? user.badges
				.filter((b) => Boolean(b && (b.displayName || b.shortName)))
				.map((b) => {
					const name = (b.displayName || b.shortName || '').trim();
					const rawIcon = b.icon?.trim() || null;
					const iconUrl =
						rawIcon && rawIcon.startsWith('/') ? `https://leetcode.com${rawIcon}` : rawIcon;
					return {
						name,
						iconUrl,
						description: b.creationDate ? `Earned ${b.creationDate}` : null
					};
				})
		: [];

	const rawRankBadgeIcon = contest?.badge?.icon?.trim() || null;
	const rankBadgeIconUrl =
		rawRankBadgeIcon && rawRankBadgeIcon.startsWith('/')
			? `https://leetcode.com${rawRankBadgeIcon}`
			: rawRankBadgeIcon;

	return {
		platform: 'leetcode',
		handle: user.username || handle,
		profileUrl,
		available: true,
		sourceKind: 'unofficial-endpoint',
		fetchedAt,
		currentRating,
		peakRating,
		rankTitle: contest?.badge?.name?.trim() || null,
		rankBadgeIconUrl,
		globalRank:
			contest && typeof contest.globalRanking === 'number' && contest.globalRanking > 0
				? contest.globalRanking
				: null,
		countryRank: null,
		percentile:
			contest && typeof contest.topPercentage === 'number' ? contest.topPercentage : null,
		contestsParticipated:
			contest && typeof contest.attendedContestsCount === 'number'
				? contest.attendedContestsCount
				: history.length > 0
					? history.length
					: null,
		problemsSolved: typeof solvedAll === 'number' ? solvedAll : null,
		bestContestRank,
		bestContestName,
		badges,
		recentContests
	};
}

export async function fetchLeetCode(handle: string): Promise<PlatformProfile> {
	if (!ENABLE_LEETCODE_ADAPTER) {
		return normalizeLeetCode(handle, null, new Date().toISOString(), 'unsupported');
	}

	const res = await fetchJson<LeetCodeGraphQLBody>('https://leetcode.com/graphql', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
			referer: `https://leetcode.com/u/${encodeURIComponent(handle)}/`
		},
		body: JSON.stringify({
			query: LEETCODE_QUERY,
			variables: { username: handle }
		})
	});

	return normalizeLeetCode(handle, res.data, new Date().toISOString(), res.errorCode);
}
