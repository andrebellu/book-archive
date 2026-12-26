<script>
	import { invalidateAll } from '$app/navigation';
	import { tick } from 'svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { norm, SERIE_STATUS } from '$lib/status.js';

	export let data;

	const AL_STATUS = {
		CURRENT: 'in corso',
		REPEATING: 'in corso',
		PAUSED: 'in corso',
		COMPLETED: 'completa',
		PLANNING: 'da iniziare',
		DROPPED: 'droppata'
	};

	let user = data.defaultUser;
	let loading = false;
	let error = '';
	let entries = null;
	let checked = new Set();
	let importing = false;
	let result = '';
	/** quante righe mostrare per gruppo (liste AniList possono avere migliaia di voci) */
	let shown = {};
	const PAGE = 100;

	async function loadList() {
		loading = true;
		error = '';
		result = '';
		try {
			const res = await fetch(`/api/anilist/list?user=${encodeURIComponent(user.trim())}`);
			const body = await res.json();
			if (!res.ok) throw new Error(body.error);
			entries = body.entries;
			shown = {};
			await tick();
			checked = new Set(rows.filter((r) => r.kind !== 'same').map((r) => r.media.id));
		} catch (e) {
			error = e.message;
			entries = null;
		} finally {
			loading = false;
		}
	}

	// Confronto con l'archivio locale
	$: byAnilist = new Map(data.local.filter((l) => l.id_anilist).map((l) => [l.id_anilist, l]));
	$: byTitle = new Map(data.local.filter((l) => !l.id_anilist).map((l) => [norm(l.titolo), l]));
	$: rows = (entries ?? []).map((e) => {
		const linked = byAnilist.get(e.media.id);
		if (linked) {
			const same = linked.stato === AL_STATUS[e.status] && (linked.episodio_corrente ?? 0) === e.progress;
			return { ...e, local: linked, kind: same ? 'same' : 'diff' };
		}
		const t = byTitle.get(norm(e.media.title)) ?? byTitle.get(norm(e.media.title_romaji));
		if (t) return { ...e, local: t, kind: 'match' };
		return { ...e, local: null, kind: 'new' };
	});

	const GROUPS = [
		{ kind: 'new', title: 'Nuovi', hint: 'Non sono nell\u2019archivio: verranno aggiunti come anime' },
		{ kind: 'match', title: 'Da collegare', hint: 'Stesso titolo di una voce che hai già: verrà collegata e aggiornata con i dati AniList' },
		{ kind: 'diff', title: 'Diversi da AniList', hint: 'Già collegati, ma episodi o stato non coincidono: selezionati prendono i valori di AniList' }
	];
	$: sameCount = rows.filter((r) => r.kind === 'same').length;

	function toggle(id) {
		checked.has(id) ? checked.delete(id) : checked.add(id);
		checked = checked;
	}
	function toggleGroup(kind, on) {
		for (const r of rows.filter((r) => r.kind === kind)) on ? checked.add(r.media.id) : checked.delete(r.media.id);
		checked = checked;
	}

	async function runImport() {
		importing = true;
		result = '';
		try {
			const pick = ({ id, title, cover, genres, year_start, year_end, episodes }) => ({ id, title, cover, genres, year_start, year_end, episodes });
			const items = rows
				.filter((r) => r.kind !== 'same' && checked.has(r.media.id))
				.map((r) => ({ localId: r.local?.id, status: r.status, progress: r.progress, score: r.score, media: pick(r.media) }));
			// a blocchi: il server accetta body fino a 512 KB
			let created = 0;
			let linked = 0;
			for (let i = 0; i < items.length; i += 300) {
				const res = await fetch('/api/anilist/import', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ items: items.slice(i, i + 300) })
				});
				const body = await res.json();
				if (!res.ok) throw new Error(body.error);
				created += body.created;
				linked += body.linked;
				result = `${created} aggiunti, ${linked} collegati o aggiornati`;
			}
			await invalidateAll();
			checked = new Set();
		} catch (e) {
			error = e.message;
		} finally {
			importing = false;
		}
	}
	$: selectedCount = rows.filter((r) => r.kind !== 'same' && checked.has(r.media.id)).length;
</script>

<svelte:head><title>AniList · Archivio</title></svelte:head>

