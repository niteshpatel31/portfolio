import type { ContestResult, PlatformProfile, ProviderErrorCode } from '#lib/cp/types';
import { pickBestContest } from './bestContest';
import { fetchJson, sleep } from './fetchJson';

export interface CodeforcesUser {
	handle: string;
	rating?: number;
	maxRating?: number;
	rank?: string;
	maxRank?: string;
}

export interface CodeforcesRatingChange {
	contestId: number;
	contestName: string;
	handle: string;
	rank: number;
	ratingUpdateTimeSeconds: number;
	oldRating: number;
	newRating: number;
}

export interface CodeforcesSubmission {
	verdict?: string;
	problem?: {
		contestId?: number;
		problemsetName?: string;
		index?: string;
		name?: string;
	};
}

interface CodeforcesEnvelope<T> {
	status: string;
	comment?: string;
	result?: T;
}

export function codeforcesProfileUrl(handle: string): string {
	return `https://codeforces.com/profile/${encodeURIComponent(handle)}`;
}

export function countCodeforcesSolved(
	statusBody: CodeforcesEnvelope<CodeforcesSubmission[]> | null
): number | null {
	if (!statusBody || statusBody.status !== 'OK' || !Array.isArray(statusBody.result)) {
		return null;
	}
	const unique = new Set<string>();
	for (const sub of statusBody.result) {
		if (sub.verdict !== 'OK' || !sub.problem) continue;
		const key = `${sub.problem.contestId ?? sub.problem.problemsetName ?? ''}:${sub.problem.index ?? ''}:${sub.problem.name ?? ''}`;
		unique.add(key);
	}
	return unique.size;
}

export function normalizeCodeforces(
	handle: string,
	infoBody: CodeforcesEnvelope<CodeforcesUser[]> | null,
	ratingBody: CodeforcesEnvelope<CodeforcesRatingChange[]> | null,
	fetchedAt: string,
	fallbackError?: ProviderErrorCode,
	statusBody: CodeforcesEnvelope<CodeforcesSubmission[]> | null = null
): PlatformProfile {
	const profileUrl = codeforcesProfileUrl(handle);

	if (!infoBody || infoBody.status !== 'OK' || !Array.isArray(infoBody.result) || infoBody.result.length === 0) {
		const notFound = infoBody?.comment?.toLowerCase().includes('not found');
		return {
			platform: 'codeforces',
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
			errorCode: notFound ? 'not-found' : (fallbackError ?? 'invalid-response')
		};
	}

	const user = infoBody.result[0];
	const ratingList =
		ratingBody && ratingBody.status === 'OK' && Array.isArray(ratingBody.result)
			? ratingBody.result
			: null;

	const recentContests: ContestResult[] = ratingList
		? [...ratingList]
				.sort((a, b) => b.ratingUpdateTimeSeconds - a.ratingUpdateTimeSeconds)
				.slice(0, 6)
				.map((c) => ({
					platform: 'codeforces',
					contestName: c.contestName,
					date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
					rank: typeof c.rank === 'number' ? c.rank : null,
					ratingChange:
						typeof c.newRating === 'number' && typeof c.oldRating === 'number'
							? c.newRating - c.oldRating
							: null,
					oldRating: typeof c.oldRating === 'number' ? c.oldRating : null,
					newRating: typeof c.newRating === 'number' ? c.newRating : null
				}))
		: [];

	const { bestContestRank, bestContestName } = pickBestContest(
		ratingList
			? ratingList.map((c) => ({
					name: c.contestName,
					rank: typeof c.rank === 'number' ? c.rank : null
				}))
			: []
	);

	return {
		platform: 'codeforces',
		handle: user.handle || handle,
		profileUrl,
		available: true,
		sourceKind: 'official-api',
		fetchedAt,
		currentRating: typeof user.rating === 'number' ? user.rating : null,
		peakRating: typeof user.maxRating === 'number' ? user.maxRating : null,
		rankTitle: user.rank ?? null,
		globalRank: null,
		countryRank: null,
		percentile: null,
		contestsParticipated: ratingList ? ratingList.length : null,
		problemsSolved: countCodeforcesSolved(statusBody),
		bestContestRank,
		bestContestName,
		recentContests
	};
}

export async function fetchCodeforces(handle: string): Promise<PlatformProfile> {
	const infoRes = await fetchJson<CodeforcesEnvelope<CodeforcesUser[]>>(
		`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`
	);

	// Respect Codeforces documented 1 request / 2 seconds limit.
	await sleep(2100);

	const ratingRes = await fetchJson<CodeforcesEnvelope<CodeforcesRatingChange[]>>(
		`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`
	);

	await sleep(2100);

	const statusRes = await fetchJson<CodeforcesEnvelope<CodeforcesSubmission[]>>(
		`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=10000`
	);

	return normalizeCodeforces(
		handle,
		infoRes.data,
		ratingRes.data,
		new Date().toISOString(),
		infoRes.errorCode,
		statusRes.data
	);
}
