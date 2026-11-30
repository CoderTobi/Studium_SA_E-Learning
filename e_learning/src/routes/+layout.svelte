<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>E-Learning</title>
</svelte:head>

{#if data.user}
	<nav class="flex items-center gap-4 border-b p-4">
		<a href="/courses">Courses</a>
		{#if data.user.role === 'admin'}
			<a href="/admin">Admin</a>
		{/if}
		<span class="ml-auto">{data.user.username} ({data.user.role})</span>
		<form method="POST" action="/login?/logout">
			<button>Logout</button>
		</form>
	</nav>
{/if}

<main class="mx-auto max-w-4xl p-4">
	{@render children()}
</main>
