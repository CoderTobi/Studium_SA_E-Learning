<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<p><a href="/courses/{data.course.id}">← {data.course.title}</a></p>
<h1>{data.exam.title}</h1>

{#if data.exam.description}
	<p class="whitespace-pre-wrap">{data.exam.description}</p>
{/if}
{#if data.exam.fileId}
	<p class="mt-2"><a href="/exams/{data.exam.id}/file">Download exam sheet</a></p>
{/if}

{#if form?.error}
	<p class="error mt-4">{form.error}</p>
{/if}

{#if data.user?.role === 'student'}
	{#if data.mySubmission}
		{@const submission = data.mySubmission}
		<h2>Your submission</h2>
		<p>Submitted: {submission.submittedAt}</p>
		{#if submission.answerText}
			<p class="mt-2 whitespace-pre-wrap">{submission.answerText}</p>
		{/if}
		{#if submission.fileId}
			<p class="mt-2"><a href="/submissions/{submission.id}/file">Download your answer file</a></p>
		{/if}

		<h2>Result</h2>
		{#if submission.grade === null}
			<p>Not graded yet.</p>
		{:else}
			<p>Grade: <strong>{submission.grade.toFixed(1)}</strong></p>
			{#if submission.feedback}
				<p class="whitespace-pre-wrap">Feedback: {submission.feedback}</p>
			{/if}
		{/if}
	{:else}
		<h2>Submit</h2>
		<form method="POST" action="?/submit" enctype="multipart/form-data" use:enhance class="stacked">
			<textarea name="answerText" placeholder="Your answer" rows="10"></textarea>
			<label>
				Answer file (optional)
				<input name="file" type="file" class="block" />
			</label>
			<p class="text-sm">You can submit only once.</p>
			<button>Submit</button>
		</form>
	{/if}
{/if}

{#if data.isTeacher || data.user?.role === 'admin'}
	<h2>Submissions</h2>
	{#if data.submissions.length === 0}
		<p>No submissions yet.</p>
	{:else}
		<table>
			<thead>
				<tr><th>Student</th><th>Answer</th><th>Grade</th><th>Feedback</th></tr>
			</thead>
			<tbody>
				{#each data.submissions as submission (submission.id)}
					<tr>
						<td>{submission.studentName}<br /><small>{submission.submittedAt}</small></td>
						<td>
							{#if submission.answerText}
								<p class="whitespace-pre-wrap">{submission.answerText}</p>
							{/if}
							{#if submission.fileId}
								<a href="/submissions/{submission.id}/file">Answer file</a>
							{/if}
						</td>
						{#if data.isTeacher}
							<td colspan="2">
								<form
									method="POST"
									action="?/grade"
									use:enhance={() =>
										({ update }) =>
											update({ reset: false })}
									class="flex flex-col gap-2"
								>
									<input type="hidden" name="submissionId" value={submission.id} />
									<input
										name="grade"
										type="number"
										min="1"
										max="5"
										step="0.1"
										placeholder="1.0 – 5.0"
										value={submission.grade ?? ''}
										required
									/>
									<textarea name="feedback" placeholder="Feedback" rows="2"
										>{submission.feedback ?? ''}</textarea
									>
									<button>{submission.grade === null ? 'Grade' : 'Update grade'}</button>
								</form>
							</td>
						{:else}
							<td>{submission.grade?.toFixed(1) ?? 'Not graded'}</td>
							<td class="whitespace-pre-wrap">{submission.feedback ?? ''}</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
{/if}
