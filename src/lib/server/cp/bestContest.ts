export interface RankedContestLike {
	name: string;
	rank: number | null;
}

export function pickBestContest(entries: RankedContestLike[]): {
	bestContestRank: number | null;
	bestContestName: string | null;
} {
	let bestRank: number | null = null;
	let bestName: string | null = null;

	for (const entry of entries) {
		if (typeof entry.rank !== 'number' || !Number.isFinite(entry.rank) || entry.rank <= 0) {
			continue;
		}
		if (bestRank === null || entry.rank < bestRank) {
			bestRank = entry.rank;
			bestName = entry.name.trim() || null;
		}
	}

	return {
		bestContestRank: bestRank,
		bestContestName: bestName
	};
}
