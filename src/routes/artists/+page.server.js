import { getAuthors } from '$lib/server/queries.js';

export async function load() {
	return { authors: await getAuthors() };
}
