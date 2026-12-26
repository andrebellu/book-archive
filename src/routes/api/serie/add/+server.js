import { json } from '@sveltejs/kit';
import { pool, ready } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { nil } from '$lib/server/util.js';

export async function POST({ request }) {
	await ready();
	try {
		const b = await request.json();
		if (!b.titolo?.trim()) return json({ error: 'Manca il titolo' }, { status: 400 });

		const row = {
			titolo: b.titolo.trim(),
			cover: nil(b.cover),
			genere: nil(b.genere),
			anno_inizio: nil(b.anno_inizio),
			anno_fine: nil(b.anno_fine),
			voto_personale: nil(b.voto_personale) || null,
			tipo: Number(b.tipo) === 1 ? 1 : 0,
			stagioni: Number(b.stagioni) || 0,
			totale_stagioni: Number(b.stagioni) || 1,
			stagione_corrente: Number(b.stagione_corrente) || 1,
			episodio_corrente: Number(b.episodio_corrente) || 0,
			episodi_totali: Number(b.episodi_totali) || 0,
			stato: nil(b.stato),
			id_tmdb: nil(b.id_tmdb),
			id_anilist: nil(b.id_anilist)
		};
		const cols = Object.keys(row);
		const [result] = await pool.query(
			`INSERT INTO serie_tv (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
			Object.values(row)
		);
		invalidate('series');
		return json({ id: result.insertId, ...row }, { status: 201 });
	} catch (err) {
		console.error('[API] Errore inserimento serie:', err);
		return json({ error: 'Errore interno', details: err.message }, { status: 500 });
	}
}
