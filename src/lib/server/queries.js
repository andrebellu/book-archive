import { pool, ready } from './db.js';
import { cached } from './cache.js';

export async function getBooks() {
	return cached('books', async () => {
		const [rows] = await pool.query(
			`SELECT b.*, TRIM(CONCAT(COALESCE(a.name, ''), ' ', COALESCE(a.surname, ''))) AS author_name
			 FROM books b LEFT JOIN authors a ON a.id = b.author_id
			 ORDER BY b.title ASC`
		);
		return rows;
	});
}

export async function getAuthors() {
	return cached('authors', async () => {
		const [rows] = await pool.query(
			`SELECT a.*, COUNT(b.id) AS book_count
			 FROM authors a LEFT JOIN books b ON b.author_id = a.id
			 GROUP BY a.id ORDER BY a.name ASC, a.surname ASC`
		);
		return rows;
	});
}

export async function getSeries() {
	await ready();
	return cached('series', async () => {
		const [rows] = await pool.query('SELECT * FROM serie_tv ORDER BY titolo ASC');
		return rows;
	});
}
