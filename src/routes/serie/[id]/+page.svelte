<script>
	import { goto, invalidateAll } from '$app/navigation';
	import Cover from '$lib/components/Cover.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import Rating from '$lib/components/Rating.svelte';
	import MediaSearch from '$lib/components/MediaSearch.svelte';
	import { SERIE_STATUS, serieProgress, splitList } from '$lib/status.js';

	export let data;

	let f;
	let original = '';
	$: if (data.serie) reset(data.serie);
	function reset(s) {
		f = {
			titolo: s.titolo,
			stato: s.stato ?? '',
			tipo: s.tipo === 1 ? 1 : 0,
			stagione_corrente: s.stagione_corrente || 1,
			episodio_corrente: s.episodio_corrente || 0,
			totale_stagioni: s.totale_stagioni || s.stagioni || 1,
			episodi_totali: s.episodi_totali || 0,
			voto_personale: s.voto_personale || null,
			cover: s.cover ?? '',
			genere: s.genere ?? '',
			anno_inizio: s.anno_inizio ?? '',
			anno_fine: s.anno_fine ?? ''
		};
		original = JSON.stringify(f);
	}
	$: s = data.serie;
	$: dirty = JSON.stringify(f) !== original;
	$: preview = { ...s, ...f };
	$: isAnime = f.tipo === 1;

	let saving = false;
	let notice = '';
	let noticeBad = false;
	function say(msg, bad = false) {
		notice = msg;
		noticeBad = bad;
		setTimeout(() => (notice = ''), 3000);
	}

	async function post(url, body) {
		const res = await fetch(url, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(body)
		});
		const json = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(json.error || json.details || 'Errore');
		return json;
	}

	async function save() {
		saving = true;
		try {
			const body = { id: s.id, ...f, stagioni: f.totale_stagioni };
			if (f.stato === '') body.stato = null;
			const r = await post('/api/serie/edit', body);
			await invalidateAll();
			if (r.anilist === 'ok') say('Salvato, anche su AniList');
			else if (r.anilist) say(`Salvato, ma AniList ha risposto: ${r.anilist}`, true);
			else say('Salvato');
		} catch (e) {
			say(e.message, true);
		} finally {
			saving = false;
		}
	}

	async function remove() {
		if (!confirm(`Eliminare "${s.titolo}"? Non si può annullare.`)) return;
		await post('/api/serie/delete', { ids: [s.id] });
		goto('/serie');
	}

	// AniList
	let linking = false;
	let alBusy = false;
	async function link(media) {
		alBusy = true;
		try {
			await post('/api/anilist/pull', { id: s.id, anilistId: media.id });
			await invalidateAll();
			linking = false;
			say('Collegata ad AniList');
		} catch (e) {
			say(e.message, true);
		} finally {
			alBusy = false;
		}
	}
	async function pull() {
		alBusy = true;
		try {
			await post('/api/anilist/pull', { id: s.id });
			await invalidateAll();
			say('Dati aggiornati da AniList');
		} catch (e) {
			say(e.message, true);
		} finally {
			alBusy = false;
		}
	}
	async function push() {
		alBusy = true;
		try {
			const r = await post('/api/anilist/sync', { id: s.id });
			say(`AniList aggiornato: ep ${r.entry.progress}`);
		} catch (e) {
			say(e.message, true);
		} finally {
			alBusy = false;
		}
	}
	async function unlink() {
		await post('/api/serie/edit', { id: s.id, id_anilist: null, sync: false });
		await invalidateAll();
	}

	let coverSearch = false;
</script>

<svelte:head><title>{s.titolo} · Archivio</title></svelte:head>

