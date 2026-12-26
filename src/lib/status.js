export const BOOK_STATUS = {
	reading: { label: 'In lettura', dot: 'bg-amber' },
	unread: { label: 'Da leggere', dot: 'bg-fg-3' },
	read: { label: 'Letto', dot: 'bg-ok' },
	wishlist: { label: 'Wishlist', dot: 'bg-[#8fa3c4]' }
};

export const SERIE_STATUS = {
	'in corso': { label: 'In corso', dot: 'bg-amber' },
	'da iniziare': { label: 'Da iniziare', dot: 'bg-fg-3' },
	completa: { label: 'Completata', dot: 'bg-ok' },
	droppata: { label: 'Abbandonata', dot: 'bg-bad' }
};

export const bookStatus = (s) => BOOK_STATUS[s] ?? BOOK_STATUS.unread;
export const serieStatus = (s) => SERIE_STATUS[s] ?? { label: 'Senza stato', dot: 'bg-ink-700' };

/** Normalizza per ricerche: minuscolo, senza accenti e punteggiatura. */
export function norm(str) {
	return (str ?? '')
		.toString()
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.replace(/[^\p{L}\p{N}\s]/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Tutte le parole della query compaiono nel testo. */
export const matches = (text, query) => {
	const q = norm(query);
	if (!q) return true;
	const t = norm(text);
	return q.split(' ').every((w) => t.includes(w));
};

/** Avanzamento 0..1 di una serie, se calcolabile. */
export function serieProgress(s) {
	if (s.stato !== 'in corso') return null;
	if (s.episodi_totali > 0) return Math.min(1, (s.episodio_corrente || 0) / s.episodi_totali);
	const tot = s.totale_stagioni || s.stagioni;
	if (tot > 1) return Math.min(1, ((s.stagione_corrente || 1) - 1) / tot);
	return null;
}

/** "S2 · Ep 5" oppure "Ep 5 di 12" */
export function serieProgressLabel(s) {
	const ep = s.episodio_corrente || 0;
	if (s.id_anilist || s.tipo === 1) {
		return s.episodi_totali ? `Ep ${ep} di ${s.episodi_totali}` : `Ep ${ep}`;
	}
	return `S${s.stagione_corrente || 1} · Ep ${ep}`;
}

export const splitList = (v) =>
	(v ?? '')
		.split(',')
		.map((x) => x.trim())
		.filter(Boolean);
