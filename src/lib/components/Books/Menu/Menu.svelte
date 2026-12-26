<script>
  import Search from "./Search.svelte";
  import Add from "./Add.svelte";
  import Filters from "./Filters.svelte";
  import Help from "./Help.svelte";
  import { list, filteredBooks, filteredSeries } from "../../../../store";

  import { goto } from "$app/navigation";
  import { page } from "$app/stores";

  export let mode = "books"; // 'books' | 'series'
  export let filters = {};

  let sortAsc = true;
  function toggleSort() {
    sortAsc = !sortAsc;
    const url = new URL($page.url);
    if (mode === "books") {
      url.searchParams.set("sort", sortAsc ? "title_asc" : "title_desc");
      goto(url, { keepFocus: true, noScroll: true, replaceState: false });
    } else {
      // Legacy client-side sort for series
      filteredSeries.update((arr) =>
        [...arr].sort((a, b) =>
          sortAsc
            ? (a.titolo || "").localeCompare(b.titolo || "")
            : (b.titolo || "").localeCompare(a.titolo || ""),
        ),
      );
    }
  }

  async function handleList() {
    list.update((value) => !value);
  }
</script>

<div
  class="flex flex-row justify-between items-center gap-4 flex-wrap p-4 rounded-2xl shadow-lg bg-white/10 backdrop-blur-md border border-white/10 relative z-10 w-full"
>
  <div class="flex flex-row gap-3 items-center">
    <Search {mode} />
    <Filters {mode} {filters} />
    <button
      class="btn btn-circle btn-ghost text-white hover:bg-white/20"
      aria-label={sortAsc ? "Ordina A-Z" : "Ordina Z-A"}
      on:click={toggleSort}
      title={sortAsc ? "Ordina A-Z" : "Ordina Z-A"}
    >
      <span class="material-symbols-outlined"> sort_by_alpha </span>
    </button>
  </div>
  <div
    class="flex flex-row items-center fixed bottom-20 right-4 z-40 lg:static lg:bottom-auto lg:right-auto"
  >
    {#if mode === "books"}
      <Add />
    {:else}
      <!-- Series Add Button -->
      <a
        href="/serie/add"
        class="btn btn-circle btn-success btn-lg lg:btn-md shadow-xl flex items-center justify-center"
      >
        <span class="material-symbols-outlined">add</span>
      </a>
    {/if}
  </div>
</div>
