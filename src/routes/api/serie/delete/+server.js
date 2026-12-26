import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';

export async function POST({ request }) {
	try {
		const { ids } = await request.json();
		if (!Array.isArray(ids) || ids.length === 0) return json({ error: 'ids mancanti' }, { status: 400 });
		await pool.query(`DELETE FROM serie_tv WHERE id IN (${ids.map(() => '?').join(',')})`, ids);
		invalidate('series');
		return json({ success: true, deletedCount: ids.length });
	} catch (err) {
		console.error('[API] Errore eliminazione serie:', err);
		return json({ error: 'Errore interno', details: err.message }, { status: 500 });
	}
}
