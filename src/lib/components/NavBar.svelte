<script>
	import { page, navigating } from '$app/stores';
	import Icon from './Icon.svelte';

	const links = [
		{ href: '/', label: 'Home', icon: 'home' },
		{ href: '/books', label: 'Libri', icon: 'book' },
		{ href: '/serie', label: 'Serie e anime', short: 'Serie', icon: 'tv' },
		{ href: '/artists', label: 'Autori', icon: 'users' },
		{ href: '/anilist', label: 'AniList', icon: 'sync' }
	];

	$: pathname = $page.url.pathname;
	$: isActive = (href) =>
		href === '/' ? pathname === '/' : pathname.startsWith(href) || (href === '/books' && pathname.startsWith('/book/'));
</script>

<!-- Barra di caricamento: la navigazione passa dal DB remoto, quindi diamo un segnale -->
{#if $navigating}
	<div class="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
		<div class="loading-bar h-full w-1/3 bg-amber"></div>
	</div>
{/if}

<aside class="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-ink-950 px-3 py-5 lg:flex">
	<a href="/" class="mb-6 flex items-center gap-2.5 px-3">
		<span class="flex h-6 w-5 items-end gap-[2px]" aria-hidden="true">
			<span class="h-full w-1.5 rounded-[2px] bg-fg-2"></span>
			<span class="h-4/5 w-1.5 rounded-[2px] bg-fg-3"></span>
			<span class="h-[90%] w-1.5 rounded-[2px] bg-amber"></span>
		</span>
		<span class="text-[16px] font-medium text-fg">Archivio</span>
	</a>
	<nav>
		<ul class="flex flex-col gap-0.5">
			{#each links as link}
				<li>
					<a
						href={link.href}
						aria-current={isActive(link.href) ? 'page' : undefined}
						class="flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors duration-150 ease-out
							{isActive(link.href) ? 'bg-ink-800 text-fg' : 'text-fg-2 hover:bg-ink-850 hover:text-fg'}"
					>
						<Icon name={link.icon} class={isActive(link.href) ? 'text-fg' : 'text-fg-3'} />
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</aside>

<nav
	class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
>
	<ul class="flex">
		{#each links as link}
			<li class="flex-1">
				<a
					href={link.href}
					aria-current={isActive(link.href) ? 'page' : undefined}
					class="flex h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-150
						{isActive(link.href) ? 'text-fg' : 'text-fg-3'}"
				>
					<Icon name={link.icon} size={20} />
					{link.short ?? link.label}
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	.loading-bar {
		animation: slide 1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
	}
	@keyframes slide {
		from { transform: translateX(-100%); }
		to { transform: translateX(300%); }
	}
</style>
