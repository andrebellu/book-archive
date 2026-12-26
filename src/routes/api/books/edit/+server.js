import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { pickUpdates } from '$lib/server/util.js';

const FIELDS = ['title', 'cover', 'publisher', 'genre', 'shelf', 'short_description', 'reading_status', 'is_borrowed', 'author_id'];

export async function POST({ request }) {
	try {
		const body = await request.json();
		if (!body.id) return json({ error: 'Manca id' }, { status: 400 });
		if (body.is_borrowed !== undefined) body.is_borrowed = body.is_borrowed ? 1 : 0;
		const { sets, params } = pickUpdates(body, FIELDS);
		if (sets.length === 0) return json({ error: 'Nessun campo da aggiornare' }, { status: 400 });
		await pool.query(`UPDATE books SET ${sets.join(', ')} WHERE id = ?`, [...params, body.id]);
		invalidate('books', 'authors');
		return json({ success: true });
	} catch (err) {
		return json({ error: 'Errore update', details: err.message }, { status: 500 });
	}
}
