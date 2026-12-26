<script>
	import Cover from './Cover.svelte';
	import { bookStatus } from '$lib/status.js';
	export let book;
	export let eager = false;
	$: st = bookStatus(book.reading_status);
</script>

<a href="/book/{book.id}" class="group flex flex-col gap-2.5 rounded-xl outline-offset-4">
	<Cover src={book.cover} title={book.title} {eager} class="transition-opacity duration-150 group-hover:opacity-90" />
	<div class="min-w-0 px-0.5">
		<p class="truncate text-sm font-medium text-fg">{book.title}</p>
		<p class="mt-0.5 flex items-center gap-1.5 text-[13px] text-fg-3">
			<span class="dot {st.dot}" title={st.label}></span>
			<span class="truncate">{book.author_name || 'Autore sconosciuto'}</span>
		</p>
		{#if book.is_borrowed}<p class="meta mt-1">In prestito</p>{/if}
	</div>
</a>
