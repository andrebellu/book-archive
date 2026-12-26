import { getAuthors, getBooks } from '$lib/server/queries.js';

// Un solo caricamento: ricerca, filtri e ordinamento avvengono nel browser,
// quindi digitare non fa più una query al DB per ogni lettera.
export async function load() {
	const [books, authors] = await Promise.all([getBooks(), getAuthors()]);
	return { books, authors };
}
