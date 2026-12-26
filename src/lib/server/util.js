/** '' / 'NULL' / undefined -> null */
export const nil = (v) => (v === '' || v === 'NULL' || v === undefined ? null : v);

/** Costruisce "col = ?" solo per i campi presenti nel body. */
export function pickUpdates(body, fields) {
	const sets = [];
	const params = [];
	for (const f of fields) {
		if (body[f] !== undefined) {
			sets.push(`${f} = ?`);
			params.push(body[f] === '' ? null : body[f]);
		}
	}
	return { sets, params };
}
