import assert from 'node:assert/strict';
import test from 'node:test';
import { getSortedOfficialBadges, getTopPlatformBadges } from '../src/lib/cp/badges';
import { sortProfiles, sortProfilesByBestRating } from '../src/lib/cp/ranking';
import { getPlatformTier, getRatingTier } from '../src/lib/cp/tiers';
import { normalizeAtCoder } from '../src/lib/server/cp/atcoder';
import { computeAggregate } from '../src/lib/server/cp/cache';
import { normalizeClistAccount } from '../src/lib/server/cp/clist';
import { normalizeCodeChef } from '../src/lib/server/cp/codechef';
import { normalizeCodeforces } from '../src/lib/server/cp/codeforces';
import { normalizeLeetCode } from '../src/lib/server/cp/leetcode';

const TIMESTAMP = '2026-12-11T21:50:48.000Z';

test('Codeforces normalizer parses real profile and contest history', () => {
	const info = {
		status: 'OK',
		result: [
			{
				handle: 'niteshpatelsd',
				rating: 1005,
				maxRating: 1043,
				rank: 'newbie',
				maxRank: 'newbie'
			}
		]
	};
	const rating = {
		status: 'OK',
		result: [
			{
				contestId: 2285,
				contestName: 'Codeforces Round 1135 (Div. 2)',
				handle: 'niteshpatelsd',
				rank: 3274,
				ratingUpdateTimeSeconds: 1794760500,
				oldRating: 877,
				newRating: 1043
			},
			{
				contestId: 2294,
				contestName: 'Codeforces Round 1139 (Div. 2)',
				handle: 'niteshpatelsd',
				rank: 7573,
				ratingUpdateTimeSeconds: 1796488500,
				oldRating: 1043,
				newRating: 1005
			}
		]
	};

	const profile = normalizeCodeforces('niteshpatelsd', info, rating, TIMESTAMP);
	assert.equal(profile.available, true);
	assert.equal(profile.sourceKind, 'official-api');
	assert.equal(profile.currentRating, 1005);
	assert.equal(profile.peakRating, 1043);
	assert.equal(profile.rankTitle, 'newbie');
	assert.equal(profile.globalRank, null);
	assert.equal(profile.contestsParticipated, 2);
	assert.equal(profile.recentContests[0].contestName, 'Codeforces Round 1139 (Div. 2)');
	assert.equal(profile.recentContests[0].ratingChange, -38);
	assert.equal(profile.recentContests[1].ratingChange, 166);
});

test('Codeforces normalizer handles not-found cleanly without fabricating values', () => {
	const profile = normalizeCodeforces(
		'missing_user',
		{ status: 'FAILED', comment: 'handles: User with handle missing_user not found' },
		null,
		TIMESTAMP
	);
	assert.equal(profile.available, false);
	assert.equal(profile.errorCode, 'not-found');
	assert.equal(profile.currentRating, null);
	assert.equal(profile.profileUrl, 'https://codeforces.com/profile/missing_user');
});

test('AtCoder normalizer respects IsRated and empty ContestNameEn fallback', () => {
	const history = [
		{
			IsRated: true,
			Place: 7341,
			OldRating: 0,
			NewRating: 4,
			Performance: -206,
			ContestScreenName: 'abc479.contest.atcoder.jp',
			ContestName: 'ABC 479 JP',
			ContestNameEn: 'AtCoder Beginner Contest 479',
			StartTime: '2026-10-11T21:00:00+09:00',
			EndTime: '2026-10-11T22:40:00+09:00'
		},
		{
			IsRated: true,
			Place: 8909,
			OldRating: 4,
			NewRating: 11,
			Performance: -403,
			ContestScreenName: 'abc481.contest.atcoder.jp',
			ContestName: 'ABC 481 JP',
			ContestNameEn: 'AtCoder Beginner Contest 481',
			StartTime: '2026-10-24T21:00:00+09:00',
			EndTime: '2026-10-24T22:40:00+09:00'
		},
		{
			IsRated: false,
			Place: 8984,
			OldRating: 11,
			NewRating: 11,
			Performance: 0,
			ContestScreenName: 'abc487.contest.atcoder.jp',
			ContestName: 'AtCoder Beginner Contest 487',
			ContestNameEn: '',
			StartTime: '2026-12-05T21:00:00+09:00',
			EndTime: '2026-12-05T22:40:00+09:00'
		}
	];

	const profile = normalizeAtCoder('niteshpatelsd', history, TIMESTAMP);
	assert.equal(profile.available, true);
	assert.equal(profile.currentRating, 11);
	assert.equal(profile.peakRating, 11);
	assert.equal(profile.contestsParticipated, 3);
	assert.equal(profile.recentContests[0].contestName, 'AtCoder Beginner Contest 487');
	assert.equal(profile.recentContests[0].ratingChange, null);
	assert.equal(profile.recentContests[1].ratingChange, 7);
});

