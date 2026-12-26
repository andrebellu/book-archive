import { json } from '@sveltejs/kit';
import { getUserList } from '$lib/server/anilist.js';

export async function GET({ url }) {
	const user = url.searchParams.get('user')?.trim();
	if (!user) return json({ error: 'Manca il nome utente' }, { status: 400 });
	try {
		return json({ entries: await getUserList(user) });
	} catch (err) {
		const notFound = err.status === 404 || /not found|private/i.test(err.message);
		return json(
			{ error: notFound ? 'Utente non trovato o lista privata' : err.message },
			{ status: notFound ? 404 : 502 }
		);
	}
}
