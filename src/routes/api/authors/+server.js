import { json } from '@sveltejs/kit';
import { pool } from '$lib/server/db.js';

/** @type {import('./$types').RequestHandler} */
export async function GET() {
    const [rows] = await pool.query('SELECT * FROM authors ORDER BY name ASC');
    return json(rows);
}
