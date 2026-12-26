<script>
	import { invalidateAll } from '$app/navigation';
	import Cover from '$lib/components/Cover.svelte';
	import BookTile from '$lib/components/BookTile.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { BOOK_STATUS, splitList } from '$lib/status.js';

	export let data;

	let f;
	let original = '';
	$: if (data.book) reset(data.book);
	function reset(b) {
		f = {
			title: b.title,
			author_id: b.author_id ?? '',
			cover: b.cover ?? '',
			genre: b.genre ?? '',
			publisher: b.publisher ?? '',
			shelf: b.shelf ?? '',
			reading_status: b.reading_status || 'unread',
			is_borrowed: Boolean(b.is_borrowed),
			short_description: b.short_description ?? ''
		};
		original = JSON.stringify(f);
	}
	$: b = data.book;
	$: dirty = JSON.stringify(f) !== original;
	$: author = data.authors.find((a) => a.id === Number(f.author_id));

	let saving = false;
	let notice = '';
	let noticeBad = false;
	async function save() {
		saving = true;
		try {
			const res = await fetch('/api/books/edit', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id: b.id, ...f })
			});
			if (!res.ok) throw new Error((await res.json()).details || 'Errore');
			await invalidateAll();
			notice = 'Salvato';
			noticeBad = false;
		} catch (e) {
			notice = e.message;
			noticeBad = true;
		} finally {
			saving = false;
			setTimeout(() => (notice = ''), 2500);
		}
	}
	let editing = false;
</script>

<svelte:head><title>{b.title} · Archivio</title></svelte:head>

<div class="page max-w-[1100px]">
	<a href="/books" class="mb-6 inline-flex items-center gap-2 text-[13px] text-fg-2 hover:text-fg">
		<Icon name="arrow-left" size={14} />Libri
	</a>

	<div class="grid gap-8 md:grid-cols-[240px_1fr] lg:gap-12">
		<div class="mx-auto w-48 md:w-full">
			<Cover src={f.cover} title={f.title} eager />
		</div>

		<div class="flex min-w-0 flex-col gap-8">
			<div>
				<p class="meta mb-2">{[f.publisher, f.shelf].filter(Boolean).join(' · ')}</p>
				<h1 class="page-title">{f.title}</h1>
				<p class="mt-2 text-[17px] text-fg-2">{author ? `${author.name} ${author.surname ?? ''}` : 'Autore sconosciuto'}</p>
				{#if f.genre}
					<div class="mt-3 flex flex-wrap gap-1.5">{#each splitList(f.genre) as g}<span class="chip">{g}</span>{/each}</div>
				{/if}
				{#if f.short_description}<p class="mt-5 max-w-prose text-[15px] leading-6 text-fg-2">{f.short_description}</p>{/if}
			</div>

			<section class="panel flex flex-col gap-4 p-5">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 class="section-title">Stato</h2>
					<div class="seg">
						{#each Object.entries(BOOK_STATUS) as [k, s]}
							<button aria-pressed={f.reading_status === k} on:click={() => (f.reading_status = k)}>
								<span class="dot {s.dot}"></span>{s.label}
							</button>
						{/each}
					</div>
				</div>
				<label class="flex cursor-pointer items-center justify-between gap-3 border-t border-line pt-4">
					<span class="text-sm text-fg-2">In prestito a qualcuno</span>
					<input type="checkbox" bind:checked={f.is_borrowed} class="h-4 w-4 accent-[#e2a54a]" />
				</label>
			</section>

			<section class="panel flex flex-col gap-4 p-5">
				<div class="flex items-center justify-between">
					<h2 class="section-title">Dettagli</h2>
					<button class="btn btn-sm btn-ghost" on:click={() => (editing = !editing)}>
						<Icon name="pencil" size={14} />{editing ? 'Chiudi' : 'Modifica'}
					</button>
				</div>
				{#if editing}
					<label class="field"><span class="label">Titolo</span><input class="input" bind:value={f.title} /></label>
					<label class="field">
						<span class="label">Autore</span>
						<select class="input" bind:value={f.author_id}>
							{#each data.authors as a}<option value={a.id}>{a.name} {a.surname ?? ''}</option>{/each}
						</select>
					</label>
					<label class="field"><span class="label">Copertina</span><input class="input" bind:value={f.cover} placeholder="URL immagine" /></label>
					<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
						<label class="field"><span class="label">Genere</span><input class="input" bind:value={f.genre} /></label>
						<label class="field"><span class="label">Editore</span><input class="input" bind:value={f.publisher} /></label>
						<label class="field">
							<span class="label">Scaffale</span>
							<input class="input" bind:value={f.shelf} list="shelves" />
							<datalist id="shelves">{#each data.shelves as s}<option value={s}></option>{/each}</datalist>
						</label>
					</div>
					<label class="field"><span class="label">Descrizione</span><textarea class="input" rows="4" bind:value={f.short_description}></textarea></label>
				{:else}
					<dl class="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
						<dt class="text-fg-3">Editore</dt><dd class="text-fg-2">{f.publisher || '—'}</dd>
						<dt class="text-fg-3">Genere</dt><dd class="text-fg-2">{f.genre || '—'}</dd>
						<dt class="text-fg-3">Scaffale</dt><dd class="text-fg-2">{f.shelf || '—'}</dd>
					</dl>
				{/if}
			</section>

			{#if data.others.length}
				<section>
					<h2 class="section-title mb-4">Dello stesso autore</h2>
					<div class="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
						{#each data.others as o (o.id)}<BookTile book={o} />{/each}
					</div>
				</section>
			{/if}
		</div>
	</div>
</div>

{#if dirty || notice}
	<div class="fixed inset-x-0 bottom-16 z-40 px-4 lg:bottom-6 lg:pl-64">
		<div class="panel mx-auto flex max-w-xl items-center gap-2 p-2 pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
			<span class="mr-auto truncate text-sm {noticeBad ? 'text-bad' : 'text-fg-2'}">{notice || 'Modifiche non salvate'}</span>
			{#if dirty}
				<button class="btn btn-sm btn-ghost" on:click={() => reset(b)}>Annulla</button>
				<button class="btn btn-sm btn-primary" disabled={saving} on:click={save}>{saving ? 'Salvo…' : 'Salva'}</button>
			{/if}
		</div>
	</div>
{/if}
