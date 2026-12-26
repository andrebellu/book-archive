<script>
	import { invalidateAll } from '$app/navigation';
	import Cover from './Cover.svelte';
	import Icon from './Icon.svelte';
	import { BOOK_STATUS } from '$lib/status.js';

	export let authors = [];
	export let shelves = [];
	export let open = false;

	let dialog;
	$: if (dialog) open ? !dialog.open && dialog.showModal() : dialog.open && dialog.close();

	let tab = 'manuale';
	let f = blank();
	function blank() {
		return { title: '', author_id: '', cover: '', genre: '', publisher: '', shelf: '', reading_status: 'unread', short_description: '' };
	}
	let error = '';
	let saving = false;
	let csvResult = '';

	async function post(body) {
		const res = await fetch('/api/books/add', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		});
		const json = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(json.error || 'Salvataggio non riuscito');
		return json;
	}

	async function save() {
		saving = true;
		error = '';
		try {
			await post(f);
			f = blank();
			await invalidateAll();
			open = false;
		} catch (e) {
			error = e.message;
		} finally {
			saving = false;
		}
	}

	async function csv(e) {
		const file = e.target.files[0];
		if (!file) return;
		const { default: Papa } = await import('papaparse');
		Papa.parse(file, {
			header: true,
			skipEmptyLines: true,
			complete: async ({ data }) => {
				let ok = 0;
				let ko = 0;
				for (const row of data) {
					try {
						await post({
							title: row.title || row.titolo,
							cover: row.cover || row.copertina,
							short_description: row.short_description || row.descrizione,
							reading_status: row.reading_status || row.stato || 'unread',
							author_id: row.author_id || row.autore_id,
							genre: row.genre || row.genere,
							shelf: row.shelf || row.scaffale,
							publisher: row.publisher || row.editore
						});
						ok++;
					} catch {
						ko++;
					}
				}
				csvResult = `${ok} libri importati${ko ? `, ${ko} scartati (manca titolo o autore_id)` : ''}`;
				await invalidateAll();
			}
		});
	}
</script>

<dialog bind:this={dialog} class="dialog" on:close={() => (open = false)}>
	<div class="flex items-center justify-between border-b border-line px-5 py-4">
		<h2 class="section-title">Aggiungi un libro</h2>
		<div class="flex items-center gap-2">
			<div class="seg">
				<button aria-pressed={tab === 'manuale'} on:click={() => (tab = 'manuale')}>Manuale</button>
				<button aria-pressed={tab === 'csv'} on:click={() => (tab = 'csv')}>Da CSV</button>
			</div>
			<button class="btn btn-icon btn-ghost" on:click={() => (open = false)} aria-label="Chiudi"><Icon name="x" /></button>
		</div>
	</div>

	{#if tab === 'manuale'}
		<form class="flex flex-col gap-4 p-5" on:submit|preventDefault={save}>
			<div class="flex gap-4">
				<div class="w-24 shrink-0"><Cover src={f.cover} title={f.title || 'Nuovo libro'} /></div>
				<div class="flex flex-1 flex-col gap-3">
					<label class="field"><span class="label">Titolo</span><input class="input" bind:value={f.title} required /></label>
					<label class="field">
						<span class="label">Autore</span>
						<select class="input" bind:value={f.author_id} required>
							<option value="" disabled>Scegli</option>
							{#each authors as a}<option value={a.id}>{a.name} {a.surname ?? ''}</option>{/each}
						</select>
					</label>
				</div>
			</div>
			{#if !authors.length}
				<p class="text-[13px] text-fg-3">Prima aggiungi almeno un autore in <a href="/artists" class="text-fg underline underline-offset-2">Autori</a></p>
			{/if}
			<label class="field"><span class="label">Copertina</span><input class="input" bind:value={f.cover} placeholder="URL immagine" /></label>
			<div class="grid grid-cols-2 gap-4">
				<label class="field"><span class="label">Genere</span><input class="input" bind:value={f.genre} /></label>
				<label class="field"><span class="label">Editore</span><input class="input" bind:value={f.publisher} /></label>
				<label class="field">
					<span class="label">Scaffale</span>
					<input class="input" bind:value={f.shelf} list="shelves" />
					<datalist id="shelves">{#each shelves as s}<option value={s}></option>{/each}</datalist>
				</label>
				<label class="field">
					<span class="label">Stato</span>
					<select class="input" bind:value={f.reading_status}>
						{#each Object.entries(BOOK_STATUS) as [k, s]}<option value={k}>{s.label}</option>{/each}
					</select>
				</label>
			</div>
			<label class="field"><span class="label">Descrizione</span><textarea class="input" rows="3" bind:value={f.short_description}></textarea></label>
			{#if error}<p class="text-[13px] text-bad">{error}</p>{/if}
			<div class="flex justify-end gap-2 border-t border-line pt-4">
				<button type="button" class="btn btn-ghost" on:click={() => (open = false)}>Annulla</button>
				<button class="btn btn-primary" disabled={saving}>{saving ? 'Salvo…' : 'Salva'}</button>
			</div>
		</form>
	{:else}
		<div class="flex flex-col gap-3 p-5">
			<p class="text-sm text-fg-2">
				Colonne riconosciute: <span class="font-mono text-xs text-fg">titolo, autore_id, copertina, genere, editore, scaffale, stato, descrizione</span> (anche in inglese)
			</p>
			<input type="file" accept=".csv" on:change={csv} class="text-sm text-fg-2 file:mr-3 file:h-9 file:cursor-pointer file:rounded-lg file:border file:border-line file:bg-ink-800 file:px-4 file:text-sm file:text-fg" />
			{#if csvResult}<p class="text-sm text-fg">{csvResult}</p>{/if}
		</div>
	{/if}
</dialog>
