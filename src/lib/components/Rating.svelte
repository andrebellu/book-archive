<script>
	import Icon from './Icon.svelte';
	export let value = null;
</script>

<div class="flex items-center gap-0.5" role="radiogroup" aria-label="Voto">
	{#each [1, 2, 3, 4, 5] as n}
		<button
			type="button"
			role="radio"
			aria-checked={value === n}
			aria-label="{n} su 5"
			class="rounded p-1 transition-colors duration-150 {value >= n ? 'text-amber' : 'text-ink-700 hover:text-fg-3'}"
			on:click={() => (value = value === n ? null : n)}
		>
			<Icon name="star-fill" size={18} />
		</button>
	{/each}
</div>
