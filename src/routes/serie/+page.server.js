async function fetchWithFallback(path, customFetch = fetch) {
  try {
    const res = await customFetch(path);
    if (res.ok) return await res.json();
    console.warn(`Fetch failed for ${path}: ${res.status}`);
  } catch (e) {
    console.warn('API unreachable:', e);
  }

  return []; // fallback
}

export async function load({ fetch }) {
  const [series] = await Promise.all([
    fetchWithFallback('/api/serie', fetch)
  ]);

  return { series };
}