test('LeetCode normalizer handles unrated contest history and solved count', () => {
	const body = {
		data: {
			matchedUser: {
				username: 'niteshpatelsd',
				profile: { ranking: 559781 },
				submitStatsGlobal: {
					acSubmissionNum: [
						{ difficulty: 'All', count: 290 },
						{ difficulty: 'Easy', count: 162 }
					]
				}
			},
			userContestRanking: null,
			userContestRankingHistory: [
				{
					attended: true,
					rating: 1500,
					ranking: 0,
					trendDirection: 'NONE',
					contest: { title: 'Biweekly Contest 197', startTime: 1796481000 }
				}
			]
		}
	};

	const profile = normalizeLeetCode('niteshpatelsd', body, TIMESTAMP);
	assert.equal(profile.available, true);
	assert.equal(profile.problemsSolved, 290);
	assert.equal(profile.currentRating, null);
	assert.equal(profile.peakRating, null);
	assert.equal(profile.globalRank, null);
	assert.equal(profile.contestsParticipated, 1);
	assert.equal(profile.recentContests[0].rank, null);
});

test('CodeChef normalizer parses rating, stars, ranks, solved count, and contest delta', () => {
	const html = `
		<div class="rating-number">1476?</div>
		<div class="rating-star"><span>&#9733;&#9733;</span></div>
		<small>(Highest Rating 1476)</small>
		<div class="rating-ranks">
			<ul>
				<li><a href="/ratings/all"><strong>28608</strong></a> Global Rank</li>
				<li><a href="/ratings/all?filterBy=Country%3DIndia"><strong>27148</strong></a> Country Rank</li>
			</ul>
		</div>
		<h3>Total Problems Solved: 98</h3>
		<script>
			var all_rating = [
				{"code":"START267D","rating":"1470","rank":"787","name":"Starters 267(Rated)","end_date":"2026-12-02 22:00:06"},
				{"code":"START268C","rating":"1476","rank":"1280","name":"Starters 268(Rated)","end_date":"2026-12-09 22:00:04"}
			];
		</script>
	`;
	const profile = normalizeCodeChef('niteshpatelsd', html, TIMESTAMP);
	assert.equal(profile.available, true);
	assert.equal(profile.currentRating, 1476);
	assert.equal(profile.peakRating, 1476);
	assert.equal(profile.rankTitle, '2★');
	assert.equal(profile.globalRank, 28608);
	assert.equal(profile.countryRank, 27148);
	assert.equal(profile.problemsSolved, 98);
	assert.equal(profile.contestsParticipated, 2);
	assert.equal(profile.recentContests[0].contestName, 'Starters 268(Rated)');
	assert.equal(profile.recentContests[0].ratingChange, 6);
	assert.equal(profile.profileUrl, 'https://www.codechef.com/users/niteshpatelsd');
});

test('CodeChef normalizer fails safely on unexpected HTML', () => {
	const profile = normalizeCodeChef('niteshpatelsd', '<html><body>Unavailable</body></html>', TIMESTAMP);
	assert.equal(profile.available, false);
	assert.equal(profile.errorCode, 'invalid-response');
	assert.equal(profile.profileUrl, 'https://www.codechef.com/users/niteshpatelsd');
});

