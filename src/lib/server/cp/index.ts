import type { CompetitiveProgrammingResponse, PlatformId, PlatformProfile } from '#lib/cp/types';
import { competitiveProfiles, type CompetitiveProfileConfig } from '#lib/data/portfolio';
import { fetchAtCoder } from './atcoder';
import {
	buildCacheKey,
	computeAggregate,
	getCacheMaxAgeSeconds,
	getCachedResponse,
	getFallbackSnapshot,
	setCachedResponse
} from './cache';
import { fetchClistProfiles } from './clist';
import { fetchCodeChef } from './codechef';
import { fetchCodeforces } from './codeforces';
import { fetchLeetCode } from './leetcode';

async function fetchSinglePlatform(config: CompetitiveProfileConfig): Promise<PlatformProfile> {
	const handle = config.handle.trim();
	switch (config.platform) {
		case 'codeforces':
			return fetchCodeforces(handle);
		case 'atcoder':
			return fetchAtCoder(handle);
		case 'leetcode':
			return fetchLeetCode(handle);
		case 'codechef':
			return fetchCodeChef(handle);
	}
}

function mergeWithClist(direct: PlatformProfile, clist?: PlatformProfile): PlatformProfile {
	if (!clist || !clist.available) return direct;
	if (!direct.available) return clist;

	const bestRank = direct.bestContestRank ?? clist.bestContestRank ?? null;
	const bestName =
		direct.bestContestRank !== null && direct.bestContestRank !== undefined
			? (direct.bestContestName ?? null)
			: (clist.bestContestName ?? null);

	return {
		...direct,
		currentRating: direct.currentRating ?? clist.currentRating,
		peakRating: direct.peakRating ?? clist.peakRating,
		// Keep judge-native globalRank (e.g. CodeChef/LeetCode); clist resource_rank spans all historical inactive accounts.
		globalRank: direct.globalRank,
		percentile: direct.percentile ?? clist.percentile,
		contestsParticipated: direct.contestsParticipated ?? clist.contestsParticipated,
		bestContestRank: bestRank,
		bestContestName: bestName,
		badges: direct.badges && direct.badges.length > 0 ? direct.badges : clist.badges,
		recentContests: direct.recentContests.length > 0 ? direct.recentContests : clist.recentContests
	};
}

export async function getCompetitiveProgrammingData(options?: {
	forceRefresh?: boolean;
	profiles?: CompetitiveProfileConfig[];
}): Promise<CompetitiveProgrammingResponse> {
	const configured = (options?.profiles ?? competitiveProfiles).filter(
		(p) => p.enabled && p.handle.trim().length > 0
	);
	const cacheKey = buildCacheKey(configured);

	if (!options?.forceRefresh) {
		const cached = getCachedResponse(cacheKey);
		if (cached) {
			return cached;
		}
	}

	const [settled, clistProfiles] = await Promise.all([
		Promise.allSettled(configured.map((cfg) => fetchSinglePlatform(cfg))),
		fetchClistProfiles(configured.map((cfg) => ({ platform: cfg.platform, handle: cfg.handle.trim() })))
	]);

	const freshProfiles: PlatformProfile[] = settled.map((res, idx) => {
		const cfg = configured[idx];
		const direct: PlatformProfile =
			res.status === 'fulfilled'
				? res.value
				: {
						platform: cfg.platform,
						handle: cfg.handle,
						profileUrl: '',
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
						errorCode: 'upstream-error'
					};
		return mergeWithClist(direct, clistProfiles[cfg.platform]);
	});

	const previousSnapshot = getFallbackSnapshot(cacheKey);
	const failedPlatforms: PlatformId[] = [];
	let updatedCount = 0;

	const profiles: PlatformProfile[] = freshProfiles.map((fresh) => {
		if (fresh.available) {
			updatedCount += 1;
			return fresh;
		}
		failedPlatforms.push(fresh.platform);
		if (fresh.errorCode !== 'not-found' && previousSnapshot) {
			const prev = previousSnapshot.profiles.find(
				(p) => p.platform === fresh.platform && p.handle === fresh.handle && p.available
			);
			if (prev) {
				return prev;
			}
		}
		return fresh;
	});

	const availableTimestamps = profiles
		.map((p) => p.fetchedAt)
		.filter((t): t is string => typeof t === 'string');

	const fetchedAt =
		availableTimestamps.length > 0
			? availableTimestamps.sort().at(-1) ?? new Date().toISOString()
			: new Date().toISOString();

	const response: CompetitiveProgrammingResponse = {
		profiles,
		aggregate: computeAggregate(profiles),
		fetchedAt,
		cache: {
			hit: false,
			maxAgeSeconds: getCacheMaxAgeSeconds()
		},
		...(options?.forceRefresh
			? {
					refreshStatus: {
						attempted: true,
						updatedCount,
						totalCount: freshProfiles.length,
						failedPlatforms
					}
				}
			: {})
	};

	if (updatedCount === 0 && previousSnapshot) {
		return {
			...previousSnapshot,
			cache: {
				hit: true,
				maxAgeSeconds: getCacheMaxAgeSeconds()
			},
			...(options?.forceRefresh
				? {
						refreshStatus: {
							attempted: true,
							updatedCount: 0,
							totalCount: freshProfiles.length,
							failedPlatforms
						}
					}
				: {})
		};
	}

	if (updatedCount > 0) {
		const persisted = setCachedResponse(cacheKey, response);
		return response.refreshStatus ? { ...persisted, refreshStatus: response.refreshStatus } : persisted;
	}

	return response;
}
