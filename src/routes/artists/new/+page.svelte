<script>
  import { goto } from "$app/navigation";

  let name = "";
  let surname = "";
  let pic = "";
  let saving = false;
  let error = "";

  async function addAuthor(e) {
    e.preventDefault();
    if (!name.trim()) {
      error = "Il nome è obbligatorio.";
      return;
    }

    saving = true;
    error = "";
    try {
      const res = await fetch("/api/artists/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, surname, pic }),
      });
      if (res.ok) {
        goto("/artists");
      } else {
        const data = await res.json().catch(() => ({}));
        error = data.error || "Errore salvataggio.";
      }
    } catch (e) {
      error = "Errore di rete.";
    } finally {
      saving = false;
    }
  }
</script>

<div class="flex flex-col items-center p-6 max-w-md mx-auto w-full">
  <h1 class="text-2xl font-bold text-white mb-6">Nuovo autore</h1>

  <form
    class="flex flex-col gap-3 w-full bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-6"
    on:submit={addAuthor}
  >
    {#if pic}
      <img
        src={pic}
        alt="Anteprima"
        class="w-32 h-32 object-cover rounded-xl mx-auto"
      />
    {/if}

    <input
      class="input input-bordered"
      type="text"
      placeholder="Nome"
      bind:value={name}
      required
    />
    <input
      class="input input-bordered"
      type="text"
      placeholder="Cognome"
      bind:value={surname}
    />
    <input
      class="input input-bordered"
      type="text"
      placeholder="URL foto"
      bind:value={pic}
    />

    {#if error}
      <div class="text-error text-sm">{error}</div>
    {/if}

    <div class="flex gap-2 mt-2">
      <button type="submit" class="btn btn-success flex-1" disabled={saving}>
        {saving ? "Salvataggio..." : "Salva"}
      </button>
      <button
        type="button"
        class="btn"
        on:click={() => goto("/artists")}
      >
        Annulla
      </button>
    </div>
  </form>
</div>
