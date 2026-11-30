// Prüfungs Ansicht (detail): students take the exam and see their result,
// the course's teacher grades the submissions, admins can view them.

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
	const examId = routeId(params.examId);

	return orHttpError(() => {
		const exam = examManager.getExam(session, examId);
		const course = courseManager.getCourse(session, exam.courseId);
		// Only decides what the page shows. The managers check the permissions themselves.
		const isTeacher = session.role === 'teacher' && course.teacherId === session.userId;
		const canSeeSubmissions = isTeacher || session.role === 'admin';

		return {
			exam,
			course,
			isTeacher,
			mySubmission:
				session.role === 'student' ? (examManager.getMySubmission(session, examId) ?? null) : null,
			submissions: canSeeSubmissions ? examManager.getSubmissions(session, examId) : []
		};
	});
};

export const actions: Actions = {
	submit: async ({ request, locals, params }) => {
		const data = await request.formData();
		return orFail(async () => {
			await examManager.submit(
				locals.session,
				routeId(params.examId),
				formText(data, 'answerText'),
				formFile(data, 'file')
			);
		});
	},

	grade: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() => {
			examManager.gradeSubmission(
				locals.session,
				formId(data, 'submissionId'),
				Number(formText(data, 'grade').replace(',', '.')),
				formText(data, 'feedback')
			);
		});
	}
};