<div class="page max-w-[1100px]">
	<header class="mb-8">
		<h1 class="page-title">AniList</h1>
		<p class="mt-2 max-w-xl text-sm text-fg-2">
			Importa la tua lista anime, collega le voci che hai già e tieni allineato l’avanzamento
		</p>
	</header>

	<div class="grid gap-6 lg:grid-cols-[1fr_320px]">
		<div class="flex min-w-0 flex-col gap-6">
			<form class="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-end" on:submit|preventDefault={loadList}>
				<label class="field flex-1">
					<span class="label">Nome utente AniList</span>
					<input class="input" bind:value={user} placeholder="es. il tuo username" required />
				</label>
				<button class="btn btn-primary" disabled={loading || !user.trim()}>
					<Icon name="download" />{loading ? 'Carico…' : 'Carica lista'}
				</button>
			</form>

			{#if error}<p class="text-sm text-bad">{error}</p>{/if}
			{#if result}<p class="text-sm text-ok">{result}</p>{/if}

			{#if entries}
				<p class="meta">
					{entries.length} voci su AniList · {sameCount} già allineate
				</p>
				{#each GROUPS as g}
					{@const list = rows.filter((r) => r.kind === g.kind)}
					{#if list.length}
						<section class="panel overflow-hidden">
							<div class="flex items-start justify-between gap-4 border-b border-line p-4">
								<div>
									<h2 class="section-title">{g.title} <span class="meta ml-1">{list.length}</span></h2>
									<p class="mt-1 text-[13px] text-fg-3">{g.hint}</p>
								</div>
								<div class="flex shrink-0 gap-1">
									<button class="btn btn-sm btn-ghost" on:click={() => toggleGroup(g.kind, true)}>Tutti</button>
									<button class="btn btn-sm btn-ghost" on:click={() => toggleGroup(g.kind, false)}>Nessuno</button>
								</div>
							</div>
							<ul class="divide-y divide-[rgb(239_233_222/0.06)]">
								{#each list.slice(0, shown[g.kind] ?? PAGE) as r (r.media.id)}
									{@const st = SERIE_STATUS[AL_STATUS[r.status]]}
									<li>
										<label class="flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors duration-150 hover:bg-ink-800">
											<input
												type="checkbox"
												class="h-4 w-4 shrink-0 accent-[#e2a54a]"
												checked={checked.has(r.media.id)}
												on:change={() => toggle(r.media.id)}
											/>
											<span class="h-12 w-8 shrink-0 overflow-hidden rounded bg-ink-800">
												{#if r.media.cover_small}<img src={r.media.cover_small} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
											</span>
											<span class="min-w-0 flex-1">
												<span class="block truncate text-sm text-fg">{r.media.title}</span>
												<span class="flex items-center gap-1.5 text-[13px] text-fg-3">
													<span class="dot {st.dot}"></span>{st.label}
													<span class="meta">· ep {r.progress}{r.media.episodes ? ` di ${r.media.episodes}` : ''}</span>
												</span>
											</span>
											{#if r.local}
												<span class="hidden min-w-0 max-w-[40%] text-right text-[13px] text-fg-3 sm:block">
													<span class="block truncate">{r.local.titolo}</span>
													{#if r.kind === 'diff'}
														<span class="meta">qui: {SERIE_STATUS[r.local.stato]?.label ?? 'senza stato'} · ep {r.local.episodio_corrente}</span>
													{/if}
												</span>
											{/if}
										</label>
									</li>
								{/each}
							</ul>
							{#if list.length > (shown[g.kind] ?? PAGE)}
								<div class="border-t border-line p-2">
									<button class="btn btn-sm btn-ghost w-full" on:click={() => (shown = { ...shown, [g.kind]: (shown[g.kind] ?? PAGE) + 300 })}>
										Mostra altri <span class="meta">{list.length - (shown[g.kind] ?? PAGE)}</span>
									</button>
								</div>
							{/if}
						</section>
					{/if}
				{/each}

				{#if rows.some((r) => r.kind !== 'same')}
					<div class="sticky bottom-16 z-10 lg:bottom-6">
						<div class="panel flex items-center gap-3 p-2 pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
							<span class="mr-auto text-sm text-fg-2"><span class="tabular-nums text-fg">{selectedCount}</span> selezionati</span>
							<button class="btn btn-accent" disabled={importing || !selectedCount} on:click={runImport}>
								{importing ? 'Importo…' : 'Importa selezionati'}
							</button>
						</div>
					</div>
				{:else}
					<p class="text-sm text-fg-2">L’archivio è già allineato con AniList</p>
				{/if}
			{/if}
		</div>

		<aside class="panel flex h-fit flex-col gap-3 p-5">
			<h2 class="section-title">Sincronizzazione</h2>
			{#if data.token && data.viewer && !data.viewer.error}
				<p class="flex items-center gap-2 text-sm text-fg"><span class="dot bg-ok"></span>Connesso come {data.viewer.name}</p>
				<p class="text-[13px] text-fg-3">
					Quando cambi episodi, stato o voto di un anime collegato, la modifica viene salvata anche sulla tua lista AniList.
				</p>
			{:else if data.token}
				<p class="flex items-center gap-2 text-sm text-bad"><span class="dot bg-bad"></span>Token non valido</p>
				<p class="text-[13px] text-fg-3">{data.viewer?.error}. I token AniList scadono dopo un anno: generane uno nuovo.</p>
			{:else}
				<p class="flex items-center gap-2 text-sm text-fg-2"><span class="dot bg-fg-3"></span>Solo lettura</p>
				<p class="text-[13px] text-fg-3">L’import funziona già. Per scrivere sulla tua lista AniList serve un token:</p>
			{/if}
			{#if !data.token || data.viewer?.error}
				<ol class="flex list-decimal flex-col gap-2 pl-4 text-[13px] text-fg-2 marker:text-fg-3">
					<li>
						Su <a class="text-fg underline decoration-line-2 underline-offset-2" href="https://anilist.co/settings/developer" target="_blank" rel="noreferrer">anilist.co/settings/developer</a>
						crea un client con redirect URL <code class="font-mono text-xs text-fg">https://anilist.co/api/v2/oauth/pin</code>
					</li>
					<li>
						Apri <code class="break-all font-mono text-xs text-fg">https://anilist.co/api/v2/oauth/authorize?client_id=ID&amp;response_type=token</code> con il tuo ID client e autorizza
					</li>
					<li>Copia il token in <code class="font-mono text-xs text-fg">.env</code> come <code class="font-mono text-xs text-fg">ANILIST_TOKEN=…</code> e riavvia il sito</li>
				</ol>
			{/if}
		</aside>
	</div>
</div>
