import { error } from '@sveltejs/kit';
import { getAuthors, getBooks } from '$lib/server/queries.js';

export async function load({ params }) {
	const [books, authors] = await Promise.all([getBooks(), getAuthors()]);
	const book = books.find((b) => b.id === Number(params.id));
	if (!book) error(404, 'Libro non trovato');
	const others = books.filter((b) => b.author_id && b.author_id === book.author_id && b.id !== book.id).slice(0, 6);
	const shelves = [...new Set(books.map((b) => b.shelf).filter(Boolean))];
	return { book, authors, others, shelves };
}
