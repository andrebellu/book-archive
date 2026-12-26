<script>
	import { goto } from '$app/navigation';
	import Cover from '$lib/components/Cover.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import Rating from '$lib/components/Rating.svelte';
	import MediaSearch from '$lib/components/MediaSearch.svelte';
	import { SERIE_STATUS } from '$lib/status.js';

	let source = 'anilist';
	let query = '';
	let f = blank();
	function blank() {
		return {
			titolo: '',
			cover: '',
			genere: '',
			anno_inizio: '',
			anno_fine: '',
			voto_personale: null,
			tipo: 1,
			stagioni: 1,
			episodi_totali: 0,
			episodio_corrente: 0,
			stato: 'da iniziare',
			id_tmdb: null,
			id_anilist: null
		};
	}

	function pick(e) {
		const r = e.detail;
		f = {
			...f,
			titolo: r.title,
			cover: r.cover ?? '',
			anno_inizio: r.year_start ?? '',
			anno_fine: r.year_end ?? '',
			genere: r.genres?.join(', ') ?? '',
			episodi_totali: r.episodes ?? 0,
			tipo: r.source === 'anilist' || r.language === 'ja' ? 1 : 0,
			id_anilist: r.source === 'anilist' ? r.id : null,
			id_tmdb: r.source === 'tmdb' ? r.id : null
		};
	}

	let saving = false;
	let error = '';
	async function save() {
		saving = true;
		error = '';
		try {
			const res = await fetch('/api/serie/add', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(f)
			});
			const body = await res.json();
			if (!res.ok) throw new Error(body.error || 'Salvataggio non riuscito');
			goto(`/serie/${body.id}`);
		} catch (e) {
			error = e.message;
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head><title>Aggiungi serie · Archivio</title></svelte:head>

<div class="page max-w-[1100px]">
	<a href="/serie" class="mb-6 inline-flex items-center gap-2 text-[13px] text-fg-2 hover:text-fg">
		<Icon name="arrow-left" size={14} />Serie e anime
	</a>
	<h1 class="page-title mb-8">Aggiungi una serie</h1>

	<div class="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
		<section class="flex flex-col gap-4">
			<div class="flex items-center justify-between gap-3">
				<h2 class="section-title">Cerca</h2>
				<div class="seg">
					<button aria-pressed={source === 'anilist'} on:click={() => (source = 'anilist')}>AniList</button>
					<button aria-pressed={source === 'tmdb'} on:click={() => (source = 'tmdb')}>TMDB</button>
				</div>
			</div>
			<p class="text-[13px] text-fg-3">
				{source === 'anilist'
					? 'Per gli anime: compila titolo, copertina, generi ed episodi e collega la voce ad AniList.'
					: 'Per serie TV e film: compila titolo, copertina e anno.'}
			</p>
			<MediaSearch {source} bind:query actionLabel="Compila" autofocus on:pick={pick} />
		</section>

		<form class="panel flex flex-col gap-4 p-5" on:submit|preventDefault={save}>
			<div class="flex gap-4">
				<div class="w-24 shrink-0"><Cover src={f.cover} title={f.titolo || 'Nuova serie'} /></div>
				<div class="flex min-w-0 flex-1 flex-col gap-3">
					<label class="field">
						<span class="label">Titolo</span>
						<input class="input" bind:value={f.titolo} required />
					</label>
					<label class="field">
						<span class="label">Copertina</span>
						<input class="input" bind:value={f.cover} placeholder="URL immagine" />
					</label>
				</div>
			</div>
			{#if f.id_anilist}
				<p class="meta flex items-center gap-1.5"><Icon name="link" size={12} />Collegata ad AniList #{f.id_anilist}</p>
			{/if}
			<div class="grid grid-cols-2 gap-4">
				<label class="field">
					<span class="label">Tipo</span>
					<select class="input" bind:value={f.tipo}>
						<option value={1}>Anime</option>
						<option value={0}>Serie TV</option>
					</select>
				</label>
				<label class="field">
					<span class="label">Stato</span>
					<select class="input" bind:value={f.stato}>
						{#each Object.entries(SERIE_STATUS) as [k, s]}<option value={k}>{s.label}</option>{/each}
					</select>
				</label>
				{#if f.tipo === 0}
					<label class="field">
						<span class="label">Stagioni</span>
						<input type="number" min="1" class="input tabular-nums" bind:value={f.stagioni} />
					</label>
				{/if}
				<label class="field">
					<span class="label">Episodi totali</span>
					<input type="number" min="0" class="input tabular-nums" bind:value={f.episodi_totali} />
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
			<div class="field">
				<span class="label">Voto</span>
				<Rating bind:value={f.voto_personale} />
			</div>
			{#if error}<p class="text-[13px] text-bad">{error}</p>{/if}
			<div class="flex justify-end gap-2 border-t border-line pt-4">
				<button type="button" class="btn btn-ghost" on:click={() => (f = blank())}>Svuota</button>
				<button type="submit" class="btn btn-primary" disabled={saving || !f.titolo}>{saving ? 'Salvo…' : 'Salva'}</button>
			</div>
		</form>
	</div>
</div>
