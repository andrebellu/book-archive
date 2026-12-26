<script>
	import { page } from '$app/stores';
</script>

<div class="page flex min-h-[60vh] flex-col items-start justify-center gap-3">
	<p class="meta">{$page.status}</p>
	<h1 class="page-title">{$page.error?.message ?? 'Qualcosa non ha funzionato'}</h1>
	<a href="/" class="btn btn-sm mt-2">Torna alla home</a>
</div>