test('Aggregate omits peakGlobalRank when no numeric global ranks exist', () => {
	const agg = computeAggregate([
		normalizeCodeforces(
			'u',
			{ status: 'OK', result: [{ handle: 'u', rating: 1000, maxRating: 1100 }] },
			{ status: 'OK', result: [] },
			TIMESTAMP
		),
		normalizeLeetCode(
			'u',
			{
				data: {
					matchedUser: {
						username: 'u',
						submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 42 }] }
					},
					userContestRanking: null,
					userContestRankingHistory: []
				}
			},
			TIMESTAMP
		)
	]);
	assert.equal(agg.contestsParticipated, 0);
	assert.equal(agg.problemsSolved, 42);
	assert.equal(agg.peakGlobalRank, null);
});

test('Normalizers compute bestContestRank and bestContestName across full history', () => {
	const cf = normalizeCodeforces(
		'niteshpatelsd',
		{ status: 'OK', result: [{ handle: 'niteshpatelsd', rating: 1005, maxRating: 1043 }] },
		{
			status: 'OK',
			result: [
				{
					contestId: 1,
					contestName: 'CF Round A',
					handle: 'niteshpatelsd',
					rank: 3274,
					ratingUpdateTimeSeconds: 1794760500,
					oldRating: 877,
					newRating: 1043
				},
				{
					contestId: 2,
					contestName: 'CF Round B',
					handle: 'niteshpatelsd',
					rank: 7573,
					ratingUpdateTimeSeconds: 1796488500,
					oldRating: 1043,
					newRating: 1005
				}
			]
		},
		TIMESTAMP
	);
	assert.equal(cf.bestContestRank, 3274);
	assert.equal(cf.bestContestName, 'CF Round A');
});

test('clist.by normalizer extracts ratings, percentile, and best contest rank', () => {
	const profile = normalizeClistAccount(
		'codeforces',
		'niteshpatelsd',
		{
			handle: 'niteshpatelsd',
			resource: 'codeforces.com',
			rating: 1350,
			max_rating: 1410,
			n_contests: 12,
			resource_rank: 15000,
			total_count: 100000
		},
		[
			{ place: 2100, event: 'CF Div. 2', date: '2026-12-01', rating_change: 42 },
			{ place: 950, event: 'CF Div. 3', date: '2026-11-15', rating_change: 88 }
		],
		TIMESTAMP
	);
	assert.ok(profile);
	assert.equal(profile.available, true);
	assert.equal(profile.currentRating, 1350);
	assert.equal(profile.peakRating, 1410);
	assert.equal(profile.percentile, 15);
	assert.equal(profile.bestContestRank, 950);
	assert.equal(profile.bestContestName, 'CF Div. 3');
});

test('sortProfilesByBestRating ranks platforms by percentile / rating strength', () => {
	const cf = normalizeCodeforces(
		'u',
		{ status: 'OK', result: [{ handle: 'u', rating: 1005, maxRating: 1043 }] },
		{ status: 'OK', result: [] },
		TIMESTAMP
	);
	const lc = normalizeLeetCode(
		'u',
		{
			data: {
				matchedUser: { username: 'u', submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 290 }] } },
				userContestRanking: { attendedContestsCount: 5, rating: 1850, topPercentage: 6.5 },
				userContestRankingHistory: []
			}
		},
		TIMESTAMP
	);
	const ac = normalizeAtCoder('u', [], TIMESTAMP);
	const sorted = sortProfilesByBestRating([ac, cf, lc]);
	assert.equal(sorted[0].platform, 'leetcode');
	assert.equal(sorted[1].platform, 'codeforces');
	assert.equal(sorted[2].platform, 'atcoder');
});

