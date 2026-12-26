<script>
	import { createEventDispatcher } from 'svelte';
	import Icon from './Icon.svelte';

	/** 'anilist' | 'tmdb' */
	export let source = 'anilist';
	export let query = '';
	export let placeholder = 'Cerca un titolo';
	export let actionLabel = 'Usa';
	export let autofocus = false;

	const dispatch = createEventDispatcher();
	let results = [];
	let loading = false;
	let error = '';
	let timer;
	let lastKey = '';

	$: key = `${source}:${query.trim()}`;
	$: if (key !== lastKey) schedule();

	function schedule() {
		lastKey = key;
		clearTimeout(timer);
		if (query.trim().length < 2) {
			results = [];
			error = '';
			return;
		}
		timer = setTimeout(run, 350);
	}

	async function run() {
		const k = key;
		loading = true;
		error = '';
		try {
			const url = source === 'anilist' ? '/api/anilist/search' : '/api/tmdb/search';
			const res = await fetch(`${url}?q=${encodeURIComponent(query.trim())}`);
			const body = await res.json();
			if (k !== key) return;
			if (!res.ok) error = body.error || 'Ricerca non riuscita';
			results = (body.results || []).map((r) =>
				source === 'anilist'
					? { ...r, source }
					: {
							source,
							id: r.id,
							title: r.title,
							cover: r.poster_path,
							cover_small: r.poster_path,
							year_start: r.release_date ? Number(r.release_date.slice(0, 4)) : null,
							format: r.media_type === 'movie' ? 'Film' : 'Serie TV',
							episodes: null,
							genres: [],
							language: r.original_language
						}
			);
		} catch {
			if (k === key) error = 'Ricerca non riuscita';
		} finally {
			if (k === key) loading = false;
		}
	}
</script>

<div class="flex flex-col gap-3">
	<label class="relative block">
		<Icon name="search" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
		<!-- svelte-ignore a11y-autofocus -->
		<input bind:value={query} type="search" {placeholder} {autofocus} class="input pl-9" />
		{#if loading}<span class="meta absolute right-3 top-1/2 -translate-y-1/2">…</span>{/if}
	</label>
	{#if error}<p class="text-[13px] text-bad">{error}</p>{/if}
	{#if results.length}
		<ul class="flex max-h-[420px] flex-col gap-1 overflow-y-auto rounded-xl border border-line bg-ink-900 p-1">
			{#each results as r (r.source + r.id)}
				<li>
					<button
						type="button"
						class="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors duration-150 hover:bg-ink-800"
						on:click={() => dispatch('pick', r)}
					>
						<span class="h-[60px] w-10 shrink-0 overflow-hidden rounded-md bg-ink-800">
							{#if r.cover_small}<img src={r.cover_small} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
						</span>
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm text-fg">{r.title}</span>
							<span class="meta block truncate">
								{[r.format, r.year_start, r.episodes ? `${r.episodes} ep` : null].filter(Boolean).join(' · ')}
							</span>
						</span>
						<span class="text-[13px] text-fg-2">{actionLabel}</span>
					</button>
				</li>
			{/each}
		</ul>
	{:else if !loading && !error && query.trim().length >= 2}
		<p class="text-[13px] text-fg-3">Nessun risultato</p>
	{/if}
</div>
