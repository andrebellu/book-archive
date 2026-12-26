import { getBooks, getSeries } from '$lib/server/queries.js';

export async function load() {
	// Due query in parallelo (e spesso già in cache) invece di quattro in sequenza.
	const [books, series] = await Promise.all([getBooks(), getSeries()]).catch((err) => {
		console.error('Home:', err.message);
		return [[], []];
	});

	const byNewest = (a, b) => b.id - a.id;
	return {
		counts: {
			books: books.length,
			reading: books.filter((b) => b.reading_status === 'reading').length,
			series: series.filter((s) => s.tipo !== 1).length,
			anime: series.filter((s) => s.tipo === 1).length,
			watching: series.filter((s) => s.stato === 'in corso').length
		},
		watching: series.filter((s) => s.stato === 'in corso').sort(byNewest).slice(0, 12),
		reading: books.filter((b) => b.reading_status === 'reading').slice(0, 12),
		recentSeries: [...series].sort(byNewest).slice(0, 6),
		recentBooks: [...books].sort(byNewest).slice(0, 6)
	};
}