test('Codeforces normalizer counts unique OK problems and sortProfiles supports solved/best-rank/contests', () => {
	const cf = normalizeCodeforces(
		'u',
		{ status: 'OK', result: [{ handle: 'u', rating: 977, maxRating: 1043 }] },
		{
			status: 'OK',
			result: [
				{
					contestId: 1,
					contestName: 'CF 1',
					handle: 'u',
					rank: 3274,
					ratingUpdateTimeSeconds: 1794760500,
					oldRating: 877,
					newRating: 1043
				}
			]
		},
		TIMESTAMP,
		undefined,
		{
			status: 'OK',
			result: [
				{ verdict: 'OK', problem: { contestId: 1, index: 'A', name: 'Two Sum' } },
				{ verdict: 'OK', problem: { contestId: 1, index: 'A', name: 'Two Sum' } },
				{ verdict: 'WRONG_ANSWER', problem: { contestId: 1, index: 'B', name: 'Three Sum' } },
				{ verdict: 'OK', problem: { contestId: 2, index: 'C', name: 'Tree' } }
			]
		}
	);
	assert.equal(cf.problemsSolved, 2);

	const lc = normalizeLeetCode(
		'u',
		{
			data: {
				matchedUser: { username: 'u', submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 290 }] } },
				userContestRanking: { attendedContestsCount: 5, rating: 1850, topPercentage: 6.5 },
				userContestRankingHistory: [
					{ attended: true, rating: 1850, ranking: 1200, trendDirection: 'UP', contest: { title: 'WC 1', startTime: 1790000000 } }
				]
			}
		},
		TIMESTAMP
	);

	assert.equal(sortProfiles([cf, lc], 'solved')[0].platform, 'leetcode');
	assert.equal(sortProfiles([cf, lc], 'best-rank')[0].platform, 'leetcode');
	assert.equal(sortProfiles([cf, lc], 'contests')[0].platform, 'leetcode');
});

test('getPlatformTier maps authentic rating tier colors per platform', () => {
	const cfNewbie = normalizeCodeforces(
		'u',
		{ status: 'OK', result: [{ handle: 'u', rating: 977, maxRating: 1043, rank: 'newbie' }] },
		{ status: 'OK', result: [] },
		TIMESTAMP
	);
	assert.deepEqual(getPlatformTier(cfNewbie), { label: 'Newbie', color: 'grey' });

	const cfExpert = normalizeCodeforces(
		'u',
		{ status: 'OK', result: [{ handle: 'u', rating: 1650, maxRating: 1650, rank: 'expert' }] },
		{ status: 'OK', result: [] },
		TIMESTAMP
	);
	assert.deepEqual(getPlatformTier(cfExpert), { label: 'Expert', color: 'blue' });

	const cc2Star = normalizeCodeChef(
		'u',
		`<div class="rating-number">1476</div><div class="rating-star">&#9733;&#9733;</div>`,
		TIMESTAMP
	);
	assert.deepEqual(getPlatformTier(cc2Star), { label: '2★', color: 'green' });

	const acGray = normalizeAtCoder(
		'u',
		[
			{
				IsRated: true,
				Place: 5000,
				OldRating: 0,
				NewRating: 11,
				Performance: 100,
				ContestScreenName: 'abc',
				ContestName: 'ABC',
				StartTime: '2026-10-01T00:00:00Z',
				EndTime: '2026-10-01T01:40:00Z'
			}
		],
		TIMESTAMP
	);
	assert.deepEqual(getPlatformTier(acGray), { label: 'Gray', color: 'grey' });
	assert.deepEqual(getRatingTier('codeforces', 1250), { label: 'Pupil', color: 'green' });
});

