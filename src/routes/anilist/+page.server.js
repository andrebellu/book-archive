import { getSeries } from '$lib/server/queries.js';
import { defaultUser, getViewer, hasToken } from '$lib/server/anilist.js';

export async function load() {
	const token = hasToken();
	const [series, viewer] = await Promise.all([
		getSeries(),
		token ? getViewer().catch((e) => ({ error: e.message })) : null
	]);
	return {
		token,
		viewer,
		defaultUser: defaultUser() || (viewer && !viewer.error ? viewer.name : ''),
		local: series.map((s) => ({
			id: s.id,
			titolo: s.titolo,
			tipo: s.tipo,
			id_anilist: s.id_anilist ?? null,
			stato: s.stato,
			episodio_corrente: s.episodio_corrente ?? 0
		}))
	};
}
