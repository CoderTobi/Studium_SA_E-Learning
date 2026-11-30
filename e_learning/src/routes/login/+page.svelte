<script lang="ts">
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<h1>E-Learning</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<div class="grid gap-8 md:grid-cols-2">
	<section>
		<h2>Login</h2>
		<form method="POST" action="?/login" class="stacked">
			<input name="username" placeholder="Username" autocomplete="username" required />
			<input
				name="password"
				type="password"
				placeholder="Password"
				autocomplete="current-password"
				required
			/>
			<button>Login</button>
		</form>
	</section>

	<section>
		<h2>Register</h2>
		<form method="POST" action="?/register" class="stacked">
			<input name="username" placeholder="Username" autocomplete="username" required />
			<input
				name="password"
				type="password"
				placeholder="Password (at least 6 characters)"
				autocomplete="new-password"
				required
			/>
			<button>Register</button>
		</form>
		<p class="mt-2 text-sm">New accounts are students. An admin can change the role.</p>
	</section>
</div>
