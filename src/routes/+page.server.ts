import { getCompetitiveProgrammingData } from '#lib/server/cp';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const cp = await getCompetitiveProgrammingData();
	return { cp };
};
