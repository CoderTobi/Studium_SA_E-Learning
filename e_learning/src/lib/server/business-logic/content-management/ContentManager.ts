// Stores files (course materials, exam sheets and exam answers) through the ContentRepository.
// Used by the Kurs-Manager and Prüfungs-Manager. They check the session and role
// before calling it, so the Content Manager itself does no permission checks.

import { ContentRepository } from '../../data-access/repositories/ContentRepository';
import type { StoredFile } from '../../../types';
import { ValidationError } from '../errors';

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_FILE_NAME_LENGTH = 255;

export class ContentManager {
	private readonly content = new ContentRepository();

	/** Validates an uploaded file (e.g. from a form) and saves it. */
	async store(file: File, uploadedBy: number): Promise<StoredFile> {
		if (file.size === 0) throw new ValidationError('Please select a file');
		if (file.size > MAX_FILE_SIZE_BYTES) {
			throw new ValidationError(
				`File must not be larger than ${MAX_FILE_SIZE_BYTES / 1024 / 1024} MB`
			);
		}

		const originalName = file.name.trim().slice(0, MAX_FILE_NAME_LENGTH) || 'file';
		const mimeType = file.type || 'application/octet-stream';
		const data = new Uint8Array(await file.arrayBuffer());

		return this.content.save(data, originalName, mimeType, uploadedBy);
	}

	getFile(fileId: number): StoredFile | undefined {
		return this.content.findById(fileId);
	}

	/** Metadata and content of a file, e.g. for a download. `undefined` if it doesn't exist. */
	read(fileId: number): { file: StoredFile; data: Buffer } | undefined {
		const file = this.content.findById(fileId);
		if (!file) return undefined;
		return { file, data: this.content.read(file) };
	}

	/** Deletes the file from disk and the DB. Returns `false` if it doesn't exist. */
	delete(fileId: number): boolean {
		return this.content.delete(fileId);
	}
}
