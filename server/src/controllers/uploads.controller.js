import fs from 'node:fs/promises';
import ApiError from '../utils/ApiError.js';
import { isEmbeddableImageFile } from '../utils/imageValidation.js';

export async function uploadPhoto(req, res) {
  if (!req.file) throw ApiError.badRequest('Choose an image file to upload.');
  res.status(201).json({ data: { photo: `/uploads/photos/${req.file.filename}` } });
}

export async function uploadLogo(req, res) {
  if (!req.file) throw ApiError.badRequest('Choose a logo image to upload.');
  if (!isEmbeddableImageFile(req.file.path)) {
    await fs.unlink(req.file.path).catch(() => {});
    throw ApiError.badRequest('That image could not be read. Upload a valid PNG or JPEG file.');
  }
  res.status(201).json({ data: { logoUrl: `/uploads/branding/${req.file.filename}` } });
}
