import { json } from '@sveltejs/kit';
import { pool, ready } from '$lib/server/db.js';
import { invalidate } from '$lib/server/cache.js';
import { statusToLocal } from '$lib/server/anilist.js';

/**
 * body: { items: [{ localId?: number, status, progress, score, media }] }
 * - con localId: collega la serie esistente ad AniList e aggiorna progresso/stato/voto
 * - senza: crea una nuova riga anime
 */
export async function POST({ request }) {
	await ready();
	const { items } = await request.json();
	if (!Array.isArray(items) || items.length === 0) {
		return json({ error: 'Nessun elemento' }, { status: 400 });
	}

	let created = 0;
	let linked = 0;
	const rows = [];
	const conn = await pool.getConnection();
	try {
		await conn.beginTransaction();
		for (const it of items) {
			const m = it.media;
			const stato = statusToLocal(it.status);
			const voto = it.score ? Math.max(1, Math.min(5, Math.round(it.score / 20))) : null;
			const progress = Number(it.progress) || 0;
			if (it.localId) {
				await conn.query(
					`UPDATE serie_tv SET id_anilist = ?, stato = ?, episodio_corrente = ?, stagione_corrente = 1,
					 voto_personale = COALESCE(?, voto_personale), episodi_totali = COALESCE(?, episodi_totali),
					 cover = COALESCE(cover, ?), tipo = 1 WHERE id = ?`,
					[m.id, stato, progress, voto, m.episodes, m.cover, it.localId]
				);
				linked++;
			} else {
				rows.push([m.title, m.cover, m.genres?.join(', ') || null, m.year_start, m.year_end, voto, 1, 1, 1, 1, progress, m.episodes ?? 0, stato, m.id]);
			}
		}
		// Un INSERT multiriga ogni 500 voci: via Tailscale ogni query costa ~70 ms.
		for (let i = 0; i < rows.length; i += 500) {
			await conn.query(
				`INSERT INTO serie_tv (titolo, cover, genere, anno_inizio, anno_fine, voto_personale, tipo,
				 stagioni, totale_stagioni, stagione_corrente, episodio_corrente, episodi_totali, stato, id_anilist) VALUES ?`,
				[rows.slice(i, i + 500)]
			);
		}
		created = rows.length;
		await conn.commit();
	} catch (err) {
		await conn.rollback();
		console.error('[AniList] import:', err);
		return json({ error: err.message }, { status: 500 });
	} finally {
		conn.release();
		invalidate('series');
	}
	return json({ created, linked });
}
