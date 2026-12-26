import { getSeries } from '$lib/server/queries.js';

export async function load() {
	return { series: await getSeries() };
}
