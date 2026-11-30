// Download of an exam sheet.

import { ExamManager } from '#lib/server/business-logic/exam-management/ExamManager.ts';
import { fileResponse, orHttpError, routeId } from '#lib/server/presentation/http.ts';
import type { RequestHandler } from './$types';

const examManager = new ExamManager();

export const GET: RequestHandler = ({ locals, params }) =>
	fileResponse(
		orHttpError(() => examManager.downloadExamFile(locals.session, routeId(params.examId)))
	);
