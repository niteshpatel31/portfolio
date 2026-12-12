import type { ContestResult, PlatformId, PlatformProfile } from '#lib/cp/types';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pickBestContest } from './bestContest';
import { fetchJson } from './fetchJson';

const RESOURCE_BY_PLATFORM: Record<PlatformId, string> = {
	codeforces: 'codeforces.com',
	leetcode: 'leetcode.com',
	codechef: 'codechef.com',
	atcoder: 'atcoder.jp'
};

const PLATFORM_BY_RESOURCE: Record<string, PlatformId> = {
	'codeforces.com': 'codeforces',
	'leetcode.com': 'leetcode',
	'codechef.com': 'codechef',
	'atcoder.jp': 'atcoder'
};

export interface ClistCredentials {
	username: string;
	apiKey: string;
}

export interface ClistAccountRecord {
	id?: number;
	handle?: string;
	resource?: string;
	rating?: number | null;
	max_rating?: number | null;
	n_contests?: number | null;
	place?: number | null;
	total_count?: number | null;
	resource_rank?: number | null;
	last_activity?: string | null;
}

interface ClistListEnvelope<T> {
	objects?: T[];
}

export interface ClistStatisticRecord {
	account_id?: number;
	place?: number | null;
	new_rating?: number | null;
	old_rating?: number | null;
	rating_change?: number | null;
	contest?: string | { id?: number; event?: string; start?: string; end?: string; resource?: string } | null;
	event?: string | null;
	date?: string | null;
	resource?: string | null;
	handle?: string | null;
}

function isPlaceholder(val: string | undefined): boolean {
	if (!val) return true;
	const trimmed = val.trim();
	if (!trimmed) return true;
	return /^(your_|placeholder|changeme|<.*>)/i.test(trimmed);
}

function readDotEnv(): Record<string, string> {
	const result: Record<string, string> = {};
	try {
		const envPath = resolve('.env');
		if (!existsSync(envPath)) return result;
		const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
		for (const rawLine of lines) {
			const line = rawLine.trim();
			if (!line || line.startsWith('#')) continue;
			const eqIdx = line.indexOf('=');
			if (eqIdx <= 0) continue;
			const key = line.slice(0, eqIdx).trim();
			let value = line.slice(eqIdx + 1).trim();
			if (
				(value.startsWith('"') && value.endsWith('"')) ||
				(value.startsWith("'") && value.endsWith("'"))
			) {
				value = value.slice(1, -1);
			}
			result[key] = value;
		}
	} catch {
		// Ignore unreadable .env
	}
	return result;
}

export function getClistCredentials(): ClistCredentials | null {
	const dotEnv = readDotEnv();
	const username = (process.env.CLIST_USERNAME || dotEnv.CLIST_USERNAME || '').trim();
	const apiKey = (process.env.CLIST_API_KEY || dotEnv.CLIST_API_KEY || '').trim();

	if (isPlaceholder(username) || isPlaceholder(apiKey)) {
		return null;
	}

	return { username, apiKey };
}

function buildProfileUrl(platform: PlatformId, handle: string): string {
	const encoded = encodeURIComponent(handle);
	switch (platform) {
		case 'codeforces':
			return `https://codeforces.com/profile/${encoded}`;
		case 'leetcode':
			return `https://leetcode.com/u/${encoded}`;
		case 'codechef':
			return `https://www.codechef.com/users/${encoded}`;
		case 'atcoder':
			return `https://atcoder.jp/users/${encoded}`;
	}
}

export function normalizeClistAccount(
	platform: PlatformId,
	handle: string,
	account: ClistAccountRecord | null,
	stats: ClistStatisticRecord[],
	fetchedAt: string
): PlatformProfile | null {
	if (!account && stats.length === 0) {
		return null;
	}

	const sortedStats = [...stats].sort((a, b) => {
		const da = a.date ? Date.parse(a.date) : 0;
		const db = b.date ? Date.parse(b.date) : 0;
		return db - da;
	});

	const recentContests: ContestResult[] = sortedStats.slice(0, 6).map((s) => {
		const contestTitle =
			(typeof s.contest === 'object' && s.contest?.event) ||
			s.event ||
			(typeof s.contest === 'string' ? s.contest : null) ||
			`${platform} Contest`;
		const rawDate = s.date || (typeof s.contest === 'object' ? s.contest?.start : null) || null;
		const date = rawDate ? rawDate.slice(0, 10) : null;
		return {
			platform,
			contestName: contestTitle,
			date,
			rank: typeof s.place === 'number' && s.place > 0 ? s.place : null,
			ratingChange: typeof s.rating_change === 'number' ? s.rating_change : null,
			oldRating: typeof s.old_rating === 'number' ? s.old_rating : null,
			newRating: typeof s.new_rating === 'number' ? s.new_rating : null
		};
	});

	const { bestContestRank, bestContestName } = pickBestContest(
		sortedStats.map((s) => ({
			name:
				(typeof s.contest === 'object' && s.contest?.event) ||
				s.event ||
				(typeof s.contest === 'string' ? s.contest : null) ||
				`${platform} Contest`,
			rank: typeof s.place === 'number' && s.place > 0 ? s.place : null
		}))
	);

	const rating = typeof account?.rating === 'number' ? Math.round(account.rating) : null;
	const maxRating = typeof account?.max_rating === 'number' ? Math.round(account.max_rating) : rating;
	const globalRank =
		typeof account?.resource_rank === 'number' && account.resource_rank > 0
			? account.resource_rank
			: typeof account?.place === 'number' && account.place > 0
				? account.place
				: null;

	const percentile =
		globalRank !== null && typeof account?.total_count === 'number' && account.total_count > 0
			? Math.round(((globalRank / account.total_count) * 100) * 100) / 100
			: null;

	return {
		platform,
		handle: account?.handle || handle,
		profileUrl: buildProfileUrl(platform, account?.handle || handle),
		available: true,
		sourceKind: 'public-endpoint',
		fetchedAt,
		currentRating: rating,
		peakRating: maxRating,
		rankTitle: null,
		globalRank,
		countryRank: null,
		percentile,
		contestsParticipated:
			typeof account?.n_contests === 'number'
				? account.n_contests
				: stats.length > 0
					? stats.length
					: null,
		problemsSolved: null,
		bestContestRank,
		bestContestName,
		recentContests
	};
}

