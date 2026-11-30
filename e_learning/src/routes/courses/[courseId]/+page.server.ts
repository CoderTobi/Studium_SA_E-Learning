// Kurs Ansicht (detail): course info, enrollment, materials, enrolled students and the course's exams.

import { courseManager } from '#lib/server/business-logic/course-management/CourseManager.ts';
import { ExamManager } from '#lib/server/business-logic/exam-management/ExamManager.ts';
import {
	formFile,
	formId,
	formText,
	orFail,
	orHttpError,
	requireSession,
	routeId
} from '#lib/server/presentation/http.ts';
import type { Actions, PageServerLoad } from './$types';

const examManager = new ExamManager();

export const load: PageServerLoad = ({ locals, params }) => {
	const session = requireSession(locals);
	const courseId = routeId(params.courseId);

	return orHttpError(() => {
		const course = courseManager.getCourse(session, courseId);
		// Only decides what the page shows. The managers check the permissions themselves.
		const isTeacher = session.role === 'teacher' && course.teacherId === session.userId;
		const isEnrolled = session.role === 'student' && courseManager.isEnrolled(session, courseId);
		const canSeeContent = isTeacher || isEnrolled || session.role === 'admin';
		const canSeeEnrollments = isTeacher || session.role === 'admin';

		return {
			course,
			isTeacher,
			isEnrolled,
			canSeeContent,
			materials: canSeeContent ? courseManager.getMaterials(session, courseId) : [],
			exams: canSeeContent ? examManager.getExams(session, courseId) : [],
			enrollments: canSeeEnrollments ? courseManager.getEnrollments(session, courseId) : []
		};
	});
};

export const actions: Actions = {
	enroll: ({ locals, params }) =>
		orFail(() => courseManager.enroll(locals.session, routeId(params.courseId))),

	unenroll: ({ locals, params }) =>
		orFail(() => courseManager.unenroll(locals.session, routeId(params.courseId))),

	uploadMaterial: async ({ request, locals, params }) => {
		const data = await request.formData();
		return orFail(async () => {
			await courseManager.uploadMaterial(
				locals.session,
				routeId(params.courseId),
				formText(data, 'title'),
				formFile(data, 'file')
			);
		});
	},

	deleteMaterial: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() => courseManager.deleteMaterial(locals.session, formId(data, 'materialId')));
	}
};
