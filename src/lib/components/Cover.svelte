<script>
	/** Copertina 2:3 con caricamento lazy e, opzionale, il nastro di avanzamento. */
	export let src = null;
	export let title = '';
	/** @type {number | null} 0..1 */
	export let progress = null;
	export let eager = false;
	let className = '';
	export { className as class };

	let failed = false;
	$: if (src) failed = false;
	$: showImg = src && !failed && !src.endsWith('/questionmark.png');
	$: initials = title
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0])
		.join('')
		.toUpperCase();
</script>

<div class="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-ink-800 {className}">
	{#if showImg}
		<img
			{src}
			alt=""
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			class="h-full w-full object-cover"
			on:error={() => (failed = true)}
		/>
	{:else}
		<div class="flex h-full w-full flex-col justify-between border border-line p-3">
			<span class="font-serif text-2xl text-fg-3">{initials}</span>
			<span class="line-clamp-3 text-xs text-fg-3">{title}</span>
		</div>
	{/if}
	<div class="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/[0.06]"></div>
	{#if progress !== null && progress > 0}
		<div class="absolute inset-x-0 bottom-0 h-1 bg-black/50">
			<div class="h-full bg-amber" style="width: {Math.round(progress * 100)}%"></div>
		</div>
	{/if}
</div>
