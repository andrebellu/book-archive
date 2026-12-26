import { json } from '@sveltejs/kit';
import { pool, ready } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { getAnime } from '$lib/server/anilist.js';

/**
 * Collega (se serve) e aggiorna i metadati da AniList: cover, episodi totali, generi, anni.
 * Non tocca progresso, stato e voto. body: { id, anilistId? }
 */
export async function POST({ request }) {
	await ready();
	const { id, anilistId } = await request.json();
	const [[s]] = await pool.query('SELECT id, id_anilist FROM serie_tv WHERE id = ?', [id]);
	if (!s) return json({ error: 'Serie non trovata' }, { status: 404 });
	const mediaId = Number(anilistId) || s.id_anilist;
	if (!mediaId) return json({ error: 'Serie non collegata ad AniList' }, { status: 400 });
	try {
		const m = await getAnime(mediaId);
		await pool.query(
			`UPDATE serie_tv SET id_anilist = ?, cover = COALESCE(?, cover), episodi_totali = COALESCE(?, episodi_totali),
			 genere = COALESCE(?, genere), anno_inizio = COALESCE(?, anno_inizio), anno_fine = COALESCE(?, anno_fine), tipo = 1
			 WHERE id = ?`,
			[m.id, m.cover, m.episodes, m.genres.join(', ') || null, m.year_start, m.year_end, id]
		);
		invalidate('series');
		return json({ media: m });
	} catch (err) {
		return json({ error: err.message }, { status: 502 });
	}
}
