import mysql from 'mysql2/promise';
import { building } from '$app/environment';
import { env } from './env.js';

// Il DB sta sul NAS e ci si arriva via Tailscale: aprire una connessione costa ~0,5 s,
// ogni query ~60-100 ms. Quindi: connessioni tenute aperte a lungo (keep-alive, idle
// timeout alto) e query in parallelo/accorpate nei loader.
export const pool = mysql.createPool({
	host: env.DB_HOST_LOCAL,
	port: env.DB_PORT ? Number(env.DB_PORT) : 3306,
	user: env.DB_USER,
	password: env.DB_PASSWORD,
	database: env.DB_NAME,
	charset: 'utf8mb4',
	connectionLimit: 6,
	maxIdle: 6,
	idleTimeout: 30 * 60 * 1000,
	enableKeepAlive: true,
	keepAliveInitialDelay: 10_000,
	// Il NAS usa caching_sha2_password: serve la chiave pubblica RSA del server.
	// Ok su connessione non TLS perché il traffico è già cifrato da Tailscale.
	allowPublicKeyRetrieval: true
});

/**
 * Migrazioni additive e idempotenti (solo colonne nuove, nullable).
 * Partono una volta all'avvio; se falliscono il sito funziona lo stesso,
 * semplicemente senza le funzioni AniList.
 */
async function ensureSchema() {
	if (building || env.SKIP_MIGRATIONS === '1') return;
	const t0 = Date.now();
	try {
		const [cols] = await pool.query(
			"SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'serie_tv'"
		);
		const have = new Set(cols.map((r) => r.c));
		if (!have.has('id_anilist')) {
			await pool.query('ALTER TABLE serie_tv ADD COLUMN id_anilist INT NULL');
			console.log('[DB] Aggiunta colonna serie_tv.id_anilist');
		}
		console.log(`[DB] Pronto (${Date.now() - t0} ms)`);
	} catch (err) {
		console.error('[DB] Controllo schema fallito:', err.message);
	}
}

let schemaPromise;
/** Da attendere prima delle query che usano colonne nuove. Lazy: mai durante la build. */
export const ready = () => (schemaPromise ??= ensureSchema());
