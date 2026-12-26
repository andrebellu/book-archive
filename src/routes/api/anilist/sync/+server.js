import { json } from '@sveltejs/kit';
import { pool, ready } from '$lib/server/db.js';
import { hasToken, saveEntry } from '$lib/server/anilist.js';

/** Invia a AniList progresso, stato e voto della serie locale. body: { id } */
export async function POST({ request }) {
	await ready();
	if (!hasToken()) return json({ error: 'ANILIST_TOKEN non impostato nel .env' }, { status: 400 });
	const { id } = await request.json();
	const [[s]] = await pool.query('SELECT * FROM serie_tv WHERE id = ?', [id]);
	if (!s?.id_anilist) return json({ error: 'Serie non collegata ad AniList' }, { status: 400 });
	try {
		const entry = await saveEntry({
			mediaId: s.id_anilist,
			stato: s.stato ?? 'da iniziare',
			progress: s.episodio_corrente ?? 0,
			voto: s.voto_personale
		});
		return json({ entry });
	} catch (err) {
		return json({ error: err.message }, { status: 502 });
	}
}
