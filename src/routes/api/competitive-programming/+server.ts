import { json } from '@sveltejs/kit';
import { getCompetitiveProgrammingData } from '#lib/server/cp';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const forceRefresh = url.searchParams.get('refresh') === '1';
	const data = await getCompetitiveProgrammingData({ forceRefresh });

	return json(data, {
		headers: {
			'cache-control': forceRefresh ? 'no-store' : `public, max-age=${Math.min(data.cache.maxAgeSeconds, 300)}`
		}
	});
};
