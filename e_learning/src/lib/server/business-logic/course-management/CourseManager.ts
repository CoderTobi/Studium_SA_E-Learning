// ======== Observer Pattern: Concrete Subject ========
// Manages courses, enrollments and course materials. Files are stored through the Content Manager.
// After every change it sets its state (a CourseChange), which notifies all observers,
// e.g. open Kurs Ansichten that then reload their data.

import { CourseRepository } from '../../data-access/repositories/CourseRepository';
import type { Course, CourseChange, Enrollment, Material, StoredFile } from '../../../types';
import { ContentManager } from '../content-management/ContentManager';
import { PermissionError, ValidationError } from '../errors';
import { Subject } from '../observer/Subject';
import { requireRole, type Session } from '../user-management/Session';

const MAX_TITLE_LENGTH = 200;

export class CourseManager extends Subject<CourseChange> {
	private readonly courses = new CourseRepository();
	private readonly content = new ContentManager();

	/** The most recent change, or `undefined` if nothing has changed yet. */
	getState(): CourseChange | undefined {
		return this.state;
	}

	// ---------- Courses ----------

	/** All courses, so students can find courses to enroll in. */
	listCourses(session: Session | undefined): Course[] {
		requireRole(session);
		return this.courses.findAll();
	}

	/** Teachers: their own courses. Students: courses they are enrolled in. Admins: all courses. */
	getMyCourses(session: Session | undefined): Course[] {
		const user = requireRole(session);
		switch (user.role) {
			case 'teacher':
				return this.courses.findByTeacher(user.userId);
			case 'student':
				return this.courses.findByStudent(user.userId);
			case 'admin':
				return this.courses.findAll();
		}
	}

	getCourse(session: Session | undefined, courseId: number): Course {
		requireRole(session);
		return this.findCourse(courseId);
	}

	createCourse(session: Session | undefined, title: string, description: string | null): Course {
		const teacher = requireRole(session, 'teacher');
		title = this.validateTitle(title);
		description = description?.trim() || null;

		const course = this.courses.create(title, description, teacher.userId);
		this.setState({ courseId: course.id, type: 'course-created' });
		return course;
	}

	// ---------- Enrollments ----------

	enroll(session: Session | undefined, courseId: number): void {
		const student = requireRole(session, 'student');
		this.findCourse(courseId);
		if (!this.courses.enroll(student.userId, courseId)) {
			throw new ValidationError('You are already enrolled in this course');
		}
		this.setState({ courseId, type: 'enrollment-changed' });
	}

	unenroll(session: Session | undefined, courseId: number): void {
		const student = requireRole(session, 'student');
		this.findCourse(courseId);
		if (!this.courses.unenroll(student.userId, courseId)) {
			throw new ValidationError('You are not enrolled in this course');
		}
		this.setState({ courseId, type: 'enrollment-changed' });
	}

	isEnrolled(session: Session | undefined, courseId: number): boolean {
		const user = requireRole(session);
		return this.courses.isEnrolled(user.userId, courseId);
	}

	/** Enrolled students of a course. Only for the course's teacher and admins. */
	getEnrollments(session: Session | undefined, courseId: number): Enrollment[] {
		this.requireCourseTeacherOrAdmin(session, courseId);
		return this.courses.findEnrollments(courseId);
	}

	// ---------- Materials ----------

	getMaterials(session: Session | undefined, courseId: number): Material[] {
		this.requireCourseAccess(session, courseId);
		return this.courses.findMaterials(courseId);
	}

	/** Stores the file through the Content Manager and links it to the course. */
	async uploadMaterial(
		session: Session | undefined,
		courseId: number,
		title: string,
		file: File
	): Promise<Material> {
		const teacher = this.requireCourseTeacher(session, courseId);
		// Checked before the title, because an empty title falls back to the file name.
		if (file.size === 0) throw new ValidationError('Please select a file');
		title = this.validateTitle(title || file.name);

		const storedFile = await this.content.store(file, teacher.userId);
		let material: Material;
		try {
			material = this.courses.addMaterial(courseId, storedFile.id, title);
		} catch (error) {
			this.content.delete(storedFile.id); // don't keep a file that belongs to no course
			throw error;
		}

		this.setState({ courseId, type: 'material-added' });
		return material;
	}

	/** File metadata and content of a material, e.g. for a download. */
	downloadMaterial(
		session: Session | undefined,
		materialId: number
	): { file: StoredFile; data: Buffer } {
		const material = this.findMaterial(materialId);
		this.requireCourseAccess(session, material.courseId);

		const content = this.content.read(material.fileId);
		if (!content) throw new ValidationError('File not found');
		return content;
	}

	/** Deleting the file also removes the material (ON DELETE CASCADE). */
	deleteMaterial(session: Session | undefined, materialId: number): void {
		const material = this.findMaterial(materialId);
		this.requireCourseTeacher(session, material.courseId);

		this.content.delete(material.fileId);
		this.setState({ courseId: material.courseId, type: 'material-deleted' });
	}

	// ---------- Access checks (also used by the Prüfungs-Manager) ----------

	/** Only the teacher who owns the course. */
	requireCourseTeacher(session: Session | undefined, courseId: number): Session {
		const teacher = requireRole(session, 'teacher');
		if (this.findCourse(courseId).teacherId !== teacher.userId) {
			throw new PermissionError('Only the teacher of this course can do this');
		}
		return teacher;
	}

	/** The teacher who owns the course, or an admin. */
	requireCourseTeacherOrAdmin(session: Session | undefined, courseId: number): Session {
		const user = requireRole(session);
		if (user.role === 'admin') {
			this.findCourse(courseId);
			return user;
		}
		return this.requireCourseTeacher(user, courseId);
	}

	/** Like `requireCourseTeacherOrAdmin`, but enrolled students are allowed too. */
	requireCourseAccess(session: Session | undefined, courseId: number): Session {
		const user = requireRole(session);
		if (user.role === 'student') {
			this.findCourse(courseId);
			if (!this.courses.isEnrolled(user.userId, courseId)) {
				throw new PermissionError('You are not enrolled in this course');
			}
			return user;
		}
		return this.requireCourseTeacherOrAdmin(user, courseId);
	}

	// ---------- Helpers ----------

	private findCourse(courseId: number): Course {
		const course = this.courses.findById(courseId);
		if (!course) throw new ValidationError('Course not found');
		return course;
	}

	private findMaterial(materialId: number): Material {
		const material = this.courses.findMaterialById(materialId);
		if (!material) throw new ValidationError('Material not found');
		return material;
	}

	private validateTitle(title: string): string {
		title = title.trim();
		if (!title) throw new ValidationError('Title is required');
		if (title.length > MAX_TITLE_LENGTH) {
			throw new ValidationError(`Title must not be longer than ${MAX_TITLE_LENGTH} characters`);
		}
		return title;
	}
}

// The observers (open Kurs Ansichten) must all be attached to the same Kurs-Manager,
// so the app shares this one instance. This is a plain module export, not the
// Singleton pattern (that one is used for the database instance).
export const courseManager = new CourseManager();