<div class="page max-w-[1100px]">
	<a href="/serie" class="mb-6 inline-flex items-center gap-2 text-[13px] text-fg-2 hover:text-fg">
		<Icon name="arrow-left" size={14} />Serie e anime
	</a>

	<div class="grid gap-8 md:grid-cols-[240px_1fr] lg:gap-12">
		<div class="flex flex-col gap-3">
			<div class="mx-auto w-48 md:w-full">
				<Cover src={f.cover} title={f.titolo} progress={serieProgress(preview)} eager />
			</div>
			<button class="btn btn-sm btn-ghost" on:click={() => (coverSearch = !coverSearch)}>
				<Icon name="search" size={14} />{coverSearch ? 'Chiudi' : 'Cambia copertina'}
			</button>
		</div>

		<div class="flex min-w-0 flex-col gap-8">
			<div>
				<p class="meta mb-2">
					{[isAnime ? 'Anime' : 'Serie TV', f.anno_inizio && (f.anno_fine && f.anno_fine !== f.anno_inizio ? `${f.anno_inizio}–${f.anno_fine}` : f.anno_inizio)]
						.filter(Boolean)
						.join(' · ')}
				</p>
				<h1 class="page-title">{f.titolo}</h1>
				{#if f.genere}
					<div class="mt-3 flex flex-wrap gap-1.5">
						{#each splitList(f.genere) as g}<span class="chip">{g}</span>{/each}
					</div>
				{/if}
			</div>

			{#if coverSearch}
				<section class="panel flex flex-col gap-3 p-5">
					<h2 class="section-title">Copertina</h2>
					<input class="input" bind:value={f.cover} placeholder="URL immagine" />
					<MediaSearch
						source={isAnime ? 'anilist' : 'tmdb'}
						query={f.titolo}
						actionLabel="Usa questa"
						on:pick={(e) => {
							f.cover = e.detail.cover;
							coverSearch = false;
						}}
					/>
				</section>
			{/if}

			<section class="panel flex flex-col gap-5 p-5">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 class="section-title">Avanzamento</h2>
					<div class="seg">
						{#each Object.entries(SERIE_STATUS) as [key, st]}
							<button type="button" aria-pressed={f.stato === key} on:click={() => (f.stato = key)}>
								<span class="dot {st.dot}"></span><span class="hidden sm:inline">{st.label}</span>
							</button>
						{/each}
					</div>
				</div>
				<p class="text-[13px] text-fg-3 sm:hidden">{SERIE_STATUS[f.stato]?.label ?? 'Senza stato'}</p>
				{#if !isAnime}
					<Stepper label="Stagione" bind:value={f.stagione_corrente} min={1} />
				{/if}
				<Stepper label="Episodi visti" bind:value={f.episodio_corrente} min={0} max={f.episodi_totali || null} />
				<div class="grid grid-cols-2 gap-4 border-t border-line pt-5">
					{#if !isAnime}
						<label class="field">
							<span class="label">Stagioni totali</span>
							<input type="number" min="1" class="input tabular-nums" bind:value={f.totale_stagioni} />
						</label>
					{/if}
					<label class="field">
						<span class="label">Episodi totali{isAnime ? '' : ' (stagione)'}</span>
						<input type="number" min="0" class="input tabular-nums" bind:value={f.episodi_totali} />
					</label>
					<div class="field">
						<span class="label">Voto</span>
						<Rating bind:value={f.voto_personale} />
					</div>
				</div>
			</section>

			<section class="panel flex flex-col gap-4 p-5">
				<h2 class="section-title">Dettagli</h2>
				<label class="field">
					<span class="label">Titolo</span>
					<input class="input" bind:value={f.titolo} />
				</label>
				<div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
					<label class="field">
						<span class="label">Tipo</span>
						<select class="input" bind:value={f.tipo}>
							<option value={1}>Anime</option>
							<option value={0}>Serie TV</option>
						</select>
					</label>
					<label class="field">
						<span class="label">Anno inizio</span>
						<input class="input tabular-nums" inputmode="numeric" bind:value={f.anno_inizio} />
					</label>
					<label class="field">
						<span class="label">Anno fine</span>
						<input class="input tabular-nums" inputmode="numeric" bind:value={f.anno_fine} />
					</label>
				</div>
				<label class="field">
					<span class="label">Generi, separati da virgola</span>
					<input class="input" bind:value={f.genere} />
				</label>
			</section>

			{#if isAnime || s.id_anilist}
				<section class="panel flex flex-col gap-4 p-5">
					<div class="flex items-center justify-between gap-3">
						<h2 class="section-title">AniList</h2>
						{#if s.id_anilist}
							<a href="https://anilist.co/anime/{s.id_anilist}" target="_blank" rel="noreferrer" class="inline-flex items-center gap-1.5 text-[13px] text-fg-2 hover:text-fg">
								<span class="meta">#{s.id_anilist}</span><Icon name="external" size={14} />
							</a>
						{/if}
					</div>
					{#if s.id_anilist}
						<p class="text-[13px] text-fg-3">
							{data.anilistToken
								? 'Quando salvi, episodi visti, stato e voto vengono copiati anche sulla tua lista AniList.'
								: 'Collegata. Per aggiornare la tua lista AniList quando salvi, aggiungi ANILIST_TOKEN al .env (istruzioni nella pagina AniList).'}
						</p>
						<div class="flex flex-wrap gap-2">
							<button class="btn btn-sm" disabled={alBusy} on:click={pull}><Icon name="download" size={14} />Aggiorna dati da AniList</button>
							{#if data.anilistToken}
								<button class="btn btn-sm" disabled={alBusy} on:click={push}><Icon name="upload" size={14} />Invia ad AniList ora</button>
							{/if}
							<button class="btn btn-sm btn-ghost" on:click={unlink}>Scollega</button>
						</div>
					{:else if linking}
						<MediaSearch source="anilist" query={s.titolo} actionLabel="Collega" on:pick={(e) => link(e.detail)} />
					{:else}
						<p class="text-[13px] text-fg-3">Collega questo anime per prendere copertina ed episodi totali da AniList e tenere allineata la tua lista.</p>
						<div><button class="btn btn-sm" on:click={() => (linking = true)}><Icon name="link" size={14} />Collega ad AniList</button></div>
					{/if}
				</section>
			{/if}

			<div class="flex justify-start">
				<button class="btn btn-sm btn-danger" on:click={remove}><Icon name="trash" size={14} />Elimina</button>
			</div>
		</div>
	</div>
</div>

{#if dirty || notice}
	<div class="fixed inset-x-0 bottom-16 z-40 px-4 lg:bottom-6 lg:pl-64">
		<div class="panel mx-auto flex max-w-xl items-center gap-2 p-2 pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
			<span class="mr-auto truncate text-sm {noticeBad ? 'text-bad' : 'text-fg-2'}">{notice || 'Modifiche non salvate'}</span>
			{#if dirty}
				<button class="btn btn-sm btn-ghost" on:click={() => reset(s)}>Annulla</button>
				<button class="btn btn-sm btn-primary" disabled={saving} on:click={save}>{saving ? 'Salvo…' : 'Salva'}</button>
			{/if}
		</div>
	</div>
{/if}
