import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { nil } from '$lib/server/util.js';

export async function POST({ request }) {
	try {
		const b = await request.json();
		const row = {
			title: b.title?.trim(),
			cover: nil(b.cover),
			short_description: nil(b.short_description),
			reading_status: nil(b.reading_status) ?? 'unread',
			author_id: nil(b.author_id),
			genre: nil(b.genre),
			shelf: nil(b.shelf),
			is_borrowed: b.is_borrowed ? 1 : 0,
			publisher: nil(b.publisher)
		};
		if (!row.title || !row.author_id) return json({ error: 'Mancano titolo o autore' }, { status: 400 });

		const cols = Object.keys(row);
		const [result] = await pool.query(
			`INSERT INTO books (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
			Object.values(row)
		);
		invalidate('books', 'authors');
		return json({ id: result.insertId, ...row }, { status: 201 });
	} catch (err) {
		console.error('[API] Errore inserimento libro:', err);
		return json({ error: 'Errore interno', details: err.message }, { status: 500 });
	}
}
