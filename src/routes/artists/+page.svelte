<script>
	import { invalidateAll } from '$app/navigation';
	import Icon from '$lib/components/Icon.svelte';
	import { matches } from '$lib/status.js';
	export let data;

	let q = '';
	$: visible = data.authors.filter((a) => matches(`${a.name} ${a.surname ?? ''}`, q));

	let adding = false;
	let f = { name: '', surname: '', pic: '' };
	let error = '';
	let saving = false;
	async function add() {
		saving = true;
		error = '';
		try {
			const res = await fetch('/api/artists/add', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(f)
			});
			const body = await res.json();
			if (!res.ok) throw new Error(body.error);
			f = { name: '', surname: '', pic: '' };
			adding = false;
			await invalidateAll();
		} catch (e) {
			error = e.message || 'Salvataggio non riuscito';
		} finally {
			saving = false;
		}
	}
	const initials = (a) => `${a.name?.[0] ?? ''}${a.surname?.[0] ?? ''}`.toUpperCase();
</script>

<svelte:head><title>Autori · Archivio</title></svelte:head>

<div class="page max-w-[1100px]">
	<header class="mb-6 flex items-end justify-between gap-4">
		<div>
			<h1 class="page-title">Autori</h1>
			<p class="meta mt-2">{data.authors.length} autori</p>
		</div>
		<button class="btn btn-accent" on:click={() => (adding = !adding)}><Icon name={adding ? 'x' : 'plus'} />{adding ? 'Chiudi' : 'Aggiungi'}</button>
	</header>

	{#if adding}
		<form class="panel mb-6 grid gap-4 p-5 sm:grid-cols-[1fr_1fr_1.5fr_auto] sm:items-end" on:submit|preventDefault={add}>
			<label class="field"><span class="label">Nome</span><input class="input" bind:value={f.name} required /></label>
			<label class="field"><span class="label">Cognome</span><input class="input" bind:value={f.surname} /></label>
			<label class="field"><span class="label">Foto</span><input class="input" bind:value={f.pic} placeholder="URL immagine" /></label>
			<button class="btn btn-primary" disabled={saving}>{saving ? 'Salvo…' : 'Salva'}</button>
			{#if error}<p class="text-[13px] text-bad sm:col-span-4">{error}</p>{/if}
		</form>
	{/if}

	{#if data.authors.length > 8}
		<label class="relative mb-6 block sm:w-80">
			<Icon name="search" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
			<input bind:value={q} type="search" placeholder="Cerca autore" class="input pl-9" />
		</label>
	{/if}

	{#if visible.length}
		<ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
			{#each visible as a (a.id)}
				<li>
					<a href="/books?q={encodeURIComponent(`${a.name} ${a.surname ?? ''}`.trim())}" class="panel flex items-center gap-3 p-3 transition-colors duration-150 hover:bg-ink-800">
						<span class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink-800 font-serif text-fg-3">
							{#if a.pic}<img src={a.pic} alt="" loading="lazy" class="h-full w-full object-cover" />{:else}{initials(a)}{/if}
						</span>
						<span class="min-w-0 flex-1">
							<span class="block truncate text-sm text-fg">{a.name} {a.surname ?? ''}</span>
							<span class="meta">{a.book_count} {a.book_count === 1 ? 'libro' : 'libri'}</span>
						</span>
						<Icon name="chevron-right" class="text-fg-3" />
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
			<p class="text-sm text-fg-2">{data.authors.length ? 'Nessun autore trovato' : 'Nessun autore ancora'}</p>
			{#if !data.authors.length}<button class="btn btn-sm" on:click={() => (adding = true)}><Icon name="plus" size={14} />Aggiungi un autore</button>{/if}
		</div>
	{/if}
</div>
