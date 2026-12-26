<script>
	import SerieTile from '$lib/components/SerieTile.svelte';
	import BookTile from '$lib/components/BookTile.svelte';
	import Icon from '$lib/components/Icon.svelte';
	export let data;

	$: c = data.counts;
	const d = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
	const today = d.charAt(0).toUpperCase() + d.slice(1);
</script>

<svelte:head><title>Archivio</title></svelte:head>

<div class="page">
	<header class="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<p class="meta mb-2">{today}</p>
			<h1 class="page-title">Archivio</h1>
		</div>
		<dl class="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line sm:w-[420px]">
			<div class="bg-ink-900 px-4 py-3">
				<dt class="text-[13px] text-fg-3">Libri</dt>
				<dd class="mt-1 text-2xl tabular-nums text-fg">{c.books}</dd>
			</div>
			<div class="bg-ink-900 px-4 py-3">
				<dt class="text-[13px] text-fg-3">Anime</dt>
				<dd class="mt-1 text-2xl tabular-nums text-fg">{c.anime}</dd>
			</div>
			<div class="bg-ink-900 px-4 py-3">
				<dt class="text-[13px] text-fg-3">Serie TV</dt>
				<dd class="mt-1 text-2xl tabular-nums text-fg">{c.series}</dd>
			</div>
		</dl>
	</header>

	<section class="mb-12">
		<div class="mb-4 flex items-baseline justify-between">
			<h2 class="section-title">
				Stai guardando <span class="meta ml-1.5">{c.watching}</span>
			</h2>
			<a href="/serie?stato=in+corso" class="text-[13px] text-fg-2 hover:text-fg">Tutte</a>
		</div>
		{#if data.watching.length}
			<div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8">
				{#each data.watching as s, i (s.id)}
					<SerieTile serie={s} quick eager={i < 8} />
				{/each}
			</div>
		{:else}
			<p class="text-sm text-fg-3">Nessuna serie in corso</p>
		{/if}
	</section>

	<section class="mb-12">
		<div class="mb-4 flex items-baseline justify-between">
			<h2 class="section-title">
				Stai leggendo <span class="meta ml-1.5">{c.reading}</span>
			</h2>
			<a href="/books?stato=reading" class="text-[13px] text-fg-2 hover:text-fg">Libreria</a>
		</div>
		{#if data.reading.length}
			<div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8">
				{#each data.reading as b (b.id)}
					<BookTile book={b} />
				{/each}
			</div>
		{:else}
			<div class="panel flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
				<p class="text-sm text-fg-2">
					{c.books ? 'Nessun libro in lettura al momento' : 'La libreria è ancora vuota'}
				</p>
				<a href="/books?nuovo=1" class="btn btn-sm"><Icon name="plus" size={14} />Aggiungi un libro</a>
			</div>
		{/if}
	</section>

	<section>
		<h2 class="section-title mb-4">Aggiunti di recente</h2>
		<div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8">
			{#each data.recentSeries as s (s.id)}
				<SerieTile serie={s} />
			{/each}
			{#each data.recentBooks as b (b.id)}
				<BookTile book={b} />
			{/each}
		</div>
	</section>
</div>
