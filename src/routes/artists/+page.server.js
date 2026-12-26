const LOCAL_API = import.meta.env.VITE_API_LOCAL;

async function fetchWithFallback(path, customFetch = fetch) {
    try {
        const url = path.startsWith('/api') ? path : `${LOCAL_API}${path}`;
        const res = await customFetch(url);
        if (res.ok) return await res.json();
        console.warn(`Fetch failed for ${path}: ${res.status}`);
    } catch (e) {
        console.warn('API unreachable:', e);
    }

    return [];
}

export async function load({ fetch }) {
    const authors = await fetchWithFallback('/api/authors', fetch);

    return { authors };
}
