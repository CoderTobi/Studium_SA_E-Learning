// Login Ansicht: login, registration and logout.

import { fail, redirect } from '@sveltejs/kit';
import { IdentityProvider } from '#lib/server/business-logic/user-management/IdentityProvider.ts';
import { UsersAndPermissionsManager } from '#lib/server/business-logic/user-management/UsersAndPermissionsManager.ts';
import { formText, orFail } from '#lib/server/presentation/http.ts';
import {
	clearSessionCookie,
	setSessionCookie,
	SESSION_COOKIE
} from '#lib/server/presentation/sessionCookie.ts';
import type { Actions, PageServerLoad } from './$types';

const identityProvider = new IdentityProvider();
const usersAndPermissions = new UsersAndPermissionsManager();

export const load: PageServerLoad = ({ locals }) => {
	if (locals.session) redirect(303, '/courses');
};

export const actions: Actions = {
	login: async ({ request, cookies }) => {
		const data = await request.formData();
		const session = identityProvider.login(formText(data, 'username'), formText(data, 'password'));
		if (!session) return fail(400, { error: 'Wrong username or password' });

		setSessionCookie(cookies, session);
		redirect(303, '/courses');
	},

	register: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = formText(data, 'username');
		const password = formText(data, 'password');

		return orFail(() => {
			usersAndPermissions.register(username, password);
			setSessionCookie(cookies, identityProvider.login(username, password)!);
			redirect(303, '/courses');
		});
	},

	logout: ({ cookies }) => {
		const sessionId = cookies.get(SESSION_COOKIE);
		if (sessionId) identityProvider.logout(sessionId);
		clearSessionCookie(cookies);
		redirect(303, '/login');
	}
};
