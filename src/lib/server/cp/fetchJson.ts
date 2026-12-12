import type { ProviderErrorCode } from '#lib/cp/types';

export interface FetchResult<T> {
	ok: boolean;
	status: number;
	data: T | null;
	errorCode?: ProviderErrorCode;
}

export async function fetchJson<T>(
	url: string,
	init: RequestInit = {},
	timeoutMs = 8000
): Promise<FetchResult<T>> {
	try {
		const response = await fetch(url, {
			...init,
			signal: AbortSignal.timeout(timeoutMs)
		});

		if (response.status === 404) {
			return { ok: false, status: 404, data: null, errorCode: 'not-found' };
		}
		if (response.status === 429) {
			return { ok: false, status: 429, data: null, errorCode: 'rate-limited' };
		}
		if (!response.ok) {
			return { ok: false, status: response.status, data: null, errorCode: 'upstream-error' };
		}

		const data = (await response.json()) as T;
		return { ok: true, status: response.status, data };
	} catch {
		return { ok: false, status: 0, data: null, errorCode: 'upstream-error' };
	}
}

export function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
