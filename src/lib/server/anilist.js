import { env } from './env.js';

const ENDPOINT = 'https://graphql.anilist.co';

const MEDIA_FIELDS = `
	id
	title { romaji english }
	coverImage { large extraLarge }
	episodes
	format
	status
	season
	seasonYear
	startDate { year }
	endDate { year }
	genres
	averageScore
	siteUrl
`;

export class AniListError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

/**
 * @param {string} query
 * @param {Record<string, unknown>} variables
 * @param {{ auth?: boolean }} [opts]
 */
async function gql(query, variables = {}, opts = {}) {
	const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
	if (opts.auth) {
		if (!env.ANILIST_TOKEN) throw new AniListError('ANILIST_TOKEN non impostato', 401);
		headers.Authorization = `Bearer ${env.ANILIST_TOKEN}`;
	}
	const res = await fetch(ENDPOINT, {
		method: 'POST',
		headers,
		body: JSON.stringify({ query, variables }),
		signal: AbortSignal.timeout(10_000)
	});
	const body = await res.json().catch(() => ({}));
	if (!res.ok || body.errors) {
		const msg = body.errors?.map((e) => e.message).join('; ') || `HTTP ${res.status}`;
		throw new AniListError(msg, res.status);
	}
	return body.data;
}

/** Forma comune usata dal resto dell'app. */
export function normalizeMedia(m) {
	return {
		id: m.id,
		title: m.title.english || m.title.romaji,
		title_romaji: m.title.romaji,
		cover: m.coverImage?.extraLarge || m.coverImage?.large || null,
		cover_small: m.coverImage?.large || null,
		episodes: m.episodes ?? null,
		format: m.format,
		status: m.status,
		year_start: m.startDate?.year ?? m.seasonYear ?? null,
		year_end: m.endDate?.year ?? null,
		genres: m.genres ?? [],
		score: m.averageScore ?? null,
		url: m.siteUrl
	};
}

// Stati AniList <-> stati locali (serie_tv.stato)
const TO_LOCAL = {
	CURRENT: 'in corso',
	REPEATING: 'in corso',
	PAUSED: 'in corso',
	COMPLETED: 'completa',
	PLANNING: 'da iniziare',
	DROPPED: 'droppata'
};
const TO_ANILIST = {
	'in corso': 'CURRENT',
	completa: 'COMPLETED',
	'da iniziare': 'PLANNING',
	droppata: 'DROPPED'
};
export const statusToLocal = (s) => TO_LOCAL[s] ?? 'da iniziare';
export const statusToAniList = (s) => TO_ANILIST[s] ?? 'PLANNING';

const searchCache = new Map();

/** @param {string} search */
export async function searchAnime(search) {
	const key = search.trim().toLowerCase();
	const hit = searchCache.get(key);
	if (hit && Date.now() - hit.at < 10 * 60_000) return hit.value;
	const data = await gql(
		`query ($search: String) {
			Page(perPage: 12) { media(search: $search, type: ANIME, sort: SEARCH_MATCH) { ${MEDIA_FIELDS} } }
		}`,
		{ search }
	);
	const value = data.Page.media.map(normalizeMedia);
	searchCache.set(key, { at: Date.now(), value });
	if (searchCache.size > 200) searchCache.delete(searchCache.keys().next().value);
	return value;
}

/** @param {number} id */
export async function getAnime(id) {
	const data = await gql(`query ($id: Int) { Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} } }`, { id });
	return normalizeMedia(data.Media);
}

/** Lista anime pubblica di un utente (le liste personalizzate sono duplicati, le saltiamo). */
export async function getUserList(userName) {
	const data = await gql(
		`query ($userName: String) {
			MediaListCollection(userName: $userName, type: ANIME) {
				lists { isCustomList entries { status progress score(format: POINT_100) updatedAt media { ${MEDIA_FIELDS} } } }
			}
		}`,
		{ userName }
	);
	const seen = new Set();
	const entries = [];
	for (const list of data.MediaListCollection.lists) {
		if (list.isCustomList) continue;
		for (const e of list.entries) {
			if (seen.has(e.media.id)) continue;
			seen.add(e.media.id);
			entries.push({
				status: e.status,
				progress: e.progress ?? 0,
				score: e.score || null,
				updatedAt: e.updatedAt,
				media: normalizeMedia(e.media)
			});
		}
	}
	return entries;
}

export const hasToken = () => Boolean(env.ANILIST_TOKEN);
export const defaultUser = () => env.ANILIST_USERNAME || '';

export async function getViewer() {
	const data = await gql('query { Viewer { id name siteUrl } }', {}, { auth: true });
	return data.Viewer;
}

/**
 * Aggiorna la voce sulla lista AniList dell'utente del token.
 * @param {{ mediaId: number, stato?: string, progress?: number, voto?: number | null }} p
 */
export async function saveEntry({ mediaId, stato, progress, voto }) {
	const variables = { mediaId };
	if (stato !== undefined) variables.status = statusToAniList(stato);
	if (progress !== undefined) variables.progress = progress;
	if (voto !== undefined && voto !== null) variables.scoreRaw = Math.round(Number(voto) * 20);
	const data = await gql(
		`mutation ($mediaId: Int, $status: MediaListStatus, $progress: Int, $scoreRaw: Int) {
			SaveMediaListEntry(mediaId: $mediaId, status: $status, progress: $progress, scoreRaw: $scoreRaw) { id status progress }
		}`,
		variables,
		{ auth: true }
	);
	return data.SaveMediaListEntry;
}
