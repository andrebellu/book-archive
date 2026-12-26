<script>
	import Cover from './Cover.svelte';
	import Icon from './Icon.svelte';
	import { serieProgress, serieProgressLabel, serieStatus } from '$lib/status.js';

	export let serie;
	export let quick = false;
	export let selectable = false;
	export let selected = false;
	export let eager = false;

	import { createEventDispatcher } from 'svelte';
	const dispatch = createEventDispatcher();

	let saving = false;
	let flash = '';

	// +1 episodio senza aprire la scheda (aggiornamento ottimistico)
	async function nextEpisode(e) {
		e.preventDefault();
		e.stopPropagation();
		if (saving) return;
		const prev = serie;
		const ep = (serie.episodio_corrente || 0) + 1;
		const done = serie.episodi_totali > 0 && ep >= serie.episodi_totali;
		serie = { ...serie, episodio_corrente: ep, ...(done ? { stato: 'completa' } : {}) };
		saving = true;
		try {
			const res = await fetch('/api/serie/edit', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ id: serie.id, episodio_corrente: ep, ...(done ? { stato: 'completa' } : {}) })
			});
			if (!res.ok) throw new Error();
			const body = await res.json();
			flash = body.anilist === 'ok' ? 'Salvato anche su AniList' : body.anilist ? 'AniList non aggiornato' : '';
			dispatch('change', serie);
		} catch {
			serie = prev;
			flash = 'Non salvato';
		} finally {
			saving = false;
			if (flash) setTimeout(() => (flash = ''), 2000);
		}
	}

	function onClick(e) {
		if (selectable) {
			e.preventDefault();
			dispatch('toggle', serie.id);
		}
	}

	$: st = serieStatus(serie.stato);
</script>

<a
	href="/serie/{serie.id}"
	class="group flex flex-col gap-2.5 rounded-xl outline-offset-4"
	on:click={onClick}
	aria-current={selectable && selected ? "true" : undefined}
>
	<div class="relative">
		<Cover
			src={serie.cover}
			title={serie.titolo}
			progress={serieProgress(serie)}
			{eager}
			class="transition-opacity duration-150 group-hover:opacity-90 {selected ? 'ring-2 ring-amber' : ''}"
		/>
		{#if selectable}
			<span
				class="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-md border
					{selected ? 'border-amber bg-amber text-amber-ink' : 'border-white/30 bg-black/50 text-transparent'}"
			>
				<Icon name="check" size={14} />
			</span>
		{:else if quick && serie.stato === 'in corso'}
			<button
				type="button"
				class="btn btn-sm absolute bottom-3 right-2 border-white/10 bg-ink-900/90 px-2.5 backdrop-blur"
				on:click={nextEpisode}
				disabled={saving}
				title="Segna il prossimo episodio come visto"
			>
				<Icon name="plus" size={14} />1 ep
			</button>
		{/if}
		{#if flash}
			<span class="absolute inset-x-2 top-2 rounded-md bg-ink-900/90 px-2 py-1 text-center text-xs text-fg">{flash}</span>
		{/if}
	</div>
	<div class="min-w-0 px-0.5">
		<p class="truncate text-sm font-medium text-fg">{serie.titolo}</p>
		<p class="mt-0.5 flex items-center gap-1.5 text-[13px] text-fg-3">
			<span class="dot {st.dot}"></span>
			<span class="truncate">{serie.stato === 'in corso' ? serieProgressLabel(serie) : st.label}</span>
		</p>
	</div>
</a>
