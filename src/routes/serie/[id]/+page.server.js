import { error } from '@sveltejs/kit';
import { getSeries } from '$lib/server/queries.js';
import { hasToken } from '$lib/server/anilist.js';

export async function load({ params }) {
	const serie = (await getSeries()).find((s) => s.id === Number(params.id));
	if (!serie) error(404, 'Serie non trovata');
	return { serie, anilistToken: hasToken() };
}
