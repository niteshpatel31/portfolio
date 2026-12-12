export type PlatformId = 'codeforces' | 'leetcode' | 'codechef' | 'atcoder';

export type SourceKind =
	| 'official-api'
	| 'public-endpoint'
	| 'unofficial-endpoint'
	| 'unavailable';

export type ProviderErrorCode =
	| 'not-found'
	| 'rate-limited'
	| 'upstream-error'
	| 'unsupported'
	| 'invalid-response';

export interface ContestResult {
	platform: PlatformId;
	contestName: string;
	date: string | null; // ISO-8601 date or null
	rank: number | null;
	ratingChange: number | null;
	oldRating: number | null;
	newRating: number | null;
}

export interface PlatformBadge {
	name: string;
	iconUrl?: string | null;
	description?: string | null;
}

export interface PlatformProfile {
	platform: PlatformId;
	handle: string;
	profileUrl: string;
	available: boolean;
	sourceKind: SourceKind;
	fetchedAt: string | null; // ISO-8601 UTC
	currentRating: number | null;
	peakRating: number | null;
	rankTitle: string | null; // e.g. Codeforces rank label, LeetCode Knight/Guardian, CodeChef stars
	rankBadgeIconUrl?: string | null;
	globalRank: number | null;
	countryRank: number | null;
	percentile: number | null;
	contestsParticipated: number | null;
	problemsSolved: number | null;
	bestContestRank?: number | null;
	bestContestName?: string | null;
	badges?: PlatformBadge[];
	recentContests: ContestResult[];
	errorCode?: ProviderErrorCode;
}

export interface CompetitiveProgrammingResponse {
	profiles: PlatformProfile[];
	aggregate: {
		contestsParticipated: number | null;
		problemsSolved: number | null;
		peakGlobalRank: number | null;
	};
	fetchedAt: string | null;
	cache: {
		hit: boolean;
		maxAgeSeconds: number;
	};
	refreshStatus?: {
		attempted: boolean;
		updatedCount: number;
		totalCount: number;
		failedPlatforms: PlatformId[];
	};
}
