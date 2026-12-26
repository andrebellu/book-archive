import { json } from '@sveltejs/kit';
import { searchAnime } from '$lib/server/anilist.js';

export async function GET({ url }) {
	const q = url.searchParams.get('q')?.trim();
	if (!q || q.length < 2) return json({ results: [] });
	try {
		return json({ results: await searchAnime(q) });
	} catch (err) {
		console.error('[AniList] ricerca:', err.message);
		return json({ error: err.message, results: [] }, { status: 502 });
	}
}
