<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { subscribeToCourseChanges } from '#lib/courseEvents.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// Observer: reload when the Kurs-Manager reports a change of this course.
	onMount(() =>
		subscribeToCourseChanges((change) => {
			if (change.courseId === data.course.id) invalidateAll();
		})
	);
</script>

<p><a href="/courses">← All courses</a></p>
<h1>{data.course.title}</h1>
<p>Teacher: {data.course.teacherName}</p>
{#if data.course.description}
	<p class="mt-2 whitespace-pre-wrap">{data.course.description}</p>
{/if}

{#if form?.error}
	<p class="error mt-4">{form.error}</p>
{/if}

{#if data.user?.role === 'student'}
	<div class="mt-4">
		{#if data.isEnrolled}
			<form method="POST" action="?/unenroll" use:enhance>
				<button>Unenroll</button>
			</form>
		{:else}
			<form method="POST" action="?/enroll" use:enhance>
				<button>Enroll</button>
			</form>
			<p class="mt-2">Enroll to see the materials and exams of this course.</p>
		{/if}
	</div>
{/if}

{#if data.canSeeContent}
	<h2>Materials</h2>
	{#if data.materials.length === 0}
		<p>No materials yet.</p>
	{:else}
		<table>
			<thead>
				<tr>
					<th>Title</th><th>File</th><th>Uploaded</th>{#if data.isTeacher}<th></th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each data.materials as material (material.id)}
					<tr>
						<td>{material.title}</td>
						<td><a href="/materials/{material.id}">{material.originalName}</a></td>
						<td>{material.uploadedAt}</td>
						{#if data.isTeacher}
							<td>
								<form method="POST" action="?/deleteMaterial" use:enhance>
									<input type="hidden" name="materialId" value={material.id} />
									<button
										onclick={(e) => {
											if (!confirm(`Delete ${material.title}?`)) e.preventDefault();
										}}
									>
										Delete
									</button>
								</form>
							</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}

	{#if data.isTeacher}
		<h2>Upload material</h2>
		<form
			method="POST"
			action="?/uploadMaterial"
			enctype="multipart/form-data"
			use:enhance
			class="stacked"
		>
			<input name="title" placeholder="Title (optional, default: file name)" />
			<input name="file" type="file" required />
			<button>Upload</button>
		</form>
	{/if}

	<h2>Exams</h2>
	{#if data.exams.length === 0}
		<p>No exams yet.</p>
	{:else}
		<ul class="list-disc pl-6">
			{#each data.exams as exam (exam.id)}
				<li><a href="/exams/{exam.id}">{exam.title}</a></li>
			{/each}
		</ul>
	{/if}
	{#if data.isTeacher}
		<p class="mt-2"><a href="/courses/{data.course.id}/exams/new">Create exam</a></p>
	{/if}
{/if}

{#if data.isTeacher || data.user?.role === 'admin'}
	<h2>Enrolled students</h2>
	{#if data.enrollments.length === 0}
		<p>No students enrolled yet.</p>
	{:else}
		<ul class="list-disc pl-6">
			{#each data.enrollments as enrollment (enrollment.userId)}
				<li>{enrollment.username} (since {enrollment.enrolledAt})</li>
			{/each}
		</ul>
	{/if}
{/if}
