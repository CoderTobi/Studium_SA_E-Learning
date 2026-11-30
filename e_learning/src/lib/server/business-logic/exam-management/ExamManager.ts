// Creates exams, lets enrolled students submit them and lets teachers grade the submissions.
// Files (exam sheets and answer files) are stored through the Content Manager.
// Course access (course teacher, enrolled student) is checked by the Kurs-Manager.

import { ExamRepository } from '../../data-access/repositories/ExamRepository';
import type { Exam, StoredFile, Submission } from '../../../types';
import { ContentManager } from '../content-management/ContentManager';
import { courseManager } from '../course-management/CourseManager';
import { ValidationError } from '../errors';
import { requireRole, type Session } from '../user-management/Session';

const MAX_TITLE_LENGTH = 200;
const MIN_GRADE = 1.0;
const MAX_GRADE = 5.0;

export class ExamManager {
	private readonly exams = new ExamRepository();
	private readonly content = new ContentManager();

	// ---------- Exams ----------

	getExams(session: Session | undefined, courseId: number): Exam[] {
		courseManager.requireCourseAccess(session, courseId);
		return this.exams.findByCourse(courseId);
	}

	getExam(session: Session | undefined, examId: number): Exam {
		const exam = this.findExam(examId);
		courseManager.requireCourseAccess(session, exam.courseId);
		return exam;
	}

	/** Needs a task text, an exam sheet (e.g. a PDF), or both. */
	async createExam(
		session: Session | undefined,
		courseId: number,
		title: string,
		description: string | null,
		file?: File
	): Promise<Exam> {
		const teacher = courseManager.requireCourseTeacher(session, courseId);
		title = this.validateTitle(title);
		description = description?.trim() || null;
		const hasFile = file !== undefined && file.size > 0;
		if (!description && !hasFile) {
			throw new ValidationError('Please add a task text or an exam sheet');
		}

		const storedFile = hasFile ? await this.content.store(file, teacher.userId) : undefined;
		try {
			return this.exams.create(courseId, title, description, storedFile?.id ?? null);
		} catch (error) {
			if (storedFile) this.content.delete(storedFile.id); // don't keep a file that belongs to no exam
			throw error;
		}
	}

	/** The exam sheet, e.g. for a download. */
	downloadExamFile(
		session: Session | undefined,
		examId: number
	): { file: StoredFile; data: Buffer } {
		const exam = this.getExam(session, examId);
		return this.readFile(exam.fileId);
	}

	// ---------- Submissions ----------

	/** A student takes the exam. Needs an answer text, an answer file, or both. Only once per exam. */
	async submit(
		session: Session | undefined,
		examId: number,
		answerText: string | null,
		file?: File
	): Promise<Submission> {
		const student = requireRole(session, 'student');
		const exam = this.findExam(examId);
		courseManager.requireCourseAccess(student, exam.courseId);

		if (this.exams.findSubmission(examId, student.userId)) {
			throw new ValidationError('You have already submitted this exam');
		}
		answerText = answerText?.trim() || null;
		const hasFile = file !== undefined && file.size > 0;
		if (!answerText && !hasFile) {
			throw new ValidationError('Please add an answer text or an answer file');
		}

		const storedFile = hasFile ? await this.content.store(file, student.userId) : undefined;
		try {
			return this.exams.createSubmission(
				examId,
				student.userId,
				answerText,
				storedFile?.id ?? null
			);
		} catch (error) {
			if (storedFile) this.content.delete(storedFile.id); // don't keep a file that belongs to no submission
			throw error;
		}
	}

	/** The student's own submission with grade and feedback, or `undefined` if not submitted yet. */
	getMySubmission(session: Session | undefined, examId: number): Submission | undefined {
		const student = requireRole(session, 'student');
		this.findExam(examId);
		return this.exams.findSubmission(examId, student.userId);
	}

	/** All submissions of an exam with their grades. Only for the course's teacher and admins. */
	getSubmissions(session: Session | undefined, examId: number): Submission[] {
		const exam = this.findExam(examId);
		courseManager.requireCourseTeacherOrAdmin(session, exam.courseId);
		return this.exams.findSubmissionsByExam(examId);
	}

	/** The answer file, for the student who submitted it, the course's teacher and admins. */
	downloadSubmissionFile(
		session: Session | undefined,
		submissionId: number
	): { file: StoredFile; data: Buffer } {
		const user = requireRole(session);
		const submission = this.findSubmission(submissionId);
		if (submission.studentId !== user.userId) {
			const exam = this.findExam(submission.examId);
			courseManager.requireCourseTeacherOrAdmin(user, exam.courseId);
		}
		return this.readFile(submission.fileId);
	}

	/** Grade from 1.0 to 5.0. Grading again overwrites the previous grade. */
	gradeSubmission(
		session: Session | undefined,
		submissionId: number,
		grade: number,
		feedback: string | null
	): Submission {
		const submission = this.findSubmission(submissionId);
		const exam = this.findExam(submission.examId);
		courseManager.requireCourseTeacher(session, exam.courseId);

		if (!Number.isFinite(grade) || grade < MIN_GRADE || grade > MAX_GRADE) {
			throw new ValidationError(
				`Grade must be between ${MIN_GRADE.toFixed(1)} and ${MAX_GRADE.toFixed(1)}`
			);
		}
		feedback = feedback?.trim() || null;

		this.exams.grade(submissionId, grade, feedback);
		return this.findSubmission(submissionId);
	}

	// ---------- Helpers ----------

	private findExam(examId: number): Exam {
		const exam = this.exams.findById(examId);
		if (!exam) throw new ValidationError('Exam not found');
		return exam;
	}

	private findSubmission(submissionId: number): Submission {
		const submission = this.exams.findSubmissionById(submissionId);
		if (!submission) throw new ValidationError('Submission not found');
		return submission;
	}

	private readFile(fileId: number | null): { file: StoredFile; data: Buffer } {
		const content = fileId === null ? undefined : this.content.read(fileId);
		if (!content) throw new ValidationError('File not found');
		return content;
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
