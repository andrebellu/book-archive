// Cache in memoria per le liste (libri, serie, autori). Il DB è remoto e i dati
// cambiano solo dalle nostre API, che chiamano invalidate() dopo ogni scrittura.
// Il TTL è una rete di sicurezza per modifiche fatte direttamente sul DB.
const TTL = 60_000;
const store = new Map();

/**
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
export function cached(key, fn) {
	const hit = store.get(key);
	if (hit && Date.now() - hit.at < TTL) return hit.value;
	const value = fn();
	store.set(key, { at: Date.now(), value });
	value.catch(() => store.delete(key));
	return value;
}

/** @param {...string} prefixes */
export function invalidate(...prefixes) {
	for (const key of store.keys()) {
		if (prefixes.some((p) => key.startsWith(p))) store.delete(key);
	}
}
