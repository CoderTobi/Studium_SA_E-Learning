// Prüfungs Ansicht (create): the course's teacher creates a new exam.

import { redirect } from '@sveltejs/kit';
import { courseManager } from '#lib/server/business-logic/course-management/CourseManager.ts';
import { ExamManager } from '#lib/server/business-logic/exam-management/ExamManager.ts';
import { formFile, formText, orFail, orHttpError, routeId } from '#lib/server/presentation/http.ts';
import type { Actions, PageServerLoad } from './$types';

const examManager = new ExamManager();

export const load: PageServerLoad = ({ locals, params }) => {
	const courseId = routeId(params.courseId);
	return orHttpError(() => {
		courseManager.requireCourseTeacher(locals.session, courseId);
		return { course: courseManager.getCourse(locals.session, courseId) };
	});
};

export const actions: Actions = {
	default: async ({ request, locals, params }) => {
		const data = await request.formData();
		return orFail(async () => {
			const exam = await examManager.createExam(
				locals.session,
				routeId(params.courseId),
				formText(data, 'title'),
				formText(data, 'description'),
				formFile(data, 'file')
			);
			redirect(303, `/exams/${exam.id}`);
		});
	}
};
