<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<p><a href="/courses/{data.course.id}">← {data.course.title}</a></p>
<h1>New exam</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<form method="POST" enctype="multipart/form-data" use:enhance class="stacked">
	<input name="title" placeholder="Title" required />
	<textarea name="description" placeholder="Task text" rows="8"></textarea>
	<label>
		Exam sheet (optional, e.g. a PDF)
		<input name="file" type="file" class="block" />
	</label>
	<p class="text-sm">Add a task text, an exam sheet, or both.</p>
	<button>Create exam</button>
</form>
