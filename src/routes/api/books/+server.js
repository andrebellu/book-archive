import { json } from '@sveltejs/kit';
import { getBooks } from '$lib/server/queries.js';

// Ricerca, filtri e ordinamento ora avvengono nel browser: qui restituiamo tutto.
export async function GET() {
	try {
		return json(await getBooks());
	} catch (err) {
		console.error('[API] Error fetching books:', err);
		return json({ error: 'Internal Server Error' }, { status: 500 });
	}
}
