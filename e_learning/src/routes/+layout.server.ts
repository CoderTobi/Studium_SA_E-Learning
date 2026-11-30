import type { LayoutServerLoad } from './$types';

/** The logged-in user for the navigation bar, or `null` on the login page. */
export const load: LayoutServerLoad = ({ locals }) => ({
	user: locals.session
		? { id: locals.session.userId, username: locals.session.username, role: locals.session.role }
		: null
});
