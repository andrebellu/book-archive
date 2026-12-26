import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { nil } from '$lib/server/util.js';

export async function POST({ request }) {
	try {
		const b = await request.json();
		const name = b.name?.trim();
		if (!name) return json({ error: 'Manca il nome' }, { status: 400 });
		const surname = nil(b.surname?.trim());
		const pic = nil(b.pic?.trim());
		const [result] = await pool.query('INSERT INTO authors (name, surname, pic) VALUES (?, ?, ?)', [name, surname, pic]);
		invalidate('authors', 'books');
		return json({ id: result.insertId, name, surname, pic, book_count: 0 }, { status: 201 });
	} catch (err) {
		console.error('[API] Errore inserimento autore:', err);
		return json({ error: 'Errore interno', details: err.message }, { status: 500 });
	}
}
