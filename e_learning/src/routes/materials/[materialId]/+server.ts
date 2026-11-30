// Download of a course material.

import { courseManager } from '#lib/server/business-logic/course-management/CourseManager.ts';
import { fileResponse, orHttpError, routeId } from '#lib/server/presentation/http.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, params }) =>
	fileResponse(
		orHttpError(() => courseManager.downloadMaterial(locals.session, routeId(params.materialId)))
	);
