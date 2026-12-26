import { json } from '@sveltejs/kit';
import { getAuthors } from '$lib/server/queries.js';

export async function GET() {
	return json(await getAuthors());
}
