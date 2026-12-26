import { json } from '@sveltejs/kit';
import { pool, ready } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { pickUpdates } from '$lib/server/util.js';
import { hasToken, saveEntry } from '$lib/server/anilist.js';

const FIELDS = [
	'titolo',
	'cover',
	'genere',
	'anno_inizio',
	'anno_fine',
	'voto_personale',
	'stagioni',
	'stagione_corrente',
	'episodio_corrente',
	'totale_stagioni',
	'episodi_totali',
	'stato',
	'tipo',
	'id_tmdb',
	'id_anilist'
];
const SYNCED = ['stato', 'episodio_corrente', 'voto_personale'];

export async function POST({ request }) {
	await ready();
	try {
		const body = await request.json();
		if (!body.id) return json({ error: 'Manca id' }, { status: 400 });

		const { sets, params } = pickUpdates(body, FIELDS);
		if (sets.length === 0) return json({ error: 'Nessun campo da aggiornare' }, { status: 400 });

		await pool.query(`UPDATE serie_tv SET ${sets.join(', ')} WHERE id = ?`, [...params, body.id]);
		invalidate('series');

		// Se collegata ad AniList e c'è il token, allinea anche la lista AniList.
		let anilist = null;
		if (hasToken() && body.sync !== false && SYNCED.some((f) => body[f] !== undefined)) {
			const [[s]] = await pool.query('SELECT * FROM serie_tv WHERE id = ?', [body.id]);
			if (s?.id_anilist) {
				try {
					await saveEntry({
						mediaId: s.id_anilist,
						stato: s.stato ?? 'da iniziare',
						progress: s.episodio_corrente ?? 0,
						voto: s.voto_personale
					});
					anilist = 'ok';
				} catch (err) {
					console.error('[AniList] sync:', err.message);
					anilist = err.message;
				}
			}
		}
		return json({ success: true, anilist });
	} catch (err) {
		console.error('[API] Errore update serie:', err);
		return json({ error: 'Errore update', details: err.message }, { status: 500 });
	}
}
