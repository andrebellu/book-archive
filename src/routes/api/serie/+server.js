import { json } from '@sveltejs/kit';
import { getSeries } from '$lib/server/queries.js';

export async function GET() {
	try {
		return json(await getSeries());
	} catch (err) {
		console.error('[API] Errore recupero serie:', err);
		return json({ error: 'Errore interno' }, { status: 500 });
	}
}
