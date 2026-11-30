<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { subscribeToCourseChanges } from '#lib/courseEvents.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let role = $derived(data.user?.role);
	let myCourseIds = $derived(new Set(data.myCourses.map((course) => course.id)));

	// Observer: reload the lists whenever the Kurs-Manager reports a change.
	onMount(() => subscribeToCourseChanges(() => invalidateAll()));
</script>

<h1>Courses</h1>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

{#if role !== 'admin'}
	<h2>My courses</h2>
	{#if data.myCourses.length === 0}
		<p>
			{role === 'teacher'
				? 'You have not created a course yet.'
				: 'You are not enrolled in a course yet.'}
		</p>
	{:else}
		<ul class="list-disc pl-6">
			{#each data.myCourses as course (course.id)}
				<li><a href="/courses/{course.id}">{course.title}</a></li>
			{/each}
		</ul>
	{/if}
{/if}

{#if role === 'teacher'}
	<h2>Create course</h2>
	<form method="POST" action="?/create" use:enhance class="stacked">
		<input name="title" placeholder="Title" required />
		<textarea name="description" placeholder="Description (optional)" rows="3"></textarea>
		<button>Create course</button>
	</form>
{/if}

<h2>All courses</h2>
{#if data.allCourses.length === 0}
	<p>There are no courses yet.</p>
{:else}
	<table>
		<thead>
			<tr><th>Course</th><th>Teacher</th><th></th></tr>
		</thead>
		<tbody>
			{#each data.allCourses as course (course.id)}
				<tr>
					<td><a href="/courses/{course.id}">{course.title}</a></td>
					<td>{course.teacherName}</td>
					<td>
						{#if role === 'student'}
							{#if myCourseIds.has(course.id)}
								Enrolled
							{:else}
								<form method="POST" action="?/enroll" use:enhance>
									<input type="hidden" name="courseId" value={course.id} />
									<button>Enroll</button>
								</form>
							{/if}
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/if}
