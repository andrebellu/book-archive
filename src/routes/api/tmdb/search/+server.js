import { json } from '@sveltejs/kit';
import { env } from '$lib/server/env.js';

export async function GET({ url }) {
	const query = url.searchParams.get('q')?.trim();
	if (!query) return json({ results: [] });
	if (!env.TMDB_API_KEY) return json({ error: 'TMDB_API_KEY non impostata nel .env', results: [] }, { status: 400 });

	try {
		const tmdbUrl = `https://api.themoviedb.org/3/search/multi?api_key=${env.TMDB_API_KEY}&language=it-IT&query=${encodeURIComponent(query)}&page=1&include_adult=false`;
		const res = await fetch(tmdbUrl, { signal: AbortSignal.timeout(10_000) });
		if (!res.ok) throw new Error(`TMDB ${res.status}`);
		const data = await res.json();
		const results = data.results
			.filter((i) => i.media_type === 'tv' || i.media_type === 'movie')
			.map((i) => ({
				id: i.id,
				title: i.title || i.name,
				original_title: i.original_title || i.original_name,
				overview: i.overview,
				poster_path: i.poster_path ? `https://image.tmdb.org/t/p/w342${i.poster_path}` : null,
				release_date: i.release_date || i.first_air_date,
				original_language: i.original_language,
				media_type: i.media_type
			}));
		return json({ results });
	} catch (err) {
		console.error('[API] TMDB:', err.message);
		return json({ error: 'Ricerca TMDB non riuscita', results: [] }, { status: 502 });
	}
}
