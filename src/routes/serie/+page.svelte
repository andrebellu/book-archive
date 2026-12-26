<script>
	import { page } from '$app/stores';
	import { invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import SerieTile from '$lib/components/SerieTile.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { SERIE_STATUS, matches } from '$lib/status.js';
	import { setParams } from '$lib/urlState.js';

	export let data;

	const p = $page.url.searchParams;
	let q = p.get('q') ?? '';
	let tipo = p.get('tipo') ?? '';
	let stato = p.get('stato') ?? '';
	let sort = p.get('ordine') ?? 'titolo';

	let mounted = false;
	// dopo l'idratazione: replaceState prima che il router sia pronto manda in errore SvelteKit
	onMount(() => setTimeout(() => (mounted = true)));
	$: if (mounted) setParams($page.url, { q, tipo, stato, ordine: sort === 'titolo' ? '' : sort });

	$: byTipo = data.series.filter((s) => (tipo === 'anime' ? s.tipo === 1 : tipo === 'tv' ? s.tipo !== 1 : true));
	$: counts = Object.fromEntries(
		[...Object.keys(SERIE_STATUS), 'nessuno'].map((k) => [
			k,
			byTipo.filter((s) => (k === 'nessuno' ? !s.stato : s.stato === k)).length
		])
	);
	$: visible = byTipo
		.filter((s) => (stato === 'nessuno' ? !s.stato : stato ? s.stato === stato : true))
		.filter((s) => matches(`${s.titolo} ${s.genere ?? ''}`, q))
		.sort((a, b) =>
			sort === 'recenti'
				? b.id - a.id
				: sort === 'voto'
					? (b.voto_personale ?? 0) - (a.voto_personale ?? 0) || a.titolo.localeCompare(b.titolo)
					: a.titolo.localeCompare(b.titolo, 'it')
		);

	// Selezione multipla
	let selecting = false;
	let selected = new Set();
	let busy = false;
	function toggle(e) {
		selected.has(e.detail) ? selected.delete(e.detail) : selected.add(e.detail);
		selected = selected;
	}
	function stopSelecting() {
		selecting = false;
		selected = new Set();
	}
	async function bulk(url, body) {
		busy = true;
		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ids: [...selected], ...body })
			});
			if (!res.ok) throw new Error();
			await invalidateAll();
			stopSelecting();
		} catch {
			alert('Operazione non riuscita');
		} finally {
			busy = false;
		}
	}
	function bulkDelete() {
		if (confirm(`Eliminare ${selected.size} elementi? Non si può annullare.`)) bulk('/api/serie/delete', {});
	}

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

<svelte:head><title>Serie e anime · Archivio</title></svelte:head>
<svelte:window on:keydown={onKey} />

<div class="page">
	<header class="mb-6 flex items-end justify-between gap-4">
		<div>
			<h1 class="page-title">Serie e anime</h1>
			<p class="meta mt-2">{data.series.length} titoli</p>
		</div>
		<div class="flex gap-2">
			<button class="btn {selecting ? 'btn-primary' : ''}" on:click={() => (selecting ? stopSelecting() : (selecting = true))}>
				<Icon name="select" />
				<span class="hidden sm:inline">{selecting ? 'Fine' : 'Seleziona'}</span>
			</button>
			<a href="/serie/add" class="btn btn-accent"><Icon name="plus" />Aggiungi</a>
		</div>
	</header>

	<div class="mb-6 flex flex-col gap-3">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center">
			<label class="relative block sm:w-80">
				<Icon name="search" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
				<input
					bind:this={searchEl}
					bind:value={q}
					type="search"
					placeholder="Cerca titolo o genere"
					class="input pl-9 pr-12"
				/>
				<kbd class="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 font-mono text-[11px] text-fg-3 sm:block">⌘K</kbd>
			</label>
			<div class="flex flex-1 items-center gap-3">
			<div class="seg">
				<button aria-pressed={tipo === ''} on:click={() => (tipo = '')}>Tutti</button>
				<button aria-pressed={tipo === 'anime'} on:click={() => (tipo = 'anime')}>Anime</button>
				<button aria-pressed={tipo === 'tv'} on:click={() => (tipo = 'tv')}>Serie TV</button>
			</div>
			<select bind:value={sort} class="input ml-auto w-auto min-w-0 sm:w-48" aria-label="Ordina">
				<option value="titolo">Titolo A–Z</option>
				<option value="recenti">Aggiunti di recente</option>
				<option value="voto">Voto</option>
			</select>
			</div>
		</div>
		<div class="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
			<button class="chip h-8 px-3 {stato === '' ? 'border-line-2 bg-ink-800 text-fg' : 'hover:text-fg'}" on:click={() => (stato = '')}>
				Tutti <span class="meta">{byTipo.length}</span>
			</button>
			{#each Object.entries(SERIE_STATUS) as [key, s]}
				<button
					class="chip h-8 shrink-0 px-3 {stato === key ? 'border-line-2 bg-ink-800 text-fg' : 'hover:text-fg'}"
					on:click={() => (stato = stato === key ? '' : key)}
				>
					<span class="dot {s.dot}"></span>{s.label} <span class="meta">{counts[key]}</span>
				</button>
			{/each}
			{#if counts.nessuno}
				<button
					class="chip h-8 shrink-0 px-3 {stato === 'nessuno' ? 'border-line-2 bg-ink-800 text-fg' : 'hover:text-fg'}"
					on:click={() => (stato = stato === 'nessuno' ? '' : 'nessuno')}
				>
					<span class="dot bg-ink-700"></span>Senza stato <span class="meta">{counts.nessuno}</span>
				</button>
			{/if}
		</div>
	</div>

	{#if visible.length}
		<div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
			{#each visible as s, i (s.id)}
				<SerieTile
					serie={s}
					quick
					eager={i < 12}
					selectable={selecting}
					selected={selected.has(s.id)}
					on:toggle={toggle}
				/>
			{/each}
		</div>
	{:else}
		<div class="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
			<p class="text-sm text-fg-2">Nessun titolo corrisponde ai filtri</p>
			<button class="btn btn-sm" on:click={() => ((q = ''), (stato = ''), (tipo = ''))}>Azzera filtri</button>
		</div>
	{/if}
</div>

{#if selecting && selected.size}
	<div class="fixed inset-x-0 bottom-16 z-40 px-4 lg:bottom-6 lg:pl-64">
		<div class="panel mx-auto flex max-w-3xl flex-wrap items-center gap-2 p-2 pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
			<span class="mr-auto text-sm text-fg"><span class="tabular-nums">{selected.size}</span> selezionati</span>
			{#each Object.entries(SERIE_STATUS) as [key, s]}
				<button class="btn btn-sm btn-ghost" disabled={busy} on:click={() => bulk('/api/serie/bulk-edit', { updates: { stato: key } })}>
					<span class="dot {s.dot}"></span>{s.label}
				</button>
			{/each}
			<button class="btn btn-sm btn-danger" disabled={busy} on:click={bulkDelete}><Icon name="trash" size={14} />Elimina</button>
		</div>
	</div>
{/if}
