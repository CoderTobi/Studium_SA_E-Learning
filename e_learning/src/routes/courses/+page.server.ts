// Kurs Ansicht (list): my courses, all courses, enrolling and creating courses.

import { redirect } from '@sveltejs/kit';
import { courseManager } from '#lib/server/business-logic/course-management/CourseManager.ts';
import { formId, formText, orFail, orHttpError } from '#lib/server/presentation/http.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) =>
	orHttpError(() => ({
		myCourses: courseManager.getMyCourses(locals.session),
		allCourses: courseManager.listCourses(locals.session)
	}));

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() => {
			const course = courseManager.createCourse(
				locals.session,
				formText(data, 'title'),
				formText(data, 'description')
			);
			redirect(303, `/courses/${course.id}`);
		});
	},

	enroll: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() => courseManager.enroll(locals.session, formId(data, 'courseId')));
	}
};
