<script>
	import '../app.css';
	import NavBar from '$lib/components/NavBar.svelte';
</script>

<NavBar />
<main class="min-h-screen lg:pl-60">
	<slot />
</main>
