<script>
    import { goto } from "$app/navigation";
</script>

<button
    class="card card-compact shadow-xl bg-success flex flex-col justify-center items-center
    hover:shadow-2xl transition-all duration-300 cursor-pointer hover:scale-110
    fixed bottom-20 right-4 z-40 w-16 h-16
    lg:static lg:bottom-auto lg:right-auto lg:w-52 lg:h-52 lg:mt-5"
    on:click={() => {
        goto("/artists/new");
    }}
>
    <div class="text-6xl font-bold">+</div>
</button>
