<script lang="ts">
	import { enhance } from '$app/forms';
	import { ROLES } from '#lib/types.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<h1>User management</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<table>
	<thead>
		<tr><th>Username</th><th>Role</th><th>Registered</th><th></th></tr>
	</thead>
	<tbody>
		{#each data.users as user (user.id)}
			<tr>
				<td>{user.username}</td>
				<td>
					{#if user.id === data.user?.id}
						{user.role} (you)
					{:else}
						<!-- no reset after saving, otherwise the select would jump back to its first option -->
						<form
							method="POST"
							action="?/setRole"
							use:enhance={() =>
								({ update }) =>
									update({ reset: false })}
							class="flex gap-2"
						>
							<input type="hidden" name="userId" value={user.id} />
							<select name="role" value={user.role}>
								{#each ROLES as role (role)}
									<option value={role}>{role}</option>
								{/each}
							</select>
							<button>Save</button>
						</form>
					{/if}
				</td>
				<td>{user.createdAt}</td>
				<td>
					{#if user.id !== data.user?.id}
						<form method="POST" action="?/deleteUser" use:enhance>
							<input type="hidden" name="userId" value={user.id} />
							<button
								onclick={(e) => {
									if (!confirm(`Delete ${user.username}?`)) e.preventDefault();
								}}
							>
								Delete
							</button>
						</form>
					{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<h2>Add user</h2>
<form method="POST" action="?/createUser" use:enhance class="stacked">
	<input name="username" placeholder="Username" required />
	<input
		name="password"
		type="password"
		placeholder="Password"
		autocomplete="new-password"
		required
	/>
	<select name="role">
		{#each ROLES as role (role)}
			<option value={role}>{role}</option>
		{/each}
	</select>
	<button>Add user</button>
</form>
