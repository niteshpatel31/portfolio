import type { CompetitiveProgrammingResponse, PlatformProfile } from '#lib/cp/types';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import initialSnapshot from './initial-snapshot.json';

const DEFAULT_TTL_SECONDS = 86400; // 24 hours: respects "pull once" and daily scheduled refresh

const CACHE_FILE = resolve('.cache/cp-snapshot.json');

let memoryEntry: {
	key: string;
	timestampMs: number;
	response: CompetitiveProgrammingResponse;
} | null = null;

export function getCacheMaxAgeSeconds(): number {
	const raw = process.env.CP_CACHE_TTL_SECONDS;
	const parsed = raw ? Number.parseInt(raw, 10) : NaN;
	return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TTL_SECONDS;
}

export function buildCacheKey(profiles: Array<{ platform: string; handle: string; enabled: boolean }>): string {
	return profiles
		.filter((p) => p.enabled && p.handle.trim().length > 0)
		.map((p) => `${p.platform}:${p.handle.trim()}`)
		.join('|');
}

function hasAvailableProfile(response: CompetitiveProgrammingResponse | undefined | null): boolean {
	return Boolean(response && Array.isArray(response.profiles) && response.profiles.some((p) => p.available));
}

function readPersistedSnapshot(): { key: string; timestampMs: number; response: CompetitiveProgrammingResponse } | null {
	try {
		if (existsSync(CACHE_FILE)) {
			const parsed = JSON.parse(readFileSync(CACHE_FILE, 'utf8'));
			if (parsed && parsed.response && typeof parsed.timestampMs === 'number' && hasAvailableProfile(parsed.response)) {
				return parsed;
			}
		}
	} catch {
		// Ignore corrupted cache file and fall through
	}

	// Fall back to the seeded one-time snapshot if its handles match
	if (initialSnapshot && initialSnapshot.response && typeof initialSnapshot.timestampMs === 'number') {
		return initialSnapshot as unknown as {
			key: string;
			timestampMs: number;
			response: CompetitiveProgrammingResponse;
		};
	}

	return null;
}

export function getFallbackSnapshot(key: string): CompetitiveProgrammingResponse | null {
	if (memoryEntry && memoryEntry.key === key && hasAvailableProfile(memoryEntry.response)) {
		return memoryEntry.response;
	}

	const persisted = readPersistedSnapshot();
	if (persisted && persisted.key === key && hasAvailableProfile(persisted.response)) {
		return persisted.response;
	}

	return null;
}

export function getCachedResponse(key: string): CompetitiveProgrammingResponse | null {
	const maxAgeSeconds = getCacheMaxAgeSeconds();
	const now = Date.now();

	if (
		memoryEntry &&
		memoryEntry.key === key &&
		hasAvailableProfile(memoryEntry.response) &&
		now - memoryEntry.timestampMs < maxAgeSeconds * 1000
	) {
		return {
			...memoryEntry.response,
			cache: { hit: true, maxAgeSeconds }
		};
	}

	const persisted = readPersistedSnapshot();
	if (
		persisted &&
		persisted.key === key &&
		hasAvailableProfile(persisted.response) &&
		now - persisted.timestampMs < maxAgeSeconds * 1000
	) {
		memoryEntry = persisted;
		return {
			...persisted.response,
			cache: { hit: true, maxAgeSeconds }
		};
	}

	return null;
}

export function setCachedResponse(
	key: string,
	response: CompetitiveProgrammingResponse
): CompetitiveProgrammingResponse {
	const maxAgeSeconds = getCacheMaxAgeSeconds();
	const entry = {
		key,
		timestampMs: Date.now(),
		response: {
			...response,
			cache: { hit: false, maxAgeSeconds }
		}
	};
	memoryEntry = entry;

	try {
		mkdirSync(resolve('.cache'), { recursive: true });
		writeFileSync(CACHE_FILE, JSON.stringify(entry, null, 2), 'utf8');
	} catch {
		// Read-only filesystem environments (e.g. serverless) safely keep in-memory cache only.
	}

	return entry.response;
}

export function computeAggregate(profiles: PlatformProfile[]): CompetitiveProgrammingResponse['aggregate'] {
	const available = profiles.filter((p) => p.available);

	const contestCounts = available
		.map((p) => p.contestsParticipated)
		.filter((v): v is number => typeof v === 'number');
	const contestsParticipated =
		contestCounts.length > 0 ? contestCounts.reduce((sum, n) => sum + n, 0) : null;

	const solvedCounts = available
		.map((p) => p.problemsSolved)
		.filter((v): v is number => typeof v === 'number');
	const problemsSolved =
		solvedCounts.length > 0 ? solvedCounts.reduce((sum, n) => sum + n, 0) : null;

	const numericGlobalRanks = available
		.map((p) => p.globalRank)
		.filter((v): v is number => typeof v === 'number' && v > 0);
	const peakGlobalRank =
		numericGlobalRanks.length > 0 ? Math.min(...numericGlobalRanks) : null;

	return {
		contestsParticipated,
		problemsSolved,
		peakGlobalRank
	};
}
