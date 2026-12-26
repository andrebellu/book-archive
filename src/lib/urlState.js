import { replaceState } from '$app/navigation';

/** Aggiorna la query string senza rilanciare il load (niente round trip al DB). */
export function setParams(current, values) {
	const url = new URL(current);
	for (const [k, v] of Object.entries(values)) {
		if (v === '' || v === null || v === undefined) url.searchParams.delete(k);
		else url.searchParams.set(k, v);
	}
	if (url.href !== current.href) replaceState(url, {});
}
