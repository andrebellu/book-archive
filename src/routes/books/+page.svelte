<script>
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import BookTile from '$lib/components/BookTile.svelte';
	import Cover from '$lib/components/Cover.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import AddBookDialog from '$lib/components/AddBookDialog.svelte';
	import { BOOK_STATUS, bookStatus, matches, splitList } from '$lib/status.js';
	import { setParams } from '$lib/urlState.js';

	export let data;

	const p = $page.url.searchParams;
	let q = p.get('q') ?? '';
	let stato = p.get('stato') ?? '';
	let genere = p.get('genere') ?? '';
	let editore = p.get('editore') ?? '';
	let scaffale = p.get('scaffale') ?? '';
	let sort = p.get('ordine') ?? 'titolo';
	let view = p.get('vista') ?? 'griglia';
	let adding = false;

	let mounted = false;
	// dopo l'idratazione: replaceState prima che il router sia pronto manda in errore SvelteKit
	onMount(() => setTimeout(() => (mounted = true)));
	// ?nuovo=1 (link dalla home) apre il dialog, ma non tornando indietro con la cronologia
	afterNavigate(({ type, to }) => {
		if (type !== 'popstate' && to?.url.searchParams.get('nuovo') === '1') adding = true;
	});
	$: if (mounted)
		setParams($page.url, { q, stato, genere, editore, scaffale, ordine: sort === 'titolo' ? '' : sort, vista: view === 'griglia' ? '' : view, nuovo: '' });

	const uniq = (arr) => [...new Set(arr)].sort((a, b) => a.localeCompare(b, 'it'));
	$: genres = uniq(data.books.flatMap((b) => splitList(b.genre)));
	$: publishers = uniq(data.books.flatMap((b) => splitList(b.publisher)));
	$: shelves = uniq(data.books.map((b) => b.shelf).filter(Boolean));

	$: counts = Object.fromEntries(Object.keys(BOOK_STATUS).map((k) => [k, data.books.filter((b) => (b.reading_status || 'unread') === k).length]));
	$: visible = data.books
		.filter((b) => !stato || (b.reading_status || 'unread') === stato)
		.filter((b) => !genere || splitList(b.genre).includes(genere))
		.filter((b) => !editore || splitList(b.publisher).includes(editore))
		.filter((b) => !scaffale || b.shelf === scaffale)
		.filter((b) => matches(`${b.title} ${b.author_name} ${b.short_description ?? ''}`, q))
		.sort((a, b) =>
			sort === 'recenti' ? b.id - a.id : sort === 'autore' ? (a.author_name || '').localeCompare(b.author_name || '', 'it') : a.title.localeCompare(b.title, 'it')
		);
	$: filtered = q || stato || genere || editore || scaffale;
	const clear = () => ((q = ''), (stato = ''), (genere = ''), (editore = ''), (scaffale = ''));

	let searchEl;
	function onKey(e) {
		if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
			e.preventDefault();
			searchEl?.focus();
		}
		if (e.key === 'Escape' && document.activeElement === searchEl) {
			q = '';
			searchEl.blur();
		}
	}
</script>

<svelte:head><title>Libri · Archivio</title></svelte:head>
<svelte:window on:keydown={onKey} />