test('LeetCode, CodeChef, and AtCoder adapters extract badges and HTML rank metadata', () => {
	const lc = normalizeLeetCode(
		'niteshpatelsd',
		{
			data: {
				matchedUser: {
					username: 'niteshpatelsd',
					submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 290 }] },
					badges: [
						{
							id: '1',
							displayName: '100 Days Badge 2026',
							icon: 'https://assets.leetcode.com/static_assets/others/100_1080_1080.png',
							creationDate: '2026-09-08'
						},
						{
							id: '2',
							displayName: '50 Days Badge 2026',
							icon: '/static/assets/50.png',
							creationDate: '2026-07-04'
						}
					]
				},
				userContestRanking: null,
				userContestRankingHistory: []
			}
		},
		TIMESTAMP
	);
	assert.equal(lc.badges?.length, 2);
	assert.equal(lc.badges?.[0].name, '100 Days Badge 2026');
	assert.equal(lc.badges?.[1].iconUrl, 'https://leetcode.com/static/assets/50.png');

	const cc = normalizeCodeChef(
		'niteshpatelsd',
		`
		<div class="user-league-container"><img src="https://cdn.codechef.com/images/league-2.svg" alt="Bronze League"><span class="tooltip">Bronze League</span></div>
		<div class="rating-number">1476</div>
		<div class="rating-star">&#9733;&#9733;</div>
		<div class='badge'><div class='badge__image'><img src='https://cdn.codechef.com/images/badges/problem/bronze.svg'/></div><div><p class='badge__title'>Problem Solver - Bronze Badge</p><p class='badge__description'>Received for solving 50 Problems</p></div></div>
		`,
		TIMESTAMP
	);
	assert.equal(cc.badges?.length, 2);
	assert.equal(cc.badges?.[0].name, 'Bronze League');
	assert.equal(cc.badges?.[1].name, 'Problem Solver - Bronze Badge');

	const ac = normalizeAtCoder(
		'niteshpatelsd',
		[
			{
				IsRated: true,
				Place: 5000,
				OldRating: 0,
				NewRating: 11,
				Performance: 100,
				ContestScreenName: 'abc',
				ContestName: 'ABC',
				StartTime: '2026-10-01T00:00:00Z',
				EndTime: '2026-10-01T01:40:00Z'
			}
		],
		TIMESTAMP,
		undefined,
		`<table><tr><th>Rank</th><td>96634th <span class="gray">(Top 77.21%)</span></td></tr><tr><th>Highest Rating</th><td>11 ― 16 Kyu</td></tr></table>`
	);
	assert.equal(ac.globalRank, 96634);
	assert.equal(ac.percentile, 77.21);
	assert.equal(ac.rankTitle, '16 Kyu');

	const lcKnight = normalizeLeetCode(
		'knight_user',
		{
			data: {
				matchedUser: {
					username: 'knight_user',
					submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 500 }] }
				},
				userContestRanking: {
					attendedContestsCount: 18,
					rating: 1920,
					topPercentage: 11.4,
					badge: { name: 'Knight', icon: '/static/images/badges/knight.png' }
				},
				userContestRankingHistory: []
			}
		},
		TIMESTAMP
	);
	assert.equal(lcKnight.rankTitle, 'Knight');
	assert.equal(lcKnight.rankBadgeIconUrl, 'https://leetcode.com/static/images/badges/knight.png');
	assert.deepEqual(getPlatformTier(lcKnight), { label: 'Knight', color: 'green' });
});

test('getTopPlatformBadges caps at 3 best badges and fills highlights for all platforms', () => {
	const lcMany = normalizeLeetCode(
		'u',
		{
			data: {
				matchedUser: {
					username: 'u',
					submitStatsGlobal: { acSubmissionNum: [{ difficulty: 'All', count: 290 }] },
					badges: [
						{ id: '1', displayName: 'DCC Oct 2026' },
						{ id: '2', displayName: '50 Days Badge 2026' },
						{ id: '3', displayName: '100 Days Badge 2026' },
						{ id: '4', displayName: '200 Days Badge 2026' }
					]
				},
				userContestRanking: null,
				userContestRankingHistory: []
			}
		},
		TIMESTAMP
	);
	assert.equal(getSortedOfficialBadges(lcMany).length, 4);
	assert.deepEqual(
		getTopPlatformBadges(lcMany, 3).map((b) => b.name),
		['200 Days Badge 2026', '100 Days Badge 2026', '50 Days Badge 2026']
	);

	const cf = normalizeCodeforces(
		'u',
		{ status: 'OK', result: [{ handle: 'u', rating: 977, maxRating: 1043 }] },
		{
			status: 'OK',
			result: [
				{
					contestId: 1,
					contestName: 'CF 1',
					handle: 'u',
					rank: 3274,
					ratingUpdateTimeSeconds: 1794760500,
					oldRating: 877,
					newRating: 1043
				}
			]
		},
		TIMESTAMP,
		undefined,
		{
			status: 'OK',
			result: [{ verdict: 'OK', problem: { contestId: 1, index: 'A', name: 'A' } }]
		}
	);
	assert.deepEqual(
		getTopPlatformBadges(cf, 3).map((b) => b.name),
		['Best Rank #3,274', '1 Solved', '1 Contests']
	);
});
