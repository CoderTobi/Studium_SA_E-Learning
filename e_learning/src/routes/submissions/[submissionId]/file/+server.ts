// Download of a student's answer file.

import { ExamManager } from '#lib/server/business-logic/exam-management/ExamManager.ts';
import { fileResponse, orHttpError, routeId } from '#lib/server/presentation/http.ts';
import type { RequestHandler } from './$types';

const examManager = new ExamManager();

export const GET: RequestHandler = ({ locals, params }) =>
	fileResponse(
		orHttpError(() =>
			examManager.downloadSubmissionFile(locals.session, routeId(params.submissionId))
		)
	);