<div class="page">
	<header class="mb-6 flex items-end justify-between gap-4">
		<div>
			<h1 class="page-title">Libri</h1>
			<p class="meta mt-2">{data.books.length} libri · {data.authors.length} autori</p>
		</div>
		<button class="btn btn-accent" on:click={() => (adding = true)}><Icon name="plus" />Aggiungi</button>
	</header>

	<div class="mb-6 flex flex-col gap-3">
		<div class="flex flex-col gap-3 lg:flex-row lg:items-center">
			<label class="relative block lg:w-80">
				<Icon name="search" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
				<input bind:this={searchEl} bind:value={q} type="search" placeholder="Cerca titolo, autore, trama" class="input pl-9 pr-12" />
				<kbd class="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 font-mono text-[11px] text-fg-3 sm:block">⌘K</kbd>
			</label>
			<div class="grid grid-cols-2 gap-2 sm:flex">
				<select class="input sm:w-40" bind:value={genere} aria-label="Genere">
					<option value="">Tutti i generi</option>
					{#each genres as g}<option value={g}>{g}</option>{/each}
				</select>
				<select class="input sm:w-40" bind:value={editore} aria-label="Editore">
					<option value="">Tutti gli editori</option>
					{#each publishers as x}<option value={x}>{x}</option>{/each}
				</select>
				<select class="input sm:w-40" bind:value={scaffale} aria-label="Scaffale">
					<option value="">Tutti gli scaffali</option>
					{#each shelves as x}<option value={x}>{x}</option>{/each}
				</select>
				<select class="input sm:w-40" bind:value={sort} aria-label="Ordina">
					<option value="titolo">Titolo A–Z</option>
					<option value="autore">Autore A–Z</option>
					<option value="recenti">Aggiunti di recente</option>
				</select>
			</div>
			<div class="seg lg:ml-auto">
				<button aria-pressed={view === 'griglia'} on:click={() => (view = 'griglia')} aria-label="Griglia"><Icon name="grid" /></button>
				<button aria-pressed={view === 'lista'} on:click={() => (view = 'lista')} aria-label="Lista"><Icon name="list" /></button>
			</div>
		</div>
		<div class="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
			<button class="chip h-8 shrink-0 px-3 {stato === '' ? 'border-line-2 bg-ink-800 text-fg' : 'hover:text-fg'}" on:click={() => (stato = '')}>
				Tutti <span class="meta">{data.books.length}</span>
			</button>
			{#each Object.entries(BOOK_STATUS) as [key, s]}
				<button
					class="chip h-8 shrink-0 px-3 {stato === key ? 'border-line-2 bg-ink-800 text-fg' : 'hover:text-fg'}"
					on:click={() => (stato = stato === key ? '' : key)}
				>
					<span class="dot {s.dot}"></span>{s.label} <span class="meta">{counts[key]}</span>
				</button>
			{/each}
		</div>
	</div>

	{#if !data.books.length}
		<div class="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
			<p class="text-sm text-fg-2">La libreria è vuota</p>
			<button class="btn btn-sm" on:click={() => (adding = true)}><Icon name="plus" size={14} />Aggiungi il primo libro</button>
		</div>
	{:else if !visible.length}
		<div class="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
			<p class="text-sm text-fg-2">Nessun libro corrisponde ai filtri</p>
			{#if filtered}<button class="btn btn-sm" on:click={clear}>Azzera filtri</button>{/if}
		</div>
	{:else if view === 'griglia'}
		<div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
			{#each visible as b, i (b.id)}
				<BookTile book={b} eager={i < 12} />
			{/each}
		</div>
	{:else}
		<ul class="panel divide-y divide-[rgb(239_233_222/0.06)] overflow-hidden">
			{#each visible as b (b.id)}
				{@const st = bookStatus(b.reading_status)}
				<li>
					<a href="/book/{b.id}" class="flex items-center gap-4 px-4 py-2.5 transition-colors duration-150 hover:bg-ink-800">
						<div class="w-8 shrink-0"><Cover src={b.cover} title={b.title} class="rounded-md" /></div>
						<div class="min-w-0 flex-1">
							<p class="truncate text-sm text-fg">{b.title}</p>
							<p class="truncate text-[13px] text-fg-3">{b.author_name || 'Autore sconosciuto'}</p>
						</div>
						<span class="hidden w-40 truncate text-[13px] text-fg-3 md:block">{b.genre ?? ''}</span>
						<span class="meta hidden w-32 truncate md:block">{b.shelf ?? ''}</span>
						<span class="flex w-28 items-center gap-1.5 text-[13px] text-fg-2"><span class="dot {st.dot}"></span>{st.label}</span>
						{#if b.is_borrowed}<span class="chip">In prestito</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<AddBookDialog bind:open={adding} authors={data.authors} {shelves} />
