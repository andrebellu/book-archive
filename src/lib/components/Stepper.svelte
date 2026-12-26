<script>
	import Icon from './Icon.svelte';
	export let value = 0;
	export let min = 0;
	export let max = null;
	export let label = '';
	const set = (v) => (value = Math.max(min, max ? Math.min(max, v) : v));
</script>

<div class="flex items-center justify-between gap-4">
	<span class="text-sm text-fg-2">{label}</span>
	<div class="flex items-center gap-1">
		<button type="button" class="btn btn-sm btn-icon w-8" on:click={() => set((value || 0) - 1)} aria-label="Meno"><Icon name="minus" size={14} /></button>
		<input
			type="number"
			bind:value
			{min}
			max={max || undefined}
			class="input no-spin h-8 w-16 px-1 text-center tabular-nums"
			aria-label={label}
		/>
		<button type="button" class="btn btn-sm btn-icon w-8" on:click={() => set((value || 0) + 1)} aria-label="Più"><Icon name="plus" size={14} /></button>
	</div>
</div>