export async function fetchClistProfiles(
	configs: Array<{ platform: PlatformId; handle: string }>
): Promise<Partial<Record<PlatformId, PlatformProfile>>> {
	const creds = getClistCredentials();
	if (!creds || configs.length === 0) {
		return {};
	}

	const resources = configs.map((c) => RESOURCE_BY_PLATFORM[c.platform]).join(',');
	const handles = [...new Set(configs.map((c) => c.handle.trim()))].join(',');
	const headers = {
		Authorization: `ApiKey ${creds.username}:${creds.apiKey}`,
		Accept: 'application/json'
	};

	const accountsUrl =
		`https://clist.by/api/v4/json/account/?resource__in=${encodeURIComponent(resources)}` +
		`&handle__in=${encodeURIComponent(handles)}&limit=20`;

	const accountsRes = await fetchJson<ClistListEnvelope<ClistAccountRecord>>(accountsUrl, {
		headers
	});

	if (!accountsRes.ok || !Array.isArray(accountsRes.data?.objects)) {
		return {};
	}

	const fetchedAt = new Date().toISOString();
	const out: Partial<Record<PlatformId, PlatformProfile>> = {};

	for (const cfg of configs) {
		const resource = RESOURCE_BY_PLATFORM[cfg.platform];
		const match = accountsRes.data.objects.find(
			(a) =>
				a.resource === resource &&
				a.handle?.toLowerCase() === cfg.handle.trim().toLowerCase()
		);
		if (!match) continue;

		const stats: ClistStatisticRecord[] = [];
		const normalized = normalizeClistAccount(cfg.platform, cfg.handle, match, stats, fetchedAt);
		if (normalized) {
			out[cfg.platform] = normalized;
		}
	}

	const accountById = new Map<number, { platform: PlatformId; account: ClistAccountRecord }>();
	for (const acct of accountsRes.data.objects) {
		if (typeof acct.id === 'number' && acct.resource && PLATFORM_BY_RESOURCE[acct.resource]) {
			accountById.set(acct.id, { platform: PLATFORM_BY_RESOURCE[acct.resource], account: acct });
		}
	}

	// Best-effort single-request statistics lookup for best contest rank if account IDs exist
	const accountIds = [...accountById.keys()];

	if (accountIds.length > 0) {
		const statsUrl =
			`https://clist.by/api/v4/json/statistics/?account_id__in=${accountIds.join(',')}&limit=100`;
		const statsRes = await fetchJson<ClistListEnvelope<ClistStatisticRecord>>(statsUrl, { headers });
		if (statsRes.ok && Array.isArray(statsRes.data?.objects)) {
			const statsByPlatform = new Map<PlatformId, ClistStatisticRecord[]>();
			for (const stat of statsRes.data.objects) {
				const byAcct = typeof stat.account_id === 'number' ? accountById.get(stat.account_id)?.platform : undefined;
				const resHost =
					stat.resource ||
					(typeof stat.contest === 'object' ? stat.contest?.resource : undefined) ||
					'';
				const pid = byAcct ?? PLATFORM_BY_RESOURCE[resHost];
				if (!pid) continue;
				const arr = statsByPlatform.get(pid) ?? [];
				arr.push(stat);
				statsByPlatform.set(pid, arr);
			}
			for (const [pid, list] of statsByPlatform.entries()) {
				const cfg = configs.find((c) => c.platform === pid);
				const acct = accountsRes.data.objects.find(
					(a) => a.resource === RESOURCE_BY_PLATFORM[pid]
				) ?? null;
				if (!cfg) continue;
				const enriched = normalizeClistAccount(pid, cfg.handle, acct, list, fetchedAt);
				if (enriched) {
					out[pid] = enriched;
				}
			}
		}
	}

	return out;
}
