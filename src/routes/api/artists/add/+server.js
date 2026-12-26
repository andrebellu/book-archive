import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request }) {
    try {
        let { name, surname, pic } = await request.json();

        if (!name) {
            return json({ error: 'Missing name' }, { status: 400 });
        }

        if (surname === '' || surname === undefined) surname = null;
        if (pic === '' || pic === undefined) pic = null;

        const [result] = await pool.query(
            `INSERT INTO authors (name, surname, pic) VALUES (?, ?, ?)`,
            [name, surname, pic]
        );

        return json({ id: result.insertId, name, surname, pic }, { status: 201 });
    } catch (err) {
        console.error('[API] Errore inserimento autore:', err);
        return json({ error: 'Errore interno', details: err.message }, { status: 500 });
    }
}
