import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';

const STATI = ['in corso', 'completa', 'da iniziare', 'droppata'];

export async function POST({ request }) {
	try {
		const { ids, updates } = await request.json();
		if (!Array.isArray(ids) || ids.length === 0) return json({ error: 'ids mancanti' }, { status: 400 });
		if (!STATI.includes(updates?.stato)) return json({ error: 'Stato non valido' }, { status: 400 });
		await pool.query(`UPDATE serie_tv SET stato = ? WHERE id IN (${ids.map(() => '?').join(',')})`, [
			updates.stato,
			...ids
		]);
		invalidate('series');
		return json({ success: true, count: ids.length });
	} catch (err) {
		console.error('[API] Bulk update error:', err);
		return json({ error: 'Errore interno', details: err.message }, { status: 500 });
	}
}
