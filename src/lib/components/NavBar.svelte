<script>
  import { page } from "$app/stores";

  const links = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/books", label: "Libri", icon: "menu_book" },
    { href: "/serie", label: "Serie", icon: "live_tv" },
    { href: "/artists", label: "Artisti", icon: "group" },
  ];

  $: pathname = $page.url.pathname;
  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
</script>

<!-- Desktop top navbar -->
<nav
  class="hidden lg:flex items-center justify-between px-6 py-3 bg-white/10 backdrop-blur-md border-b border-white/10 relative z-30"
>
  <a href="/" class="font-bold text-white tracking-tight text-lg">Book Archive</a>
  <ul class="flex items-center gap-1">
    {#each links as link}
      <li>
        <a
          href={link.href}
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors {isActive(
            link.href,
          )
            ? 'bg-white/20 text-white shadow-sm'
            : 'text-white/60 hover:text-white hover:bg-white/5'}"
        >
          <span class="material-symbols-outlined text-lg">{link.icon}</span>
          {link.label}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<!-- Mobile bottom nav -->
<nav
  class="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900/90 backdrop-blur-md border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
>
  <ul class="flex items-stretch justify-around">
    {#each links as link}
      <li class="flex-1">
        <a
          href={link.href}
          class="flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-medium transition-colors {isActive(
            link.href,
          )
            ? 'text-green-300'
            : 'text-white/50'}"
        >
          <span class="material-symbols-outlined text-2xl">{link.icon}</span>
          {link.label}
        </a>
      </li>
    {/each}
  </ul>
</nav>
