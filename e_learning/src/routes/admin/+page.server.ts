// Admin Ansicht: manage users and their roles.

import { UsersAndPermissionsManager } from '#lib/server/business-logic/user-management/UsersAndPermissionsManager.ts';
import { formId, formText, orFail, orHttpError } from '#lib/server/presentation/http.ts';
import type { Role } from '#lib/types.ts';
import type { Actions, PageServerLoad } from './$types';

const usersAndPermissions = new UsersAndPermissionsManager();

export const load: PageServerLoad = ({ locals }) => ({
	users: orHttpError(() => usersAndPermissions.listUsers(locals.session))
});

export const actions: Actions = {
	createUser: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() => {
			usersAndPermissions.createUser(
				locals.session,
				formText(data, 'username'),
				formText(data, 'password'),
				formText(data, 'role') as Role // checked by the Users and Permissions Manager
			);
		});
	},

	setRole: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() =>
			usersAndPermissions.setRole(
				locals.session,
				formId(data, 'userId'),
				formText(data, 'role') as Role
			)
		);
	},

	deleteUser: async ({ request, locals }) => {
		const data = await request.formData();
		return orFail(() => usersAndPermissions.deleteUser(locals.session, formId(data, 'userId')));
	}
};
